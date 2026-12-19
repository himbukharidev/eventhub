package com.bilal.eventhub.eventhub.Services;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.bilal.eventhub.eventhub.DTOs.CreateEventDtoRequest;
import com.bilal.eventhub.eventhub.DTOs.CreateEventResponseDto;
import com.bilal.eventhub.eventhub.DTOs.EventResponseDto;
import com.bilal.eventhub.eventhub.DTOs.OrganizerSummaryDto;
import com.bilal.eventhub.eventhub.Enums.EventCategory;
import com.bilal.eventhub.eventhub.Enums.UserRole;
import com.bilal.eventhub.eventhub.Models.BookingModel;
import com.bilal.eventhub.eventhub.Models.EventModel;
import com.bilal.eventhub.eventhub.Models.UserModel;
import com.bilal.eventhub.eventhub.Principles.UserPrinciple;
import com.bilal.eventhub.eventhub.Repositories.BookingRepository;
import com.bilal.eventhub.eventhub.Repositories.EventRepository;

@Service
public class EventService {
    @Autowired
    private EventRepository eventRepository;
    @Autowired
    private BookingRepository bookingRepository;

    private static final List<String> SORT_FIELDS = List.of(
            "eventId", "eventName", "eventStartTime", "eventPrice", "eventCapacity", "eventCreatedAt");

    private UserModel getLoggedInUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !(auth.getPrincipal() instanceof UserPrinciple principle)) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required");
        }
        return principle.getUser();
    }

    private void requireOrganizer(UserModel user) {
        if (user.getRole() != UserRole.ORGANIZER) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only organizers can create events");
        }
    }

    private void requireOwnerOrAdmin(EventModel event) {
        UserModel current = getLoggedInUser();
        if (current.getRole() == UserRole.ADMIN) {
            return;
        }
        UserModel organizer = event.getEventOrganizerId();
        if (organizer == null || !organizer.getUserId().equals(current.getUserId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You are not the owner of this event");
        }
    }

    public Page<EventResponseDto> getAll(int page, int size, String sortBy, String direction,
            EventCategory category, String search) {
        if (page < 0) {
            page = 0;
        }
        if (size < 1) {
            size = 10;
        }
        if (size > 50) {
            size = 50;
        }
        if (!SORT_FIELDS.contains(sortBy)) {
            sortBy = "eventStartTime";
        }
        Sort.Direction sortDirection = "desc".equalsIgnoreCase(direction)
                ? Sort.Direction.DESC
                : Sort.Direction.ASC;
        Pageable pageable = PageRequest.of(page, size, Sort.by(sortDirection, sortBy));
        String keyword = (search == null || search.trim().isEmpty()) ? null : search.trim();

        Page<EventModel> events;
        if (category != null && keyword != null) {
            events = eventRepository.findByEventCategoryAndEventNameContainingIgnoreCase(
                    category, keyword, pageable);
        } else if (category != null) {
            events = eventRepository.findByEventCategory(category, pageable);
        } else if (keyword != null) {
            events = eventRepository.findByEventNameContainingIgnoreCase(keyword, pageable);
        } else {
            events = eventRepository.findAll(pageable);
        }

        return events.map(this::toResponse);
    }

    private EventResponseDto toResponse(EventModel event) {
        EventResponseDto response = new EventResponseDto();
        response.setEventId(event.getEventId());
        response.setEventName(event.getEventName());
        response.setEventDescription(event.getEventDescription());
        response.setEventVenue(event.getEventVenue());
        response.setEventStartTime(event.getEventStartTime());
        response.setEventCategory(event.getEventCategory() != null ? event.getEventCategory().name() : null);
        response.setEventCapacity(event.getEventCapacity());
        response.setEventPrice(event.getEventPrice());
        response.setEventRemainingSeats(event.getEventRemainingSeats());
        response.setEventCreatedAt(event.getEventCreatedAt());

        UserModel organizer = event.getEventOrganizerId();
        if (organizer != null) {
            response.setEventOrganizerId(
                    new OrganizerSummaryDto(organizer.getUserId(), organizer.getUserName()));
        }
        return response;
    }

    private CreateEventResponseDto toCreateResponse(EventModel event) {
        CreateEventResponseDto response = new CreateEventResponseDto();
        response.setEventId(event.getEventId());
        response.setEventName(event.getEventName());
        response.setEventDescription(event.getEventDescription());
        response.setEventVenue(event.getEventVenue());
        response.setEventStartTime(event.getEventStartTime());
        response.setEventCategory(event.getEventCategory() != null ? event.getEventCategory().name() : null);
        response.setEventCapacity(event.getEventCapacity());
        response.setEventPrice(event.getEventPrice());

        UserModel organizer = event.getEventOrganizerId();
        if (organizer != null) {
            response.setEventOrganizerId(
                    new OrganizerSummaryDto(organizer.getUserId(), organizer.getUserName()));
        }
        return response;
    }

    public CreateEventResponseDto add(CreateEventDtoRequest eventDtoRequest) {
        UserModel organizer = getLoggedInUser();
        requireOrganizer(organizer);
        EventModel mainEventModel = new EventModel();
        mainEventModel.setEventOrganizerId(organizer);
        mainEventModel.setEventName(eventDtoRequest.getEventName());
        mainEventModel.setEventCapacity(eventDtoRequest.getEventCapacity());
        mainEventModel.setEventRemainingSeats(eventDtoRequest.getEventCapacity());
        mainEventModel.setEventCategory(eventDtoRequest.getEventCategory());
        mainEventModel.setEventDescription(eventDtoRequest.getEventDescription());
        mainEventModel.setEventVenue(eventDtoRequest.getEventVenue());
        mainEventModel.setEventPrice(eventDtoRequest.getEventPrice());
        mainEventModel.setEventStartTime(eventDtoRequest.getEventStartTime());
        EventModel savedEvent = eventRepository.save(mainEventModel);
        return toCreateResponse(savedEvent);
    }

    public CreateEventResponseDto getEvent(Long id) {
        EventModel event = eventRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Event not found"));
        return toCreateResponse(event);
    }

    public boolean deleteEvent(Long id) {
        EventModel event = eventRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Event not found"));
        requireOwnerOrAdmin(event);
        eventRepository.deleteById(id);
        return true;
    }

    private int getBookedSeats(Long eventId) {
        return bookingRepository.findByEventEventId(eventId).stream()
                .filter(booking -> !"CANCELLED".equals(booking.getStatus()))
                .mapToInt(BookingModel::getBookingQuantity)
                .sum();
    }

    public CreateEventResponseDto update(CreateEventDtoRequest dto, Long id) {
        EventModel event = eventRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Event not found"));
        requireOwnerOrAdmin(event);

        int capacity = dto.getEventCapacity();
        int bookedSeats = getBookedSeats(id);
        if (capacity < bookedSeats) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Capacity cannot be lower than the already booked seats (" + bookedSeats + ")");
        }

        event.setEventName(dto.getEventName());
        event.setEventDescription(dto.getEventDescription());
        event.setEventVenue(dto.getEventVenue());
        event.setEventStartTime(dto.getEventStartTime());
        event.setEventCategory(dto.getEventCategory());
        event.setEventCapacity(capacity);
        event.setEventRemainingSeats(capacity - bookedSeats);
        event.setEventPrice(dto.getEventPrice());

        eventRepository.save(event);
        return toCreateResponse(event);
    }
}
