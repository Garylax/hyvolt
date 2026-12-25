package app.hyvolt.fitness;

import android.view.WindowManager;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "ScreenOn")
public class ScreenOn extends Plugin {
    @PluginMethod public void keep(PluginCall call) {
        getActivity().runOnUiThread(() -> {
            int flag = WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON;
            if (call.getBoolean("on", false)) getActivity().getWindow().addFlags(flag);
            else getActivity().getWindow().clearFlags(flag);
            call.resolve();
        });
    }
}
