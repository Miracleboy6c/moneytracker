import {
  Banknote,
  Briefcase,
  Car,
  Clapperboard,
  Gift,
  GraduationCap,
  HeartPulse,
  Laptop,
  MoreHorizontal,
  ShoppingBag,
  Tag,
  TrendingUp,
  Utensils,
  Wallet,
  Zap,
} from 'lucide-react'

/**
 * The `icon` column stores one of these names. Mapping names to real
 * components (instead of dynamic imports) keeps the bundle predictable.
 */
export const CATEGORY_ICONS = {
  utensils: Utensils,
  car: Car,
  'shopping-bag': ShoppingBag,
  zap: Zap,
  'heart-pulse': HeartPulse,
  clapperboard: Clapperboard,
  'graduation-cap': GraduationCap,
  'more-horizontal': MoreHorizontal,
  briefcase: Briefcase,
  laptop: Laptop,
  'trending-up': TrendingUp,
  gift: Gift,
  wallet: Wallet,
  banknote: Banknote,
}

export const ICON_NAMES = Object.keys(CATEGORY_ICONS)

export function CategoryIcon({ name, ...props }) {
  const Icon = CATEGORY_ICONS[name] || Tag
  return <Icon {...props} />
}

/** Preset colors offered in the category form. */
export const COLOR_OPTIONS = [
  '#f97316', '#ef4444', '#ec4899', '#8b5cf6',
  '#6366f1', '#3b82f6', '#06b6d4', '#14b8a6',
  '#16a34a', '#84cc16', '#f59e0b', '#64748b',
]
