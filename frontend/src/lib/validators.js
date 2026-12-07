import { BOOKING_LIMITS, CATEGORY_VALUES, EVENT_LIMITS } from './constants'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const USERNAME_MIN = 5
const USERNAME_MAX = 25

export function validateLogin(values) {
  const errors = {}
  const userName = String(values.userName ?? '').trim()
  const password = String(values.userPassword ?? '')

  if (!userName) {
    errors.userName = 'Enter your username.'
  } else if (userName.length < USERNAME_MIN || userName.length > USERNAME_MAX) {
    errors.userName = `Username must be between ${USERNAME_MIN} and ${USERNAME_MAX} characters.`
  }

  if (!password) {
    errors.userPassword = 'Enter your password.'
  }

  return errors
}

export function validateRegister(values) {
  const errors = {}
  const userName = String(values.userName ?? '').trim()
  const email = String(values.userEmail ?? '').trim()
  const password = String(values.userPassword ?? '')
  const confirmPassword = String(values.confirmPassword ?? '')

  if (!userName) {
    errors.userName = 'Choose a username.'
  } else if (userName.length < USERNAME_MIN || userName.length > USERNAME_MAX) {
    errors.userName = `Use between ${USERNAME_MIN} and ${USERNAME_MAX} characters.`
  }

  if (!email) {
    errors.userEmail = 'Enter your email address.'
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.userEmail = 'Enter a valid email address.'
  }

  if (!password) {
    errors.userPassword = 'Create a password.'
  } else if (password.length < 8) {
    errors.userPassword = 'Use at least 8 characters.'
  } else if (password.length > 72) {
    errors.userPassword = 'Use 72 characters or fewer.'
  }

  if (!confirmPassword) {
    errors.confirmPassword = 'Confirm your password.'
  } else if (confirmPassword !== password) {
    errors.confirmPassword = "Passwords don't match."
  }

  if (!values.role) {
    errors.role = 'Choose how you want to use EventHub.'
  }

  return errors
}

export function validateEvent(values) {
  const errors = {}
  const name = String(values.eventName ?? '').trim()
  const description = String(values.eventDescription ?? '').trim()
  const venue = String(values.eventVenue ?? '').trim()
  const capacity = Number(values.eventCapacity)
  const price = Number(values.eventPrice)

  if (!name) {
    errors.eventName = 'Give your event a name.'
  } else if (name.length > EVENT_LIMITS.nameMax) {
    errors.eventName = `Keep the name within ${EVENT_LIMITS.nameMax} characters.`
  }

  if (!description) {
    errors.eventDescription = 'Add a short description.'
  } else if (
    description.length < EVENT_LIMITS.descriptionMin ||
    description.length > EVENT_LIMITS.descriptionMax
  ) {
    errors.eventDescription = `The server accepts ${EVENT_LIMITS.descriptionMin}–${EVENT_LIMITS.descriptionMax} characters.`
  }

  if (!venue) {
    errors.eventVenue = 'Add the venue.'
  }

  if (!values.eventStartTime) {
    errors.eventStartTime = 'Choose a start date and time.'
  } else {
    const start = new Date(values.eventStartTime)
    if (Number.isNaN(start.getTime())) {
      errors.eventStartTime = 'Choose a valid start date and time.'
    } else if (start.getTime() <= Date.now()) {
      errors.eventStartTime = 'The start time needs to be in the future.'
    }
  }

  if (!values.eventCategory) {
    errors.eventCategory = 'Choose a category.'
  } else if (!CATEGORY_VALUES.includes(values.eventCategory)) {
    errors.eventCategory = 'Choose a valid category.'
  }

  if (String(values.eventCapacity ?? '').trim() === '') {
    errors.eventCapacity = 'Add the capacity.'
  } else if (!Number.isInteger(capacity)) {
    errors.eventCapacity = 'Capacity must be a whole number.'
  } else if (capacity < EVENT_LIMITS.capacityMin || capacity > EVENT_LIMITS.capacityMax) {
    errors.eventCapacity = `Capacity must be between ${EVENT_LIMITS.capacityMin} and ${EVENT_LIMITS.capacityMax}.`
  }

  if (String(values.eventPrice ?? '').trim() === '') {
    errors.eventPrice = 'Add a ticket price.'
  } else if (!Number.isFinite(price)) {
    errors.eventPrice = 'Enter a valid price.'
  } else if (price < EVENT_LIMITS.priceMin || price > EVENT_LIMITS.priceMax) {
    errors.eventPrice = `The server accepts prices from ${EVENT_LIMITS.priceMin} to ${EVENT_LIMITS.priceMax}.`
  }

  return errors
}

export function validateBookingQuantity(quantity) {
  const value = Number(quantity)
  if (!Number.isInteger(value)) return 'Choose how many seats you need.'
  if (value < BOOKING_LIMITS.min || value > BOOKING_LIMITS.max) {
    return `Choose between ${BOOKING_LIMITS.min} and ${BOOKING_LIMITS.max} seats.`
  }
  return null
}

export function passwordStrength(password = '') {
  if (!password) return { score: 0, label: 'Add a password' }

  let score = 0
  if (password.length >= 8) score += 1
  if (password.length >= 12) score += 1
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1
  if (/\d/.test(password)) score += 1
  if (/[^A-Za-z0-9]/.test(password)) score += 1

  const capped = Math.min(score, 4)
  const labels = ['Very weak', 'Weak', 'Fair', 'Good', 'Strong']
  return { score: capped, label: labels[capped] }
}
