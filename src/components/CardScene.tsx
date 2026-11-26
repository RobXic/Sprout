import type { Expression } from './Illustrations'
import { SCENES, SCENE_PLACE, SceneBackdrop } from './ActionScenes'
import type { Activity } from './activities'
import type { CategoryId } from './categories'

/** Colours of the drawn card for each category: card, edge, title ink, scene sky, near and far hills. */
export const CARD_THEME: Record<CategoryId, { card: string; edge: string; ink: string; sky: string; hill: string; hill2: string; face: Expression }> = {
  nature: { card: '#DDF0B2', edge: '#9CCB5C', ink: '#2F4A12', sky: '#FFF1D6', hill: '#CDE6A0', hill2: '#B4D98A', face: 'cool' },
  drawing: { card: '#E7DEFB', edge: '#A98BEB', ink: '#3C2A8A', sky: '#F7F3FF', hill: '#DCD0F7', hill2: '#C9B6F3', face: 'happy' },
  music: { card: '#D8E9FB', edge: '#7FB2E5', ink: '#1F4E86', sky: '#F0F7FF', hill: '#C6DDF6', hill2: '#A9CBF0', face: 'cheer' },
  writing: { card: '#FCE3C8', edge: '#EBA866', ink: '#7A3E0E', sky: '#FFF6EA', hill: '#F8D7B3', hill2: '#F2C08E', face: 'watching' },
  exploring: { card: '#DEE2FA', edge: '#8C96E3', ink: '#2E3880', sky: '#F2F4FF', hill: '#CDD2F6', hill2: '#B3BAF0', face: 'surprised' },
  organizing: { card: '#FBDDE8', edge: '#E58CB0', ink: '#7C1F48', sky: '#FFF2F7', hill: '#F6CADB', hill2: '#EEAFC7', face: 'happy' },
}

/** The picture on the drawn card: Sprout doing the activity, in the category's colours. */
export default function CardScene({ activity, bare = false }: { activity: Activity; bare?: boolean }) {
  const t = CARD_THEME[activity.category]
  return (
    <svg className="card-scene act-scene" viewBox="0 0 220 140" aria-hidden="true" preserveAspectRatio={bare ? 'xMidYMax meet' : 'xMidYMid slice'} overflow={bare ? 'visible' : undefined}>
      {!bare && <SceneBackdrop place={SCENE_PLACE[activity.scene]} sky={t.sky} hill={t.hill} hill2={t.hill2} />}
      {SCENES[activity.scene]}
    </svg>
  )
}
