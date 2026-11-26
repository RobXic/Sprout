/** The Sprout Bloom member badge: a golden pill with a blossom, shown next to member names. */
export default function BloomBadge({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  return (
    <span className={`bloom-member bloom-member--${size}`} title="Sprout Bloom member">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        {[0, 72, 144, 216, 288].map((a) => (
          <ellipse key={a} cx="12" cy="6.2" rx="3.6" ry="5" fill="#fff" opacity=".95" transform={`rotate(${a} 12 12)`} />
        ))}
        <circle cx="12" cy="12" r="3.2" fill="#FFB547" />
      </svg>
      BLOOM
    </span>
  )
}
