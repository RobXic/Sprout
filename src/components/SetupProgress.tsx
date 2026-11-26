import type { CSSProperties } from 'react'
import BackButton from './BackButton'

/** Back arrow, progress bar and "1/2" counter at the top of the profile setup steps. */
export default function SetupProgress({ step, steps }: { step: number; steps: number }) {
  // The bar grows from where the previous step left it.
  const style = { width: `${(step / steps) * 100}%`, '--from': (step - 1) / step } as CSSProperties
  return (
    <header className="setup__top">
      <BackButton />
      <div
        className="progress"
        role="progressbar"
        aria-label="Profile setup"
        aria-valuemin={1}
        aria-valuemax={steps}
        aria-valuenow={step}
        aria-valuetext={`Step ${step} of ${steps}`}
      >
        <span className="progress__fill" style={style} />
      </div>
      <span className="progress__count" aria-hidden="true">{step}/{steps}</span>
    </header>
  )
}
