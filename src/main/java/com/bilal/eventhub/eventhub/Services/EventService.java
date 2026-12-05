package com.bilal.eventhub.eventhub.Services;

import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import com.bilal.eventhub.eventhub.DTOs.CreateEventDtoRequest;
import com.bilal.eventhub.eventhub.DTOs.CreateEventResponseDto;
import com.bilal.eventhub.eventhub.Models.EventModel;
import com.bilal.eventhub.eventhub.Models.UserModel;
import com.bilal.eventhub.eventhub.Repositories.EventRepository;
import com.bilal.eventhub.eventhub.Repositories.UserRepository;

@Service
public class EventService {
    @Autowired
    private EventRepository eventRepository;
    @Autowired
    private UserRepository userRepository;

    public UserModel getLoggedInUser() {
        String username = SecurityContextHolder.getContext()
                .getAuthentication()
                .getName();

        return userRepository.findByUserName(username);
    }

    public Page<EventModel> getAll() {
        Page<EventModel> events = eventRepository.findAll(PageRequest.of(0, 10));
        return events;

    }

    public CreateEventResponseDto add(CreateEventDtoRequest eventDtoRequest) {
        EventModel mainEventModel = new EventModel();
        mainEventModel.setEventOrganizerId(getLoggedInUser());
        mainEventModel.setEventName(eventDtoRequest.getEventName());
        mainEventModel.setEventCapacity(eventDtoRequest.getEventCapacity());
        mainEventModel.setEventCategory(eventDtoRequest.getEventCategory());
        mainEventModel.setEventDescription(eventDtoRequest.getEventDescription());
        mainEventModel.setEventVenue(eventDtoRequest.getEventVenue());
        mainEventModel.setEventPrice(eventDtoRequest.getEventPrice());
        mainEventModel.setEventStartTime(eventDtoRequest.getEventStartTime());
        EventModel savedEvent = eventRepository.save(mainEventModel);
        CreateEventResponseDto responseEvent = new CreateEventResponseDto();
        responseEvent.setEventName(savedEvent.getEventName());
        responseEvent.setEventDescription(savedEvent.getEventDescription());
        responseEvent.setEventVenue(savedEvent.getEventVenue());
        responseEvent.setEventStartTime(savedEvent.getEventStartTime());
        responseEvent.setEventCategory(savedEvent.getEventCategory().name());
        responseEvent.setEventCapacity(savedEvent.getEventCapacity());
        responseEvent.setEventPrice(savedEvent.getEventPrice());

        return responseEvent;

    }

    public Optional<CreateEventResponseDto> getEvent(Long id) {
        return eventRepository.findById(id).map(event -> {
            CreateEventResponseDto response = new CreateEventResponseDto();
            response.setEventName(event.getEventName());
            response.setEventDescription(event.getEventDescription());
            response.setEventVenue(event.getEventVenue());
            response.setEventStartTime(event.getEventStartTime());
            response.setEventCategory(event.getEventCategory().name());
            response.setEventCapacity(event.getEventCapacity());
            response.setEventPrice(event.getEventPrice());
            return response;
        });

        // return responseEvent;
    }

    public boolean deleteEvent(Long id) {
        EventModel event = eventRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Event not found"));

        if (event.getEventOrganizerId().getUserId()
                .equals(getLoggedInUser().getUserId())) {

            eventRepository.deleteById(id);
            return true;
        }

        throw new RuntimeException("You are not the owner");
    }

    // Optional<EventModel> event = eventRepository.findById(id);
    // if (event.isPresent()) {
    // eventRepository.delete(event.get());
    // return true;
    // }else{
    // return false;
    // }

    public CreateEventResponseDto update(CreateEventDtoRequest dto, Long id) {

        EventModel event = eventRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Event not found"));
        if (!event.getEventOrganizerId().getUserId()
                .equals(getLoggedInUser().getUserId())) {
            throw new RuntimeException("You are not the owner");
        }
        event.setEventName(dto.getEventName());
        event.setEventDescription(dto.getEventDescription());
        event.setEventVenue(dto.getEventVenue());
        event.setEventStartTime(dto.getEventStartTime());
        event.setEventCategory(dto.getEventCategory());
        event.setEventCapacity(dto.getEventCapacity());
        event.setEventPrice(dto.getEventPrice());

        eventRepository.save(event);

        CreateEventResponseDto response = new CreateEventResponseDto();
        response.setEventName(event.getEventName());
        response.setEventDescription(event.getEventDescription());
        response.setEventVenue(event.getEventVenue());
        response.setEventStartTime(event.getEventStartTime());
        response.setEventCategory(event.getEventCategory().name());
        response.setEventCapacity(event.getEventCapacity());
        response.setEventPrice(event.getEventPrice());

        return response;
    }
}
