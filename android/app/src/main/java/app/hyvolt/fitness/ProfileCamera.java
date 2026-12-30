package app.hyvolt.fitness;

import android.Manifest;
import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.provider.MediaStore;
import androidx.activity.result.ActivityResult;
import androidx.core.content.FileProvider;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import java.io.File;
import java.io.IOException;

@CapacitorPlugin(name = "ProfileCamera", permissions = {
    @Permission(alias = "camera", strings = { Manifest.permission.CAMERA })
})
public class ProfileCamera extends Plugin {
    private File picture() {
        return new File(getContext().getCacheDir(), "profile/capture.jpg");
    }

    @PluginMethod public void capture(PluginCall call) {
        if (getPermissionState("camera") == PermissionState.GRANTED) openCamera(call);
        else requestPermissionForAlias("camera", call, "openCamera");
    }

    @PermissionCallback private void openCamera(PluginCall call) {
        if (getPermissionState("camera") != PermissionState.GRANTED) {
            call.reject("Camera permission denied", "DENIED");
            return;
        }
        File file = picture();
        try {
            File dir = file.getParentFile();
            if (!dir.isDirectory() && !dir.mkdirs()) throw new IOException();
            if (file.exists() && !file.delete()) throw new IOException();
            Uri uri = FileProvider.getUriForFile(getContext(),
                getContext().getPackageName() + ".fileprovider", file);
            Intent intent = new Intent(MediaStore.ACTION_IMAGE_CAPTURE)
                .putExtra(MediaStore.EXTRA_OUTPUT, uri)
                .addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION | Intent.FLAG_GRANT_READ_URI_PERMISSION);
            startActivityForResult(call, intent, "onPhoto");
        } catch (IOException | RuntimeException e) {
            call.reject("Camera unavailable", "UNAVAILABLE", e);
        }
    }

    @ActivityCallback private void onPhoto(PluginCall call, ActivityResult result) {
        File file = picture();
        if (call == null || result.getResultCode() != Activity.RESULT_OK || file.length() == 0) {
            file.delete();
            if (call != null) call.reject("No picture", result.getResultCode() == Activity.RESULT_CANCELED
                ? "CANCELLED" : "UNAVAILABLE");
            return;
        }
        JSObject data = new JSObject();
        data.put("uri", Uri.fromFile(file).toString());
        call.resolve(data);
    }

    // Only the fixed, private capture file can be deleted from the WebView.
    @PluginMethod public void discard(PluginCall call) {
        File file = picture();
        if (file.exists() && !file.delete()) call.reject("Cannot clear camera cache");
        else call.resolve();
    }
}
