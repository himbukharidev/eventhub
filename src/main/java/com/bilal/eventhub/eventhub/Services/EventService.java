package com.bilal.eventhub.eventhub.Services;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

import com.bilal.eventhub.eventhub.Models.EventModel;
import com.bilal.eventhub.eventhub.Repositories.EventRepository;

@Service
public class EventService {
    @Autowired
    private EventRepository eventRepository;

   public Page<EventModel> getAll() {
Page<EventModel> events = eventRepository.findAll(PageRequest.of(0, 10));
return events; 

    }

}
