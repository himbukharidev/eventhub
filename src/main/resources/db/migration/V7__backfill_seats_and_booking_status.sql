-- Fill in seat counts for existing events and normalize old booking statuses.

UPDATE event_model e
SET event_remaining_seats = GREATEST(
    e.event_capacity - COALESCE(
        (SELECT SUM(b.booking_quantity)
         FROM booking_model b
         WHERE b.event_id = e.event_id
           AND (b.status IS NULL OR b.status <> 'CANCELLED')),
        0
    ),
    0
);

UPDATE booking_model
SET status = 'CONFIRMED'
WHERE status IS NULL;
