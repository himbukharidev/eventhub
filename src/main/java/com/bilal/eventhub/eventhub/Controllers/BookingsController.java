package com.bilal.eventhub.eventhub.Controllers;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import com.bilal.eventhub.eventhub.DTOs.BookingRequestDto;
import com.bilal.eventhub.eventhub.DTOs.BookingResponseDto;
import com.bilal.eventhub.eventhub.Services.BookingService;

import jakarta.validation.Valid;

@RestController
public class BookingsController {
    @Autowired
    private BookingService service;

    @PostMapping("/api/events/{eventId}/bookings")
    public BookingResponseDto bookEvent(@PathVariable("eventId") Long eventId,
            @Valid @RequestBody BookingRequestDto dto) {
        return service.addBooking(eventId, dto);
    }

    @GetMapping("/api/bookings/me")
    public List<BookingResponseDto> getMy() {
        return service.getMineAll();
    }

    @PatchMapping("/api/bookings/{id}/cancel")
    public boolean cancelBooking(@PathVariable Long id) {
        return service.cancelBooking(id);
    }
}
