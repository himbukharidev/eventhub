package com.bilal.eventhub.eventhub.Utils;

import java.util.Locale;

public final class EmailNormalizer {

    private EmailNormalizer() {
    }

    public static String normalize(String email) {
        if (email == null) {
            return null;
        }
        return email.trim().toLowerCase(Locale.ROOT);
    }

    public static boolean isValid(String email) {
        String normalized = normalize(email);
        if (normalized == null || normalized.isEmpty()) {
            return false;
        }
        return normalized.matches("^[^\\s@]+@[^\\s@]+\\.[^\\s@]{2,}$");
    }
}
