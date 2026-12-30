package app.hyvolt.fitness;

import java.io.File;
import java.nio.file.Files;
import java.nio.file.Path;

// Runs on the host JDK from Vitest, without the Android SDK or a device.
public final class ApkIntegrityChecks {
    private static void check(File file, String digest, boolean expected) throws Exception {
        if (ApkIntegrity.matches(file, digest) != expected) {
            throw new AssertionError("Unexpected SHA-256 result for " + file + " and " + digest);
        }
    }

    public static void main(String[] args) throws Exception {
        Path partial = Path.of(args[0], "hyvolt-download.apk");
        Path cache = Path.of(args[0], "hyvolt-update.apk");
        String abc = "sha256:ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad";
        Files.writeString(partial, "abc");
        check(partial.toFile(), abc, true);
        check(partial.toFile(), "sha256:" + "0".repeat(64), false);
        check(partial.toFile(), "sha256:bad", false);
        check(partial.toFile(), "", false);
        check(partial.toFile(), null, true);

        Files.move(partial, cache);
        check(cache.toFile(), abc, true);
        Files.writeString(cache, "abd");
        check(cache.toFile(), abc, false);
        check(cache.toFile(), null, true);
    }
}
