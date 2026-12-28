package app.hyvolt.fitness;

import android.content.Context;
import android.media.AudioManager;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "WorkoutAudio")
public class WorkoutAudio extends Plugin {
    @PluginMethod public void status(PluginCall call) {
        AudioManager audio = (AudioManager) getContext().getSystemService(Context.AUDIO_SERVICE);
        JSObject result = new JSObject();
        result.put("audible", audio != null
                && audio.getRingerMode() == AudioManager.RINGER_MODE_NORMAL
                && !audio.isStreamMute(AudioManager.STREAM_MUSIC)
                && audio.getStreamVolume(AudioManager.STREAM_MUSIC) > 0);
        call.resolve(result);
    }
}
