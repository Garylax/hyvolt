package app.hyvolt.fitness;

import android.content.res.Configuration;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "SystemTheme")
public class SystemTheme extends Plugin {
    @PluginMethod public void current(PluginCall call) {
        int mode = getContext().getResources().getConfiguration().uiMode
            & Configuration.UI_MODE_NIGHT_MASK;
        JSObject result = new JSObject();
        if (mode == Configuration.UI_MODE_NIGHT_NO || mode == Configuration.UI_MODE_NIGHT_YES) {
            result.put("light", mode == Configuration.UI_MODE_NIGHT_NO);
        }
        call.resolve(result);
    }

    @Override protected void handleOnConfigurationChanged(Configuration config) {
        bridge.triggerWindowJSEvent("hyvolt-theme");
    }

    @Override protected void handleOnResume() {
        bridge.triggerWindowJSEvent("hyvolt-theme");
    }
}
