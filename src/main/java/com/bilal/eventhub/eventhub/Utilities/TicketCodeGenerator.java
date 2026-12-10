package com.bilal.eventhub.eventhub.Utilities;

import java.util.UUID;

public final class TicketCodeGenerator {

    private TicketCodeGenerator() {
    }

    public static String generate() {
        return UUID.randomUUID().toString().substring(0, 8).toUpperCase();
    }
}
