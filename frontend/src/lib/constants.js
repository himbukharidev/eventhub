export const APP_NAME = 'EventHub'
export const APP_TAGLINE = 'Where the city comes alive.'
export const API_BASE = '/api'

export const CURRENCY_LOCALE = 'en-PK'
export const CURRENCY_CODE = 'PKR'

export const CATEGORIES = [
  {
    value: 'CONCERT',
    label: 'Concerts',
    singular: 'Concert',
    blurb: 'Live music, late nights and rooms that move as one.',
  },
  {
    value: 'CONFERENCE',
    label: 'Conferences',
    singular: 'Conference',
    blurb: 'Ideas worth clearing your calendar for.',
  },
  {
    value: 'WORKSHOP',
    label: 'Workshops',
    singular: 'Workshop',
    blurb: 'Hands-on sessions that leave you sharper.',
  },
  {
    value: 'SPORTS',
    label: 'Sports',
    singular: 'Sports',
    blurb: 'The roar of the crowd, up close.',
  },
  {
    value: 'EXHIBITION',
    label: 'Exhibitions',
    singular: 'Exhibition',
    blurb: 'Art, objects and stories, thoughtfully arranged.',
  },
]

export const CATEGORY_VALUES = CATEGORIES.map((category) => category.value)

export const CATEGORY_META = CATEGORIES.reduce((lookup, category) => {
  lookup[category.value] = category
  return lookup
}, {})

export const USER_ROLES = {
  ATTENDEE: 'USER',
  ORGANIZER: 'ORGANIZER',
  ADMIN: 'ADMIN',
}

export const REGISTER_ROLES = [
  {
    value: USER_ROLES.ATTENDEE,
    title: 'Attendee',
    description: 'Discover, book and keep every ticket in one place.',
  },
  {
    value: USER_ROLES.ORGANIZER,
    title: 'Organizer',
    description: 'Publish your gatherings and manage the guest list.',
  },
]

export const EVENT_LIMITS = {
  nameMin: 1,
  nameMax: 40,
  descriptionMin: 10,
  descriptionMax: 40,
  capacityMin: 2,
  capacityMax: 50000,
  priceMin: 200,
  priceMax: 20000,
  pageSize: 10,
}

export const BOOKING_LIMITS = {
  min: 1,
  max: 10,
}

export const QUERY_KEYS = {
  events: ['events'],
  event: (id) => ['events', String(id)],
  myBookings: ['bookings', 'me'],
}

export const IMAGE_PATHS = {
  heroPrimary: '/images/hero/primary.jpg',
  heroSecondary: '/images/hero/secondary.jpg',
  authAside: '/images/auth/side.jpg',
  ogCover: '/images/og-cover.jpg',
  event: (id) => `/images/events/${id}.jpg`,
  category: (category) => `/images/categories/${String(category).toLowerCase()}.jpg`,
}

export const NAV_LINKS = [
  { label: 'Discover', to: '/events' },
  { label: 'Categories', to: '/#categories' },
  { label: 'How it works', to: '/#how-it-works' },
  { label: 'About', to: '/#about' },
]
