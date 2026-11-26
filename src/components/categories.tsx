import type { ReactNode } from 'react'

/** Activity categories offered on "What do you enjoy?". */
export const CATEGORIES = [
  { id: 'drawing', label: 'Drawing', color: '#7B5BD6', tile: '#EFE8FD' },
  { id: 'music', label: 'Music', color: '#3F86DB', tile: '#E2EEFC' },
  { id: 'writing', label: 'Writing', color: '#DF7F22', tile: '#FDEAD6' },
  { id: 'nature', label: 'Nature', color: '#58A12B', tile: '#E5F4D2' },
  { id: 'exploring', label: 'Exploring', color: '#5868D2', tile: '#E5E7FB' },
  { id: 'organizing', label: 'Organizing', color: '#D24E83', tile: '#FCE2EC' },
] as const

export type CategoryId = (typeof CATEGORIES)[number]['id']

export const categoryById = (id: CategoryId) => CATEGORIES.find((c) => c.id === id)!

const PATHS: Record<CategoryId, ReactNode> = {
  drawing: (
    <>
      <path d="M4.5 19.5l1.2-4.6L15.4 5.2a2 2 0 0 1 2.8 0l.6.6a2 2 0 0 1 0 2.8L9.1 18.3z" className="ci-fill" />
      <path d="M14 6.6l3.4 3.4" />
      <path d="M13 20h7" />
    </>
  ),
  music: (
    <>
      <path d="M9 17.5V6.2l10-2.2v11.3" />
      <circle cx="6.6" cy="17.6" r="2.6" className="ci-solid" />
      <circle cx="16.6" cy="15.5" r="2.6" className="ci-solid" />
      <path d="M9 9.4l10-2.2" />
    </>
  ),
  writing: (
    <>
      <rect x="6" y="3" width="13" height="18" rx="2.2" className="ci-fill" />
      <path d="M10 8h5.5M10 12h5.5M10 16h3.5" />
      <path d="M4 7h3.5M4 12h3.5M4 17h3.5" />
    </>
  ),
  nature: (
    <>
      <path d="M5 19C5 10.5 10.5 5 20 4c0 9.5-5.5 15-15 15z" className="ci-fill" />
      <path d="M5 19l9-9M10 14h4M10 14v-4" />
    </>
  ),
  exploring: (
    <>
      <circle cx="12" cy="12" r="9" className="ci-fill" />
      <path d="M15.6 8.4l-2 5.2-5.2 2 2-5.2z" className="ci-solid" />
    </>
  ),
  organizing: (
    <>
      <rect x="4" y="4" width="16" height="7" rx="1.8" className="ci-fill" />
      <rect x="4" y="13" width="16" height="7" rx="1.8" className="ci-fill" />
      <path d="M10 7.5h4M10 16.5h4" />
    </>
  ),
}

/** A category's icon. Nested <svg>, so it works both in HTML and inside an illustration. */
export function CategoryIcon({ id, size = 24, x, y }: { id: CategoryId; size?: number; x?: number; y?: number }) {
  const { color } = categoryById(id)
  return (
    <svg
      className="cat-icon"
      x={x}
      y={y}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ color }}
      aria-hidden="true"
    >
      {PATHS[id]}
    </svg>
  )
}
