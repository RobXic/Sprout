/** The XP mark: a lime star with a little bolt. */
export default function XpIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 1.8l2.9 6.2 6.8.8-5 4.6 1.4 6.7L12 16.7 5.9 20.1l1.4-6.7-5-4.6 6.8-.8z" fill="#C3EA3B" stroke="#7FA81E" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M12.8 7.6l-3 4.6h2.4l-1 4.2 3.2-5h-2.4z" fill="#3E5A0A" />
    </svg>
  )
}
