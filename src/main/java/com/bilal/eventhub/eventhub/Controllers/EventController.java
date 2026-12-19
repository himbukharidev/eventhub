package com.bilal.eventhub.eventhub.Controllers;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.bilal.eventhub.eventhub.DTOs.CreateEventDtoRequest;
import com.bilal.eventhub.eventhub.DTOs.CreateEventResponseDto;
import com.bilal.eventhub.eventhub.DTOs.EventResponseDto;
import com.bilal.eventhub.eventhub.Enums.EventCategory;
import com.bilal.eventhub.eventhub.Services.EventService;

import jakarta.validation.Valid;

@RestController
public class EventController {
    @Autowired
    private EventService eventService;

    @GetMapping("/api/events")
    public Page<EventResponseDto> getAllEvents(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "eventStartTime") String sortBy,
            @RequestParam(defaultValue = "asc") String direction,
            @RequestParam(required = false) EventCategory category,
            @RequestParam(required = false) String search) {
        return eventService.getAll(page, size, sortBy, direction, category, search);
    }

    @GetMapping("/api/events/{id}")
    public CreateEventResponseDto getEvent(@PathVariable Long id) {
        return eventService.getEvent(id);
    }

    @PostMapping("/api/events")
    public CreateEventResponseDto addEvent(@Valid @RequestBody CreateEventDtoRequest eventDtoRequest) {
        return eventService.add(eventDtoRequest);
    }

    @PutMapping("/api/events/{id}")
    public CreateEventResponseDto updateEvent(@Valid @RequestBody CreateEventDtoRequest eventDtoRequest,
            @PathVariable Long id) {
        return eventService.update(eventDtoRequest, id);
    }

    @DeleteMapping("/api/events/{id}")
    public boolean deleteEvent(@PathVariable Long id) {
        return eventService.deleteEvent(id);
    }
}
