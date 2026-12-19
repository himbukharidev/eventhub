package com.bilal.eventhub.eventhub.Repositories;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.bilal.eventhub.eventhub.Models.BookingModel;

public interface BookingRepository extends JpaRepository<BookingModel, Long> {
List<BookingModel> findByAttendeeUserId(Long userId);

boolean existsByAttendeeUserId(Long userId);

List<BookingModel> findByEventEventId(Long eventId);
}
