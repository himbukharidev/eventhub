import {
  Megaphone,
  Music4,
  Palette,
  Presentation,
  Sparkles,
  Trophy,
  UserRound,
  Wrench,
} from 'lucide-react'

export const CATEGORY_ICONS = {
  CONCERT: Music4,
  CONFERENCE: Presentation,
  WORKSHOP: Wrench,
  SPORTS: Trophy,
  EXHIBITION: Palette,
}

export const ROLE_ICONS = {
  USER: UserRound,
  ORGANIZER: Megaphone,
}

export function CategoryIcon({ category, ...props }) {
  const Icon = CATEGORY_ICONS[category] ?? Sparkles
  return <Icon {...props} />
}

export function RoleIcon({ role, ...props }) {
  const Icon = ROLE_ICONS[role] ?? UserRound
  return <Icon {...props} />
}
