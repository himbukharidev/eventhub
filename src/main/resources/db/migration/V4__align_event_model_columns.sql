-- Align event_model with the current EventModel entity (eventTitle -> eventName).

DO
$$
    BEGIN
        IF EXISTS (SELECT 1
                   FROM information_schema.columns
                   WHERE table_schema = current_schema()
                     AND table_name = 'event_model'
                     AND column_name = 'event_title') THEN
            IF EXISTS (SELECT 1
                       FROM information_schema.columns
                       WHERE table_schema = current_schema()
                         AND table_name = 'event_model'
                         AND column_name = 'event_name') THEN
                UPDATE event_model SET event_name = event_title WHERE event_name IS NULL;
                ALTER TABLE event_model DROP COLUMN event_title;
            ELSE
                ALTER TABLE event_model RENAME COLUMN event_title TO event_name;
            END IF;
        ELSE
            ALTER TABLE event_model ADD COLUMN IF NOT EXISTS event_name VARCHAR(255);
        END IF;
    END
$$;
