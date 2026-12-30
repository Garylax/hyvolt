package app.hyvolt.fitness;

import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import androidx.activity.result.ActivityResult;
import androidx.core.content.FileProvider;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.URL;
import java.security.NoSuchAlgorithmException;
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
    public void install(PluginCall call) {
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
                // A cancelled installation can be retried with the cached APK.
                if (matches(target, version)) {
                    if (!verifyDigest(call, target)) return;
                } else {
                    File directory = target.getParentFile();
                    if (!directory.isDirectory() && !directory.mkdirs()) {
                        throw new IOException("Cannot create update cache");
                    }
                    File partial = new File(getContext().getCacheDir(), "hyvolt-download.apk");
                    try {
                        download(new URL(url), partial);
                        if (!verifyDigest(call, partial)) return;
                        if (!matches(partial, version)) {
                            call.reject("Incompatible APK", "INVALID");
                            return;
                        }
                        if (!partial.renameTo(target)) throw new IOException("Cannot save APK");
                    } finally {
                        partial.delete();
                    }
                }
                getActivity().runOnUiThread(() -> launch(call, true));
            } catch (Exception e) {
                call.reject("APK download or verification failed", e);
            }
        });
    }

    private boolean verifyDigest(PluginCall call, File file) throws IOException, NoSuchAlgorithmException {
        progress("verifying", 0, 0);
        if (ApkIntegrity.matches(file, call.getString("digest"))) return true;
        file.delete(); // A retry must fetch a fresh copy.
        call.reject("APK SHA-256 mismatch", "DIGEST");
        return false;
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

    private void launch(PluginCall call, boolean requestPermission) {
        try {
            String id = getContext().getPackageName();
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O &&
                !getContext().getPackageManager().canRequestPackageInstalls()) {
                if (!requestPermission) {
                    call.reject("Install permission denied", "PERMISSION");
                    return;
                }
                progress("permission", 0, 0);
                Intent settings = new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + id));
                startActivityForResult(call, settings, "permissionReturned");
                return;
            }
            progress("installing", 0, 0);
            Uri uri = FileProvider.getUriForFile(getContext(), id + ".fileprovider", apk());
            Intent install = new Intent(Intent.ACTION_VIEW)
                .setDataAndType(uri, "application/vnd.android.package-archive")
                .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
                .putExtra(Intent.EXTRA_RETURN_RESULT, true);
            startActivityForResult(call, install, "installerReturned");
        } catch (RuntimeException e) {
            call.reject("Installer unavailable", e);
        }
    }

    @ActivityCallback
    private void permissionReturned(PluginCall call, ActivityResult result) {
        if (call == null) return;
        // The user may have spent time outside the app. Recheck the file
        // before granting the installer access to it.
        worker.execute(() -> {
            try {
                File target = apk();
                if (!verifyDigest(call, target)) return;
                String version = call.getString("version", "").replaceFirst("^[vV]", "");
                if (!matches(target, version)) {
                    call.reject("Incompatible APK", "INVALID");
                    return;
                }
                getActivity().runOnUiThread(() -> launch(call, false));
            } catch (Exception e) {
                call.reject("APK verification failed", e);
            }
        });
    }

    @ActivityCallback
    private void installerReturned(PluginCall call, ActivityResult result) {
        if (call == null) return;
        if (result.getResultCode() == Activity.RESULT_OK) call.resolve();
        else call.reject("Installation cancelled", "CANCELLED");
    }

    @Override protected void handleOnDestroy() {
        worker.shutdownNow();
    }
}
