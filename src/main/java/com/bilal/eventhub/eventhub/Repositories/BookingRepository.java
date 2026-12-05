package com.bilal.eventhub.eventhub.Repositories;

import org.springframework.data.jpa.repository.JpaRepository;

import com.bilal.eventhub.eventhub.Models.BookingModel;

public interface BookingRepository extends JpaRepository<BookingModel, Long> {

}
