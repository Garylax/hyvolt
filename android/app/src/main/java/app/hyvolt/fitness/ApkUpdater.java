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
        return new File(getContext().getCacheDir(), "hyvolt-update.apk");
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
                String version = call.getString("version", "").replaceFirst("^v", "");
                // A refused permission or a cancelled installation can be retried offline.
                if (!matches(apk(), version)) {
                    download(new URL(url), apk());
                    if (!matches(apk(), version)) {
                        apk().delete();
                        call.reject("Incompatible APK", "INVALID");
                        return;
                    }
                }
                getActivity().runOnUiThread(() -> launch(call, true));
            } catch (Exception e) {
                apk().delete();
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
            connection.setConnectTimeout(15000);
            connection.setReadTimeout(30000);
            try {
                int status = connection.getResponseCode();
                if (status >= 300 && status < 400) {
                    url = new URL(url, connection.getHeaderField("Location"));
                    continue;
                }
                if (status != 200) throw new IOException("HTTP " + status);
                try (InputStream in = connection.getInputStream(); FileOutputStream out = new FileOutputStream(file)) {
                    byte[] buffer = new byte[32768];
                    int total = 0;
                    for (int n; (n = in.read(buffer)) != -1;) {
                        total += n;
                        if (total > MAX_BYTES || Thread.currentThread().isInterrupted()) {
                            throw new IOException("Download interrupted or too large");
                        }
                        out.write(buffer, 0, n);
                    }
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
                Intent settings = new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + id));
                startActivityForResult(call, settings, "permissionReturned");
                return;
            }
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
        if (call != null) launch(call, false);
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
