import type { SVGProps } from 'react'

/**
 * App-shell and settings icons (24 px grid, 1.8 px stroke — same spec as
 * ../Login/icons.tsx, which this page also imports from for shared glyphs).
 * Decorative by default; pair with visible text or an aria-label.
 */
type IconProps = SVGProps<SVGSVGElement> & { size?: number }

function Outline({ size = 18, children, ...rest }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      {children}
    </svg>
  )
}

export const GridIcon = (p: IconProps) => (
  <Outline {...p}>
    <rect x="3.5" y="3.5" width="7" height="7" rx="2" />
    <rect x="13.5" y="3.5" width="7" height="7" rx="2" />
    <rect x="3.5" y="13.5" width="7" height="7" rx="2" />
    <rect x="13.5" y="13.5" width="7" height="7" rx="2" />
  </Outline>
)

export const CalendarIcon = (p: IconProps) => (
  <Outline {...p}>
    <rect x="3.5" y="5" width="17" height="15.5" rx="3" />
    <path d="M3.5 10h17" />
    <path d="M8 3v4" />
    <path d="M16 3v4" />
  </Outline>
)

export const FlameIcon = (p: IconProps) => (
  <Outline {...p}>
    <path d="M12 3c1 3 4.5 4.8 4.5 9.5a4.5 4.5 0 0 1-9 0c0-1.7.7-2.9 1.6-3.8.2 1.4 1 2.2 1.9 2.4C10.6 8.3 11 5.6 12 3Z" />
  </Outline>
)

export const BookIcon = (p: IconProps) => (
  <Outline {...p}>
    <path d="M5 5a2 2 0 0 1 2-2h12v15H7a2 2 0 0 0-2 2Z" />
    <path d="M5 20a2 2 0 0 0 2 1h12v-3" />
  </Outline>
)

export const ChatIcon = (p: IconProps) => (
  <Outline {...p}>
    <path d="M20 15a2 2 0 0 1-2 2H8.5L4 20.5V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2Z" />
  </Outline>
)

export const BarChartIcon = (p: IconProps) => (
  <Outline {...p}>
    <path d="M4 4v16h16" />
    <path d="M8.5 16v-5" />
    <path d="M12.5 16V8" />
    <path d="M16.5 16v-3" />
  </Outline>
)

export const FileTextIcon = (p: IconProps) => (
  <Outline {...p}>
    <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z" />
    <path d="M14 3v5h5" />
    <path d="M9 13h6" />
    <path d="M9 17h6" />
  </Outline>
)

export const GearIcon = (p: IconProps) => (
  <Outline {...p}>
    <path d="M12.2 2.5h-.4a1.9 1.9 0 0 0-1.9 1.9v.2a1.9 1.9 0 0 1-1 1.6l-.4.2a1.9 1.9 0 0 1-1.9 0l-.2-.1a1.9 1.9 0 0 0-2.6.7l-.2.4a1.9 1.9 0 0 0 .7 2.6l.2.1a1.9 1.9 0 0 1 .9 1.6v.5a1.9 1.9 0 0 1-.9 1.6l-.2.1a1.9 1.9 0 0 0-.7 2.6l.2.4a1.9 1.9 0 0 0 2.6.7l.2-.1a1.9 1.9 0 0 1 1.9 0l.4.2a1.9 1.9 0 0 1 1 1.6v.2a1.9 1.9 0 0 0 1.9 1.9h.4a1.9 1.9 0 0 0 1.9-1.9v-.2a1.9 1.9 0 0 1 1-1.6l.4-.2a1.9 1.9 0 0 1 1.9 0l.2.1a1.9 1.9 0 0 0 2.6-.7l.2-.4a1.9 1.9 0 0 0-.7-2.6l-.2-.1a1.9 1.9 0 0 1-.9-1.6v-.5a1.9 1.9 0 0 1 .9-1.6l.2-.1a1.9 1.9 0 0 0 .7-2.6l-.2-.4a1.9 1.9 0 0 0-2.6-.7l-.2.1a1.9 1.9 0 0 1-1.9 0l-.4-.2a1.9 1.9 0 0 1-1-1.6v-.2a1.9 1.9 0 0 0-1.9-1.9Z" />
    <circle cx="12" cy="12" r="3" />
  </Outline>
)

export const LogOutIcon = (p: IconProps) => (
  <Outline {...p}>
    <path d="M9 20.5H6a2 2 0 0 1-2-2v-13a2 2 0 0 1 2-2h3" />
    <path d="m15.5 16.5 4.5-4.5-4.5-4.5" />
    <path d="M20 12H9" />
  </Outline>
)

export const UserIcon = (p: IconProps) => (
  <Outline {...p}>
    <circle cx="12" cy="8" r="4" />
    <path d="M4.5 20.5a7.5 7.5 0 0 1 15 0" />
  </Outline>
)

export const HeartPulseIcon = (p: IconProps) => (
  <Outline {...p}>
    <path d="M19.5 13.5c1.4-1.5 2.5-3 2.5-5A5 5 0 0 0 17 3.5c-1.8 0-3 .6-5 2.5-2-1.9-3.2-2.5-5-2.5a5 5 0 0 0-5 5c0 2 1.1 3.5 2.5 5L12 21Z" />
    <path d="M3.5 12H8l1.5-2.5 3 5L14 12h6.5" />
  </Outline>
)

export const BellIcon = (p: IconProps) => (
  <Outline {...p}>
    <path d="M6 8.5a6 6 0 0 1 12 0c0 6.5 2.5 8.5 2.5 8.5h-17S6 15 6 8.5" />
    <path d="M10.3 20.5a1.9 1.9 0 0 0 3.4 0" />
  </Outline>
)

export const LayersIcon = (p: IconProps) => (
  <Outline {...p}>
    <path d="m12 3 9 5-9 5-9-5Z" />
    <path d="m3 12.5 9 5 9-5" />
    <path d="m3 16.5 9 5 9-5" />
  </Outline>
)

export const StarIcon = (p: IconProps) => (
  <Outline {...p}>
    <path d="m12 3.2 2.7 5.5 6 .9-4.3 4.2 1 6-5.4-2.8-5.4 2.8 1-6-4.3-4.2 6-.9Z" />
  </Outline>
)

export const UploadIcon = (p: IconProps) => (
  <Outline {...p}>
    <path d="M12 15.5V4" />
    <path d="m7 8.5 5-5 5 5" />
    <path d="M5 20h14" />
  </Outline>
)

export const PhoneIcon = (p: IconProps) => (
  <Outline {...p}>
    <rect x="6.5" y="2.5" width="11" height="19" rx="2.5" />
    <path d="M11 18h2" />
  </Outline>
)

export const ChevronDownIcon = (p: IconProps) => (
  <Outline {...p}>
    <path d="m6.5 9.5 5.5 5.5 5.5-5.5" />
  </Outline>
)

export const ChevronRightIcon = (p: IconProps) => (
  <Outline {...p}>
    <path d="m9.5 6 6 6-6 6" />
  </Outline>
)

export const PlusIcon = (p: IconProps) => (
  <Outline {...p}>
    <path d="M12 5v14" />
    <path d="M5 12h14" />
  </Outline>
)

export const RefreshIcon = (p: IconProps) => (
  <Outline {...p}>
    <path d="M20 11a8 8 0 0 0-14.6-4.5L4 8" />
    <path d="M4 3.5V8h4.5" />
    <path d="M4 13a8 8 0 0 0 14.6 4.5L20 16" />
    <path d="M20 20.5V16h-4.5" />
  </Outline>
)
