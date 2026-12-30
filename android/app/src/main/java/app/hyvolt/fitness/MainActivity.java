package app.hyvolt.fitness;

import androidx.activity.OnBackPressedCallback;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override public void onCreate(android.os.Bundle state) {
        registerPlugin(ScreenOn.class);
        registerPlugin(SystemTheme.class);
        registerPlugin(ProfileCamera.class);
        registerPlugin(WorkoutAudio.class);
        registerPlugin(ApkUpdater.class);
        super.onCreate(state);
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override public void handleOnBackPressed() {
                getBridge().triggerWindowJSEvent("hyvolt-back");
            }
        });
    }
}
