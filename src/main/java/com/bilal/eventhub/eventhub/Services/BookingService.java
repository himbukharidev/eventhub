package com.bilal.eventhub.eventhub.Services;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import com.bilal.eventhub.eventhub.DTOs.BookingRequestDto;
import com.bilal.eventhub.eventhub.DTOs.BookingResponseDto;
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
    UserPrinciple principle = (UserPrinciple) auth.getPrincipal();
    return principle.getUser();
}
    public BookingResponseDto addBooking(Long id, BookingRequestDto dto) {
        BookingModel mainBooking = new BookingModel();
        EventModel event = eventRepository.findById(id).orElse(null);
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        UserPrinciple principle = (UserPrinciple) authentication.getPrincipal();
        UserModel attendee = principle.getUser();

        mainBooking.setAttendee(attendee);
        mainBooking.setBookingQuantity(dto.getBookingQuantity());
        mainBooking.setEvent(event);
        BookingModel savedBooking = repository.save(mainBooking);

        BookingResponseDto response = new BookingResponseDto();

        response.setBookingId(savedBooking.getBookingId());
        response.setEventId(savedBooking.getEvent().getEventId());
        response.setQuantity(savedBooking.getBookingQuantity());
        response.setStatus(savedBooking.getStatus());
        response.setCreatedAt(savedBooking.getCreatedAt());

        return response;
    }

    public List<BookingResponseDto> getMineAll() {
      List<BookingModel> list = repository.findByAttendeeUserId(getLoggedInUser().getUserId());
        return list.stream().map(booking -> {
            BookingResponseDto response = new BookingResponseDto();

            response.setBookingId(booking.getBookingId());
            response.setEventId(booking.getEvent().getEventId());
            response.setQuantity(booking.getBookingQuantity());
            response.setStatus(booking.getStatus());
            response.setCreatedAt(booking.getCreatedAt());

            return response;
        }).toList();

    }

    public boolean statusUpdated() {
        // TODO Auto-generated method stub
        throw new UnsupportedOperationException("Unimplemented method 'statusUpdated'");
    }

}
