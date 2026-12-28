package app.hyvolt.fitness;

import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.pm.PackageInfo;
import android.content.pm.PackageInstaller;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import androidx.activity.result.ActivityResult;
import androidx.core.content.ContextCompat;
import androidx.core.content.IntentCompat;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.URL;
import java.util.Arrays;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import javax.net.ssl.HttpsURLConnection;

@CapacitorPlugin(name = "ApkUpdater")
public class ApkUpdater extends Plugin {
    private static final String PREFIX = "https://github.com/Garylax/hyvolt/releases/download/";
    private static final int MAX_BYTES = 100 * 1024 * 1024;
    private final ExecutorService worker = Executors.newSingleThreadExecutor();

    private File apk() {
        return new File(getContext().getCacheDir(), "updates/hyvolt-update.apk");
    }

    private void progress(String phase, long written, long size) {
        JSObject event = new JSObject();
        event.put("phase", phase);
        event.put("written", written);
        event.put("size", size);
        notifyListeners("progress", event);
    }

    @PluginMethod
    public void prepare(PluginCall call) {
        String url = call.getString("url", "");
        if (!url.startsWith(PREFIX) ||
            !url.substring(PREFIX.length()).matches("(?i)[a-z0-9._+-]+/[a-z0-9._+-]+\\.apk")) {
            call.reject("Invalid release URL");
            return;
        }
        worker.execute(() -> {
            try {
                String version = call.getString("version", "").replaceFirst("^[vV]", "");
                File target = apk();
                // Reuse a verified download after a denied permission or cancelled installation.
                if (!matches(target, version)) {
                    File directory = target.getParentFile();
                    if (!directory.isDirectory() && !directory.mkdirs()) {
                        throw new IOException("Cannot create update cache");
                    }
                    File partial = new File(getContext().getCacheDir(), "hyvolt-download.apk");
                    try {
                        download(new URL(url), partial);
                        progress("verifying", 0, 0);
                        if (!matches(partial, version)) {
                            call.reject("Incompatible APK", "INVALID");
                            return;
                        }
                        if (!partial.renameTo(target)) throw new IOException("Cannot save APK");
                    } finally {
                        partial.delete();
                    }
                }
                JSObject result = new JSObject();
                result.put("needsPermission", !canInstall());
                call.resolve(result);
            } catch (Exception e) {
                call.reject("APK download or verification failed", e);
            }
        });
    }

    private void download(URL url, File file) throws IOException {
        for (int redirects = 0; redirects <= 5; redirects++) {
            String host = url.getHost();
            if (!"https".equals(url.getProtocol()) ||
                !("github.com".equals(host) || "release-assets.githubusercontent.com".equals(host)
                  || "objects.githubusercontent.com".equals(host))) {
                throw new IOException("Invalid download host");
            }
            HttpsURLConnection connection = (HttpsURLConnection) url.openConnection();
            connection.setInstanceFollowRedirects(false);
            connection.setRequestProperty("Accept-Encoding", "identity");
            connection.setConnectTimeout(15000);
            connection.setReadTimeout(30000);
            try {
                int status = connection.getResponseCode();
                if (status >= 300 && status < 400) {
                    url = new URL(url, connection.getHeaderField("Location"));
                    continue;
                }
                if (status != 200) throw new IOException("HTTP " + status);
                long size = connection.getContentLengthLong();
                if (size > MAX_BYTES) throw new IOException("APK too large");
                long reportInterval = size > 0 ? Math.max(1, size / 100) : 128 * 1024;
                progress("downloading", 0, size);
                try (InputStream in = connection.getInputStream(); FileOutputStream out = new FileOutputStream(file)) {
                    byte[] buffer = new byte[32768];
                    int total = 0;
                    int reported = 0;
                    for (int n; (n = in.read(buffer)) != -1;) {
                        total += n;
                        if (total > MAX_BYTES || Thread.currentThread().isInterrupted()) {
                            throw new IOException("Download interrupted or too large");
                        }
                        out.write(buffer, 0, n);
                        if (total - reported >= reportInterval && total != size) {
                            progress("downloading", total, size);
                            reported = total;
                        }
                    }
                    if (total == 0 || (size >= 0 && total != size)) throw new IOException("Incomplete APK");
                    progress("downloading", total, total);
                }
                return;
            } finally {
                connection.disconnect();
            }
        }
        throw new IOException("Too many redirects");
    }

    @SuppressWarnings("deprecation")
    private boolean matches(File file, String version) throws PackageManager.NameNotFoundException {
        if (!file.isFile()) return false;
        PackageManager pm = getContext().getPackageManager();
        String id = getContext().getPackageName();
        PackageInfo installed = pm.getPackageInfo(id, PackageManager.GET_SIGNATURES);
        PackageInfo candidate = pm.getPackageArchiveInfo(file.getPath(), PackageManager.GET_SIGNATURES);
        return candidate != null && id.equals(candidate.packageName) &&
            version.equals(candidate.versionName) && candidate.versionCode > installed.versionCode &&
            candidate.signatures != null && candidate.signatures.length > 0 &&
            Arrays.equals(installed.signatures, candidate.signatures);
    }

    private boolean canInstall() {
        return Build.VERSION.SDK_INT < Build.VERSION_CODES.O ||
            getContext().getPackageManager().canRequestPackageInstalls();
    }

