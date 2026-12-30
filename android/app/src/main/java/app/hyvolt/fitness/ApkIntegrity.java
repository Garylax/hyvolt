package app.hyvolt.fitness;

import java.io.File;
import java.io.FileInputStream;
import java.io.IOException;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;

final class ApkIntegrity {
    private ApkIntegrity() {}

    static boolean matches(File apk, String digest) throws IOException, NoSuchAlgorithmException {
        // GitHub may omit the digest on older assets. Package, version and
        // signing certificate checks still apply in ApkUpdater.
        if (digest == null) return true;
        if (!digest.matches("(?i)sha256:[0-9a-f]{64}")) return false;
        MessageDigest sha256 = MessageDigest.getInstance("SHA-256");
        try (FileInputStream in = new FileInputStream(apk)) {
            byte[] buffer = new byte[32768];
            for (int n; (n = in.read(buffer)) != -1;) sha256.update(buffer, 0, n);
        }
        StringBuilder actual = new StringBuilder("sha256:");
        for (byte b : sha256.digest()) {
            actual.append(Character.forDigit((b & 0xff) >>> 4, 16));
            actual.append(Character.forDigit(b & 0xf, 16));
        }
        return digest.equalsIgnoreCase(actual.toString());
    }
}
