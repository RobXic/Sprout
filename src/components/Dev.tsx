import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'

/** Settings the DEV panel can change while testing. */
export type DevSettings = {
  /** Break timers run this many times faster (takes effect immediately). */
  speed: number
  /** Chest upgrades: normal luck, always upgrade, or never. */
  luck: 'random' | 'always' | 'never'
  /** Bumped by "Finish break now"; the break screen listens for it. */
  finishSignal: number
  /** Bumped by the skip buttons: skip `ms` of break time (or, if negative, jump to 5 seconds left). */
  skip: { n: number; ms: number }
}

type DevApi = DevSettings & { set: (patch: Partial<DevSettings>) => void }

const DevContext = createContext<DevApi>({ speed: 1, luck: 'random', finishSignal: 0, skip: { n: 0, ms: 0 }, set: () => {} })

export function DevProvider({ children }: { children: ReactNode }) {
  const [s, setS] = useState<DevSettings>({ speed: 1, luck: 'random', finishSignal: 0, skip: { n: 0, ms: 0 } })
  const set = useCallback((patch: Partial<DevSettings>) => setS((x) => ({ ...x, ...patch })), [])
  const value = useMemo(() => ({ ...s, set }), [s, set])
  return <DevContext.Provider value={value}>{children}</DevContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export const useDev = () => useContext(DevContext)
