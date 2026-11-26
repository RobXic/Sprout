/**
 * Every phone gets the same layout. Sprout is designed for phones 375px wide or wider; on
 * narrower ones (old iPhone SE, small Androids, folded Galaxy Fold) the whole app is scaled down
 * evenly, so nothing gets squeezed, wrapped or cut off. Wider phones are left as they are.
 */
const BASE = 375

export function fitScreen() {
  const apply = () => {
    const w = window.visualViewport?.width ?? window.innerWidth
    // Tablets and desktops show the framed phone instead (see index.css, min-width: 600px).
    const z = w < BASE ? Math.max(0.7, w / BASE) : 1
    document.documentElement.style.setProperty('zoom', z === 1 ? '' : z.toFixed(4))
    document.documentElement.dataset.fit = z === 1 ? 'native' : 'scaled'
  }
  apply()
  window.addEventListener('resize', apply)
  window.addEventListener('orientationchange', apply)
}
