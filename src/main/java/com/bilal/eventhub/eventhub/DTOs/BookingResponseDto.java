package com.bilal.eventhub.eventhub.DTOs;

import java.time.LocalDateTime;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class BookingResponseDto {
    private Long bookingId;
    private Long eventId;
    private int quantity;
    private String status;
    private LocalDateTime createdAt;
}
