import type { Partner } from './shopData'

const PREFIX: Record<Partner, string> = { Skillshare: 'SKL', Udemy: 'UDM', Coursera: 'CRS', edX: 'EDX' }
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789' // no 0/O or 1/I/L, so codes are easy to read and type

/** A new redemption code for a partner course, e.g. "SKL-7F3K-Q9PX". (Sample codes until there's a backend.) */
export function newCode(partner: Partner) {
  const pick = () => ALPHABET[Math.floor(Math.random() * ALPHABET.length)]
  const block = () => Array.from({ length: 4 }, pick).join('')
  return `${PREFIX[partner]}-${block()}-${block()}`
}

/** Copy text to the clipboard; falls back to a hidden text field where the clipboard API isn't allowed. */
export async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    try {
      const t = document.createElement('textarea')
      t.value = text
      t.style.position = 'fixed'
      t.style.opacity = '0'
      document.body.appendChild(t)
      t.select()
      const ok = document.execCommand('copy')
      t.remove()
      return ok
    } catch {
      return false
    }
  }
}
