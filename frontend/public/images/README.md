# EventHub Image Assets

Image slots are off by default. The interface uses generated poster art until you add files and enable the matching flag in `src/lib/media.js`.

Expected layout:

```text
public/images/
  hero/
    primary.jpg     1200 x 1600, 3:4
    secondary.jpg   1200 x 1600, 3:4
  auth/
    side.jpg        1200 x 1600, 3:4
  events/
    {eventId}.jpg   1200 x 900, 4:3
  categories/
    concert.jpg     reserved
    conference.jpg  reserved
    workshop.jpg    reserved
    sports.jpg      reserved
    exhibition.jpg  reserved
  og-cover.jpg      1200 x 630
```

Use licensed or original photography. Keep focal content centered because hero and auth images use arched crops. Missing files safely fall back to generated artwork.

See `docs/IMAGE-SLOTS.md` for flags, sizes, behavior and content guidance.
