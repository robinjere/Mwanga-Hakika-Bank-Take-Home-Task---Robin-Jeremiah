package tz.mhbbank.wallet.util;

import org.springframework.stereotype.Component;

import java.security.SecureRandom;

@Component
public class TransferIdGenerator {

    private static final String CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    private static final int LENGTH = 10;
    private final SecureRandom rng = new SecureRandom();

    /**
     * Generates a cryptographically random 10-character uppercase alphanumeric ID.
     * Example output: "TXN4K2MNPQ", "A3Z9QRWX7B"
     * Collision probability across 1 million IDs: ~0.0015% (36^10 = 3.65 trillion combos)
     */
    public String generate() {
        StringBuilder sb = new StringBuilder(LENGTH);
        for (int i = 0; i < LENGTH; i++) {
            sb.append(CHARS.charAt(rng.nextInt(CHARS.length())));
        }
        return sb.toString();
    }
}
