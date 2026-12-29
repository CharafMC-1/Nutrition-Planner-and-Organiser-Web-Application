import type { SVGProps } from 'react'

/** Extra outline icons for the app pages (24 px grid, 1.8 px stroke, round caps — blueprint iconography). */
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

export const SearchIcon = (p: IconProps) => (
  <Outline {...p}>
    <circle cx="11" cy="11" r="6.5" />
    <path d="m20 20-4.2-4.2" />
  </Outline>
)
export const XIcon = (p: IconProps) => (
  <Outline {...p}>
    <path d="M6 6l12 12M18 6 6 18" />
  </Outline>
)
export const ScanIcon = (p: IconProps) => (
  <Outline {...p}>
    <path d="M5 5v14M8.5 5v14M12 5v14M15.5 5v14M19 5v14" />
  </Outline>
)
export const CameraIcon = (p: IconProps) => (
  <Outline {...p}>
    <path d="M4 8.5A1.5 1.5 0 0 1 5.5 7H8l1.2-2h5.6L16 7h2.5A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5z" />
    <circle cx="12" cy="13" r="3.4" />
  </Outline>
)
export const TrashIcon = (p: IconProps) => (
  <Outline {...p}>
    <path d="M4.5 7h15M9.5 7V5h5v2M6.5 7l.8 12h9.4l.8-12M10 11v5M14 11v5" />
  </Outline>
)
export const PencilIcon = (p: IconProps) => (
  <Outline {...p}>
    <path d="m5 19 .7-3.6L16.4 4.7a1.8 1.8 0 0 1 2.5 0l.4.4a1.8 1.8 0 0 1 0 2.5L8.6 18.3z" />
  </Outline>
)
export const DropletIcon = (p: IconProps) => (
  <Outline {...p}>
    <path d="M12 3.5s6 6.2 6 10.5a6 6 0 0 1-12 0C6 9.700 12 3.500 12 3.500z" />
  </Outline>
)
export const MinusIcon = (p: IconProps) => (
  <Outline {...p}>
    <path d="M5 12h14" />
  </Outline>
)
export const ChevronLeftIcon = (p: IconProps) => (
  <Outline {...p}>
    <path d="m15 6-6 6 6 6" />
  </Outline>
)
export const TargetIcon = (p: IconProps) => (
  <Outline {...p}>
    <circle cx="12" cy="12" r="8" />
    <circle cx="12" cy="12" r="4.5" />
    <circle cx="12" cy="12" r="1" />
  </Outline>
)
export const TrendDownIcon = (p: IconProps) => (
  <Outline {...p}>
    <path d="m4 7 6 6 3.5-3.5L20 16M20 16v-4.500M20 16h-4.500" />
  </Outline>
)
export const TrendUpIcon = (p: IconProps) => (
  <Outline {...p}>
    <path d="m4 17 6-6 3.500 3.500L20 8M20 8v4.500M20 8h-4.500" />
  </Outline>
)
export const SwapIcon = (p: IconProps) => (
  <Outline {...p}>
    <path d="M5 8h13M14.500 4.500 18 8l-3.500 3.500M19 16H6M9.500 12.500 6 16l3.500 3.500" />
  </Outline>
)
export const ListIcon = (p: IconProps) => (
  <Outline {...p}>
    <path d="M9 7h10M9 12h10M9 17h10M5 7h.01M5 12h.01M5 17h.01" />
  </Outline>
)
export const ClockIcon = (p: IconProps) => (
  <Outline {...p}>
    <circle cx="12" cy="12" r="8" />
    <path d="M12 8v4.500l3 1.500" />
  </Outline>
)
export const FilterIcon = (p: IconProps) => (
  <Outline {...p}>
    <path d="M4 6h16l-6 7v5l-4 2v-7z" />
  </Outline>
)
export const DownloadIcon = (p: IconProps) => (
  <Outline {...p}>
    <path d="M12 4v11M7.500 10.500 12 15l4.500-4.500M5 19h14" />
  </Outline>
)
export const ShieldIcon = (p: IconProps) => (
  <Outline {...p}>
    <path d="M12 3.500 5 6v5.500c0 4.200 3 7.200 7 9 4-1.800 7-4.800 7-9V6z" />
  </Outline>
)
export const HeartIcon = (p: IconProps) => (
  <Outline {...p}>
    <path d="M12 19.500s-7-4.300-7-9.500A4 4 0 0 1 12 8a4 4 0 0 1 7 2c0 5.200-7 9.500-7 9.500z" />
  </Outline>
)
export const UtensilsIcon = (p: IconProps) => (
  <Outline {...p}>
    <path d="M7 4v7M5 4v4a2 2 0 0 0 4 0V4M7 11v9M16 20V4c-2 1.500-3 4-3 7h3" />
  </Outline>
)
export const DotsIcon = (p: IconProps) => (
  <Outline {...p}>
    <path d="M6 12h.01M12 12h.01M18 12h.01" strokeWidth={2.600} />
  </Outline>
)
export const SlidersIcon = (p: IconProps) => (
  <Outline {...p}>
    <path d="M5 7h9M18 7h1M5 17h1M10 17h9M14 5v4M6 15v4" />
  </Outline>
)

export const CupIcon = (p: IconProps) => (
  <Outline {...p}>
    <path d="M7 4h10l-1.2 15a1.5 1.5 0 0 1-1.500 1.400h-4.600A1.500 1.500 0 0 1 8.200 19Z" />
    <path d="M7.500 10h9" />
  </Outline>
)
export const BottleIcon = (p: IconProps) => (
  <Outline {...p}>
    <path d="M10 3h4v2.500l1.500 2.500v11a1.500 1.500 0 0 1-1.500 1.500h-4A1.500 1.500 0 0 1 8.500 19V8L10 5.500Z" />
    <path d="M8.500 12h7" />
  </Outline>
)
