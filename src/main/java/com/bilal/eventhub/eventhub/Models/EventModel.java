package com.bilal.eventhub.eventhub.Models;

import java.time.LocalDateTime;

import org.hibernate.annotations.CreationTimestamp;

import com.bilal.eventhub.eventhub.Enums.EventCategory;

import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Data 
@NoArgsConstructor 
@AllArgsConstructor 
public class EventModel {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long eventId;

    private String eventTitle;
    private String eventDescription;
    private String eventVenue;
    @Enumerated(EnumType.STRING)
    private EventCategory eventCategory;

    private LocalDateTime eventStartTime;

    private int eventCapacity;
    private double eventPrice;
    private int eventRemainingSeats;
    @ManyToOne 
    @JoinColumn(name = "organizer_id")
    private UserModel eventOrganizerId;

    @CreationTimestamp
    private LocalDateTime eventCreatedAt;
}
