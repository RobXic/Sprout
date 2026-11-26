import type { CategoryId } from './categories'
import type { SceneId } from './ActionScenes'
import { ACTIVITY_TEXT } from './activityList'

export const TIME_RANGES = [
  { id: '3-10', label: '3-10 min', min: 3, max: 10 },
  { id: '10-20', label: '10-20 min', min: 10, max: 20 },
  { id: '20-30', label: '20-30 min', min: 20, max: 30 },
  { id: '30+', label: '30+ min', min: 30, max: 45 },
] as const
export type TimeRange = (typeof TIME_RANGES)[number]['id']

export const rangeById = (id: TimeRange) => TIME_RANGES.find((t) => t.id === id)!

/** Sprout picks a break length (whole minutes) within the chosen range. */
export const pickMinutes = (id: TimeRange) => {
  const { min, max } = rangeById(id)
  return min + Math.floor(Math.random() * (max - min + 1))
}

export type Activity = { id: string; category: CategoryId; range: TimeRange; title: string; text: string; scene: SceneId }

/** Which animated scene fits an activity: the first keyword match wins, otherwise the category's scenes take turns. */
const SCENE_RULES: Record<CategoryId, [RegExp, SceneId][]> = {
  nature: [
    [/\b(rain|puddle|umbrella|raincoat)/i, 'rain'],
    [/\b(star|moon|night|stargaz)/i, 'stars'],
    [/\b(sun|sunny|sunshine|sunrise|sunset)\b/i, 'sunbathe'],
    [/\b(cloud|sky|wind|breeze)/i, 'clouds'],
    [/\b(bird|feather)/i, 'birds'],
    [/\b(water|plant|seed|sprout|herb|garden|pot|weed|repot|cutting)/i, 'water'],
    [/\b(flower|petal|bee|butterfly|bloom|wildflower|daisy)/i, 'flowers'],
    [/\b(leaf|leaves|tree|bark|branch|pinecone|acorn|forest|fruit)/i, 'leaves'],
    [/\b(breath|calm|quiet|listen|stretch|nap|rest|sit|smell|sniff)/i, 'breathe'],
    [/\b(walk|stroll|loop|trail|hike|hill|wander|meadow|beach|river|park|picnic)/i, 'walk'],
  ],
  drawing: [
    [/\b(chalk)/i, 'chalk'],
    [/\b(paint|watercolou?r|colour|color|swatch|ink|mural)/i, 'paint'],
    [/\b(comic|panel|cartoon|zine|picture book|script)/i, 'comic'],
    [/\b(shape|circle|pattern|geometric|mandala|mosaic|tile|zigzag|dot)/i, 'shapes'],
    [/\b(doodle|squiggle|scribble|letter|sticker|emoji)/i, 'doodle'],
    [/\b(easel|still life|portrait|landscape|sketch|draw)/i, 'easel'],
  ],
  music: [
    [/\b(guitar|strum|chord|ukulele)/i, 'guitar'],
    [/\b(drum|beat|rhythm|clap|tap|percussion|beatbox|finger)/i, 'drums'],
    [/\b(piano|keyboard|scale|duet)/i, 'piano'],
    [/\b(shaker|jar|kitchen|instrument|orchestra|pots)/i, 'shaker'],
    [/\b(sing|song|lyric|chorus|karaoke|vocal|choir|jingle|concert|cover)/i, 'sing'],
    [/\b(listen|album|radio|record|playlist|headphone|genre|swap)/i, 'headphones'],
    [/\b(hum|whistle|melody|tune|lullaby)/i, 'hum'],
  ],
  writing: [
    [/\b(postcard)/i, 'postcard'],
    [/\b(letter|note|thank|card|pen pal)/i, 'letter'],
    [/\b(read|book|chapter|page|blurb|review)/i, 'read'],
    [/\b(poem|haiku|rhym|poetry|verse|acrostic|lyrics)/i, 'poem'],
    [/\b(list|goal|plan|wish|bucket)/i, 'list'],
    [/\b(journal|diary|memory|gratitude|grateful|dream|reflect|proud)/i, 'journal'],
  ],
  exploring: [
    [/\b(photo|camera|picture|postcard)/i, 'camera'],
    [/\b(compass|north|direction)/i, 'compass'],
    [/\b(map)/i, 'map'],
    [/\b(library|book|bookshop|museum|history|word)/i, 'books'],
    [/\b(magnif|bug|detail|detective|clue|footprint|texture|tiny|mystery)/i, 'magnifier'],
    [/\b(view|lookout|tower|tallest|high|hilltop|landmark|castle|look|bench|window)/i, 'lookout'],
    [/\b(walk|route|hike|trail|path|wander|ride|bike|bus|street|town|city|coast|river|bridge|adventure)/i, 'hike'],
  ],
  organizing: [
    [/\b(sweep|vacuum|mop|dust|clean|wipe|floor)/i, 'sweep'],
    [/\b(fold|laundry|sock|linen|towel|wardrobe|closet|clothes)/i, 'fold'],
    [/\b(plan|calendar|list|week|month|year|tomorrow|notes|meal)/i, 'plan'],
    [/\b(shelf|book)/i, 'shelf'],
    [/\b(box|storage|donate|bin|toy|garage|keepsake|recycl)/i, 'boxes'],
    [/\b(sort|colou?r|pens?|cables?|charger|spice|photo)/i, 'sort'],
    [/\b(desk|table|surface|counter|bag|bed|workspace)/i, 'desk'],
  ],
}

const SCENES_BY_CATEGORY: Record<CategoryId, SceneId[]> = {
  nature: ['walk', 'leaves', 'flowers', 'breathe', 'clouds', 'water', 'birds', 'sunbathe'],
  drawing: ['easel', 'doodle', 'shapes', 'paint', 'comic', 'chalk'],
  music: ['hum', 'headphones', 'guitar', 'sing', 'drums', 'piano', 'shaker'],
  writing: ['notebook', 'journal', 'poem', 'letter', 'read', 'list', 'postcard'],
  exploring: ['hike', 'magnifier', 'lookout', 'map', 'camera', 'books', 'compass'],
  organizing: ['desk', 'boxes', 'sort', 'shelf', 'plan', 'fold', 'sweep'],
}

const sceneFor = (category: CategoryId, words: string, i: number): SceneId =>
  SCENE_RULES[category].find(([re]) => re.test(words))?.[1] ?? SCENES_BY_CATEGORY[category][i % SCENES_BY_CATEGORY[category].length]

export const ACTIVITIES: Activity[] = (Object.keys(ACTIVITY_TEXT) as CategoryId[]).flatMap((category) => {
  let range: TimeRange = '3-10'
  const out: Activity[] = []
  for (const raw of ACTIVITY_TEXT[category].split('\n')) {
    const line = raw.trim()
    if (!line) continue
    if (line.startsWith('## ')) {
      range = line.slice(3) as TimeRange
      continue
    }
    const [title, text] = line.split('|').map((x) => x.trim())
    out.push({ id: `${category}-${out.length}`, category, range, title, text, scene: sceneFor(category, `${title} ${text}`, out.length) })
  }
  return out
})

// The last card drawn, so the next draw doesn't repeat it.
let lastDrawn: string | undefined

/** Draws a random activity for a category and time range (never the same card twice in a row). */
export function drawActivity(category: CategoryId, range: TimeRange): Activity {
  const pool = ACTIVITIES.filter((a) => a.category === category && a.range === range)
  const fresh = pool.filter((a) => a.id !== lastDrawn)
  const list = fresh.length ? fresh : pool
  const next = list[Math.floor(Math.random() * list.length)]
  lastDrawn = next.id
  return next
}
