-- Enforce unique usernames and emails in the database (case-insensitive).
-- First remove duplicate rows, keeping the oldest account for each value.

DELETE FROM all_users u
USING all_users k
WHERE u.primary_key > k.primary_key
  AND lower(u.user_name) = lower(k.user_name)
  AND NOT EXISTS (SELECT 1 FROM event_model e WHERE e.organizer_id = u.primary_key)
  AND NOT EXISTS (SELECT 1 FROM booking_model b WHERE b.attendee_id = u.primary_key);

DELETE FROM all_users u
USING all_users k
WHERE u.primary_key > k.primary_key
  AND lower(u.user_email) = lower(k.user_email)
  AND NOT EXISTS (SELECT 1 FROM event_model e WHERE e.organizer_id = u.primary_key)
  AND NOT EXISTS (SELECT 1 FROM booking_model b WHERE b.attendee_id = u.primary_key);

CREATE UNIQUE INDEX IF NOT EXISTS uq_all_users_user_name ON all_users (lower(user_name));
CREATE UNIQUE INDEX IF NOT EXISTS uq_all_users_user_email ON all_users (lower(user_email));
