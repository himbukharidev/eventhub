package com.bilal.eventhub.eventhub.Models;

import java.time.LocalDateTime;

import org.hibernate.annotations.CreationTimestamp;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
public class BookingModel {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private long bookingId;
    @NotNull
    @Min(value = 1)
    @Max(value = 10)
    private int bookingQuantity;
    @ManyToOne
    @JoinColumn(name = "attendee_id")
    private UserModel attendee;
    @ManyToOne
    @JoinColumn(name = "event_id")
    private EventModel event;
    private String status;

    @CreationTimestamp
    private LocalDateTime createdAt;
}
