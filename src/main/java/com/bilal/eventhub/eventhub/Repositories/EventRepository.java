package com.bilal.eventhub.eventhub.Repositories;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import com.bilal.eventhub.eventhub.Enums.EventCategory;
import com.bilal.eventhub.eventhub.Models.EventModel;

public interface EventRepository extends JpaRepository<EventModel, Long> {

    boolean existsByEventOrganizerId_UserId(Long userId);

    Page<EventModel> findByEventNameContainingIgnoreCase(String eventName, Pageable pageable);

    Page<EventModel> findByEventCategory(EventCategory eventCategory, Pageable pageable);

    Page<EventModel> findByEventCategoryAndEventNameContainingIgnoreCase(
            EventCategory eventCategory, String eventName, Pageable pageable);

}
