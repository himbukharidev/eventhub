package com.bilal.eventhub.eventhub.Services;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.bilal.eventhub.eventhub.DTOs.BookingRequestDto;
import com.bilal.eventhub.eventhub.DTOs.BookingResponseDto;
import com.bilal.eventhub.eventhub.Enums.UserRole;
import com.bilal.eventhub.eventhub.Models.BookingModel;
import com.bilal.eventhub.eventhub.Models.EventModel;
import com.bilal.eventhub.eventhub.Models.UserModel;
import com.bilal.eventhub.eventhub.Principles.UserPrinciple;
import com.bilal.eventhub.eventhub.Repositories.BookingRepository;
import com.bilal.eventhub.eventhub.Repositories.EventRepository;

@Service
public class BookingService {
    @Autowired
    private BookingRepository repository;
    @Autowired
    private EventRepository eventRepository;

    private UserModel getLoggedInUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !(auth.getPrincipal() instanceof UserPrinciple principle)) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required");
        }
        return principle.getUser();
    }

    private BookingResponseDto toResponse(BookingModel booking) {
        BookingResponseDto response = new BookingResponseDto();
        response.setBookingId(booking.getBookingId());
        response.setEventId(booking.getEvent().getEventId());
        response.setQuantity(booking.getBookingQuantity());
        response.setStatus(booking.getStatus());
        response.setCreatedAt(booking.getCreatedAt());
        return response;
    }

    @Transactional
    public BookingResponseDto addBooking(Long eventId, BookingRequestDto dto) {
        EventModel event = eventRepository.findById(eventId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Event not found"));

        if (dto.getBookingQuantity() > event.getEventRemainingSeats()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Not enough seats available. Remaining seats: " + event.getEventRemainingSeats());
        }

        event.setEventRemainingSeats(event.getEventRemainingSeats() - dto.getBookingQuantity());
        eventRepository.save(event);

        BookingModel mainBooking = new BookingModel();
        mainBooking.setAttendee(getLoggedInUser());
        mainBooking.setBookingQuantity(dto.getBookingQuantity());
        mainBooking.setEvent(event);
        mainBooking.setStatus("CONFIRMED");
        return toResponse(repository.save(mainBooking));
    }

    public List<BookingResponseDto> getMineAll() {
        return repository.findByAttendeeUserId(getLoggedInUser().getUserId())
                .stream().map(this::toResponse).toList();
    }

    @Transactional
    public boolean cancelBooking(Long bookingId) {
        BookingModel booking = repository.findById(bookingId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Booking not found"));
        UserModel current = getLoggedInUser();
        UserModel attendee = booking.getAttendee();
        boolean isOwner = attendee != null && attendee.getUserId().equals(current.getUserId());
        if (current.getRole() != UserRole.ADMIN && !isOwner) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You can only cancel your own bookings");
        }
        if ("CANCELLED".equals(booking.getStatus())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Booking is already cancelled");
        }

        booking.setStatus("CANCELLED");
        repository.save(booking);

        EventModel event = booking.getEvent();
        if (event != null) {
            event.setEventRemainingSeats(event.getEventRemainingSeats() + booking.getBookingQuantity());
            eventRepository.save(event);
        }
        return true;
    }
}
