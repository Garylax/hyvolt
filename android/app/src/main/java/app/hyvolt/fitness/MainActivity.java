package app.hyvolt.fitness;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override public void onCreate(android.os.Bundle state) {
        registerPlugin(ScreenOn.class);
        super.onCreate(state);
    }
}
