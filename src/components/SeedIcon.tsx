/** The seed shape (24×24 box): pointed tip at the top right, round at the bottom. */
// eslint-disable-next-line react-refresh/only-export-components
export const SEED = {
  outline: 'M15.6 2.3C15.5 3.6 16.6 4.6 17.6 6 19.7 8.9 20.6 11.7 20.1 14.9 19.5 19.2 15.8 21.9 11.4 21.6 6.6 21.3 3.6 18.1 4.2 13.6 4.9 8.7 9.6 4.6 15.6 2.3Z',
  vein: 'M8.6 17.6Q10.3 12.3 14.6 8.8',
  shine: 'M7.4 11.4Q8.6 8 11.6 5.8',
}

/** The Seeds currency icon. */
export default function SeedIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d={SEED.outline} fill="#F9CF62" stroke="#C4892B" strokeWidth="2" strokeLinejoin="round" />
      <path d={SEED.shine} fill="none" stroke="#FFE7A3" strokeWidth="1.5" strokeLinecap="round" />
      <path d={SEED.vein} fill="none" stroke="#C4892B" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}