    @PluginMethod
    public void requestPermission(PluginCall call) {
        getActivity().runOnUiThread(() -> {
            try {
                if (canInstall()) {
                    call.resolve();
                    return;
                }
                Intent settings = new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                    Uri.fromParts("package", getContext().getPackageName(), null));
                startActivityForResult(call, settings, "permissionReturned");
            } catch (RuntimeException e) {
                call.reject("Install settings unavailable", "PERMISSION", e);
            }
        });
    }

    @ActivityCallback
    private void permissionReturned(PluginCall call, ActivityResult result) {
        // Settings does not return a reliable result code.
        if (call == null) return;
        if (canInstall()) call.resolve();
        else call.reject("Install permission denied", "PERMISSION");
    }

    @PluginMethod
    public void install(PluginCall call) {
        worker.execute(() -> {
            try {
                if (!canInstall()) {
                    call.reject("Install permission denied", "PERMISSION");
                    return;
                }
                // The user may have left the app between preparation and installation.
                File file = apk();
                if (!matches(file, call.getString("version", "").replaceFirst("^[vV]", ""))) {
                    call.reject("Incompatible APK", "INVALID");
                    return;
                }
                writeSession(call, file);
            } catch (Exception e) {
                call.reject("Could not prepare installation", e);
            }
        });
    }

    private PackageInstaller installer() {
        return getContext().getPackageManager().getPackageInstaller();
    }

    private void writeSession(PluginCall call, File file) throws IOException {
        PackageInstaller.SessionParams params = new PackageInstaller.SessionParams(
            PackageInstaller.SessionParams.MODE_FULL_INSTALL);
        params.setAppPackageName(getContext().getPackageName());
        params.setSize(file.length());
        int id = installer().createSession(params);
        try (PackageInstaller.Session session = installer().openSession(id);
             InputStream in = new FileInputStream(file);
             OutputStream out = session.openWrite("base.apk", 0, file.length())) {
            byte[] buffer = new byte[32768];
            for (int n; (n = in.read(buffer)) != -1;) {
                if (Thread.currentThread().isInterrupted()) throw new IOException("Interrupted");
                out.write(buffer, 0, n);
            }
            session.fsync(out);
        } catch (IOException | RuntimeException e) {
            abandon(id);
            throw e;
        }
        getActivity().runOnUiThread(() -> commit(call, id));
    }

    // Receiver, session state and activity launches stay on the main thread.
    private PluginCall activeCall;
    private int sessionId = -1;
    private Intent confirmation;
    private boolean resumed;
    private boolean destroyed;

    private void commit(PluginCall call, int id) {
        if (destroyed || activeCall != null) {
            abandon(id);
            call.reject("Installation unavailable");
            return;
        }
        try (PackageInstaller.Session session = installer().openSession(id)) {
            String action = getContext().getPackageName() + ".INSTALL_STATUS." + id;
            Intent status = new Intent(action).setPackage(getContext().getPackageName());
            // PackageInstaller fills in the status and confirmation intent on each delivery.
            int flags = Build.VERSION.SDK_INT >= Build.VERSION_CODES.S ? PendingIntent.FLAG_MUTABLE : 0;
            PendingIntent callback = PendingIntent.getBroadcast(getContext(), id, status, flags);
            ContextCompat.registerReceiver(getContext(), receiver, new IntentFilter(action),
                ContextCompat.RECEIVER_NOT_EXPORTED);
            activeCall = call;
            sessionId = id;
            session.commit(callback.getIntentSender());
        } catch (IOException | RuntimeException e) {
            if (activeCall != null) clearSession();
            abandon(id);
            call.reject("Cannot start installer", e);
        }
    }

    private final BroadcastReceiver receiver = new BroadcastReceiver() {
        @Override public void onReceive(Context context, Intent intent) {
            if (activeCall == null ||
                intent.getIntExtra(PackageInstaller.EXTRA_SESSION_ID, -1) != sessionId) return;
            int status = intent.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE);
            if (status == PackageInstaller.STATUS_PENDING_USER_ACTION) {
                confirmation = IntentCompat.getParcelableExtra(intent, Intent.EXTRA_INTENT, Intent.class);
                if (confirmation == null) {
                    confirmationFailed();
                } else {
                    showConfirmation();
                }
                return;
            }
            PluginCall call = activeCall;
            clearSession();
            if (status == PackageInstaller.STATUS_SUCCESS) call.resolve();
            else if (status == PackageInstaller.STATUS_FAILURE_ABORTED)
                call.reject("Installation cancelled", "CANCELLED");
            else if (status == PackageInstaller.STATUS_FAILURE_INVALID ||
                     status == PackageInstaller.STATUS_FAILURE_CONFLICT ||
                     status == PackageInstaller.STATUS_FAILURE_INCOMPATIBLE)
                call.reject("Incompatible APK", "INVALID");
            else if (status == PackageInstaller.STATUS_FAILURE_BLOCKED)
                call.reject("Installation blocked", "BLOCKED");
            else call.reject("Installation failed");
        }
    };

    private void showConfirmation() {
        if (!resumed || confirmation == null) return;
        Intent intent = confirmation;
        confirmation = null;
        try {
            getActivity().startActivity(intent);
        } catch (RuntimeException e) {
            confirmationFailed();
        }
    }

    private void confirmationFailed() {
        PluginCall call = activeCall;
        abandon(sessionId);
        clearSession();
        call.reject("Confirmation unavailable", "BLOCKED");
    }

    private void abandon(int id) {
        try {
            installer().abandonSession(id);
        } catch (RuntimeException ignored) {
            // The system may already have removed the session.
        }
    }

    private void clearSession() {
        getContext().unregisterReceiver(receiver);
        activeCall = null;
        confirmation = null;
        sessionId = -1;
    }

    @Override protected void handleOnResume() {
        resumed = true;
        showConfirmation();
    }

    @Override protected void handleOnPause() {
        resumed = false;
    }

    @Override protected void handleOnDestroy() {
        destroyed = true;
        worker.shutdownNow();
        if (activeCall != null) {
            abandon(sessionId);
            clearSession();
        }
    }
}
