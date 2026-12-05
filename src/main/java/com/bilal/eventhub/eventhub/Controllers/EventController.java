package com.bilal.eventhub.eventhub.Controllers;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import com.bilal.eventhub.eventhub.Models.EventModel;
import com.bilal.eventhub.eventhub.Services.EventService;

@RestController
public class EventController {
    @Autowired
    private EventService eventService;

    @GetMapping("/api/events")
    public Page<EventModel> getAllEvents() {
        return eventService.getAll();
    }

}
