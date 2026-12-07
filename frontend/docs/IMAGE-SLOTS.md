# Image Slots

The interface is complete without photography. Every image slot has a generated poster or typographic fallback, so missing files never render a broken image or shift the layout.

Image slots are disabled by default in `src/lib/media.js`:

```js
export const MEDIA_FLAGS = {
  heroImages: false,
  authImage: false,
  eventImages: false,
  categoryImages: false,
}
```

Place files under `public/images/` and set the relevant flag to `true`.

## Required filenames

| Flag | File | Recommended size | Display aspect |
| --- | --- | --- | --- |
| `heroImages` | `public/images/hero/primary.jpg` | 1200 × 1600 | 3:4 portrait, arch crop |
| `heroImages` | `public/images/hero/secondary.jpg` | 1200 × 1600 | 3:4 portrait |
| `authImage` | `public/images/auth/side.jpg` | 1200 × 1600 | 3:4 portrait, arch crop |
| `eventImages` | `public/images/events/{eventId}.jpg` | 1200 × 900 | 4:3 landscape |
| `categoryImages` | `public/images/categories/{category}.jpg` | 1200 × 900 | Reserved |
| — | `public/images/og-cover.jpg` | 1200 × 630 | Social sharing |

`{eventId}` is the numeric backend event ID. `{category}` is a lowercase category value:

```text
concert.jpg
conference.jpg
workshop.jpg
sports.jpg
exhibition.jpg
```

## Formats and file sizes

The current path constants use `.jpg`. Use high-quality JPEG files at roughly 75–85% quality, or update the extensions in `src/lib/constants.js` if you prefer WebP or AVIF.

Recommended targets:

- Hero and auth: under 350 KB each
- Event posters: under 250 KB each
- Open Graph image: under 300 KB

Keep focal content safely inside the center of the frame. The hero and auth images receive large arched corners and are partially covered by caption cards. Event posters crop with `object-fit: cover` in a 4:3 card.

## Content guidance

- Use photography you have licensed or own.
- Prefer real rooms, crowds, details and textures over generic stock scenes.
- Avoid embedded text, logos or watermarks that will be cropped or duplicated by the UI.
- Keep the palette compatible with maroon `#790B13` and cream `#FFF0DC`.
- Provide meaningful alt text for content images. Hero and auth art are decorative (`alt=""`); event posters are labelled with the event name.
- Do not rely on the image to communicate essential information.

## Behavior when an image is missing

`SmartImage` renders the supplied generated fallback underneath the image. If the file is missing, the image element is removed and the fallback remains. This is why enabling a flag before adding its file is visually safe.

`categoryImages` is currently reserved: category cards use icon and typographic artwork, so the flag has no renderer yet. Add a card image component before enabling it.
