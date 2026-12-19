package com.bilal.eventhub.eventhub.DTOs;

import java.time.LocalDateTime;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class EventResponseDto {
    private Long eventId;
    private String eventName;
    private String eventDescription;
    private String eventVenue;
    private String eventCategory;
    private LocalDateTime eventStartTime;
    private int eventCapacity;
    private double eventPrice;
    private int eventRemainingSeats;
    private LocalDateTime eventCreatedAt;
    private OrganizerSummaryDto eventOrganizerId;
}
