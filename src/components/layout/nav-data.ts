import {
  BookMarked, BookOpen, Building2, CalendarDays, GraduationCap, Gauge, House, MessageCircle, Mic, Search, Settings, TrendingUp,
  type LucideIcon,
} from 'lucide-react'

export interface NavItem {
  href: string
  icon: LucideIcon
  label: 'home' | 'aiChat' | 'aiVoice' | 'phrases' | 'courses' | 'assessment' | 'myLessons' | 'findTutors' | 'progress' | 'settings'
    | 'tutorHome' | 'adminHome' | 'organizations' | 'learnerArea'
}

const homeItem: NavItem = { href: '/dashboard', icon: House, label: 'home' }
const settingsItem: NavItem = { href: '/dashboard/settings', icon: Settings, label: 'settings' }

export interface NavGroup { label: 'practice' | 'study' | 'lessons' | 'growth'; items: NavItem[] }

const learnerGroups: NavGroup[] = [
  {
    label: 'practice',
    items: [
      { href: '/dashboard/ai-chat', icon: MessageCircle, label: 'aiChat' },
      { href: '/dashboard/ai-voice', icon: Mic, label: 'aiVoice' },
      { href: '/dashboard/phrases', icon: BookMarked, label: 'phrases' },
    ],
  },
  {
    label: 'study',
    items: [
      { href: '/dashboard/courses', icon: BookOpen, label: 'courses' },
      { href: '/dashboard/assessment', icon: Gauge, label: 'assessment' },
    ],
  },
  {
    label: 'lessons',
    items: [
      { href: '/dashboard/lessons', icon: CalendarDays, label: 'myLessons' },
      { href: '/dashboard/tutors', icon: Search, label: 'findTutors' },
    ],
  },
  { label: 'growth', items: [{ href: '/dashboard/progress', icon: TrendingUp, label: 'progress' }] },
]

export type NavArea = 'learner' | 'tutor' | 'admin'

// Only pages that exist. Add a page here when it is built.
export const navAreas: Record<NavArea, { top: NavItem[]; groups: NavGroup[]; bottom: NavItem }> = {
  learner: { top: [homeItem], groups: learnerGroups, bottom: settingsItem },
  tutor: {
    top: [{ href: '/tutor', icon: House, label: 'tutorHome' }],
    groups: [],
    bottom: { href: '/dashboard', icon: GraduationCap, label: 'learnerArea' },
  },
  admin: {
    top: [
      { href: '/admin', icon: House, label: 'adminHome' },
      { href: '/admin/organizations', icon: Building2, label: 'organizations' },
    ],
    groups: [],
    bottom: { href: '/dashboard', icon: GraduationCap, label: 'learnerArea' },
  },
}

export function navItems(area: NavArea) {
  const { top, groups, bottom } = navAreas[area]
  return [...top, ...groups.flatMap((group) => group.items), bottom]
}

const areaHomes = ['/dashboard', '/tutor', '/admin']

export function isActive(pathname: string, href: string) {
  return pathname === href || (!areaHomes.includes(href) && pathname.startsWith(`${href}/`))
}
