/** Everything in the Shop. Prices are in Seeds; Bloom items need a Sprout Bloom membership. */

export type ShopCategory = 'courses' | 'themes' | 'widgets' | 'cosmetics'

export const SHOP_CATEGORIES: { id: ShopCategory; chip: string; title: string; sub: string; noun: string }[] = [
  { id: 'courses', chip: 'Courses', title: 'Partner courses', sub: 'Redeem Seeds for class access.', noun: 'courses' },
  { id: 'themes', chip: 'Themes', title: 'Themes', sub: 'Give the app a whole new look.', noun: 'themes' },
  { id: 'widgets', chip: 'Widgets', title: 'Home Screen widgets', sub: 'Add a Sprout widget to your phone.', noun: 'widgets' },
  { id: 'cosmetics', chip: 'Cosmetics', title: 'Sprout cosmetics', sub: 'Dress Sprout up with fun accessories.', noun: 'cosmetics' },
]

/** Soft tile colours: [background, lighter shapes]. */
export const PALETTES = {
  blue: ['#CFE6FA', '#E7F2FD'],
  pink: ['#FAD7E6', '#FDEBF2'],
  lavender: ['#E3D9FA', '#F1ECFD'],
  mint: ['#D4F0DF', '#EAF8F0'],
  peach: ['#FCE0C8', '#FEF0E4'],
  yellow: ['#FBEFC0', '#FDF7DD'],
  teal: ['#CDEFF0', '#E6F8F8'],
  lime: ['#E3F3C4', '#F1F9E1'],
  coral: ['#FBD5CF', '#FDEAE6'],
  sky: ['#D7E3FB', '#EBF1FD'],
} as const
export type Palette = keyof typeof PALETTES

export type CourseGlyph =
  | 'pencil' | 'palette' | 'guitar' | 'piano' | 'camera' | 'notebook' | 'plant' | 'cupcake' | 'pan' | 'yarn'
  | 'crane' | 'vase' | 'telescope' | 'book' | 'mountain' | 'bird' | 'chess' | 'puzzle' | 'nib' | 'spool'
  | 'mic' | 'drum' | 'lotus' | 'teacup' | 'candle' | 'beads' | 'plane' | 'kite' | 'clapper' | 'magnifier'
  | 'hammer' | 'bread' | 'dice' | 'mat'

export type ThemeSymbol =
  | 'heart' | 'moon' | 'sun' | 'cloud' | 'flower' | 'snowflake' | 'leaf' | 'star' | 'rainbow' | 'pine'
  | 'cactus' | 'drop' | 'planet' | 'mushroom' | 'lemon' | 'fish' | 'aurora'

export type ThemeArtSpec = { sky: string; glow: string; hill1: string; hill2: string; symbol: ThemeSymbol; color: string; leaves?: boolean }

export type WidgetLayout = 'shortcut' | 'progress' | 'streak' | 'ring' | 'checklist' | 'calendar' | 'quote' | 'mood' | 'clock' | 'seeds' | 'buddy' | 'card'
export type WidgetArtSpec = { layout: WidgetLayout; tint: string; ink: string; palette: Palette; label?: string; icon?: 'cards' | 'wave' | 'leaf' | 'book' | 'drop' | 'stretch' }

export type Accessory =
  | 'sunhat' | 'party' | 'crown' | 'beanie' | 'wizard' | 'cowboy' | 'chef' | 'tophat' | 'cap' | 'gradcap'
  | 'beret' | 'pirate' | 'viking' | 'flowercrown' | 'halo' | 'bunny' | 'cat' | 'antlers' | 'headphones' | 'bow'
  | 'propeller' | 'bucket' | 'starglasses' | 'heartglasses' | 'specs' | 'shades' | 'monocle' | 'goggles' | '3d'
  | 'mask' | 'mustache' | 'bowtie' | 'scarf' | 'bandana' | 'sweatband' | 'helmet'

export type ShopArt =
  | { kind: 'course'; glyph: CourseGlyph; palette: Palette }
  | ({ kind: 'theme' } & ThemeArtSpec)
  | ({ kind: 'widget' } & WidgetArtSpec)
  | { kind: 'cosmetic'; acc: Accessory; palette: Palette; face: 'excited' | 'wink' | 'love' }

/** Education sites the partner courses open on. */
export type Partner = 'Skillshare' | 'Udemy' | 'Coursera' | 'edX'
const SEARCH: Record<Partner, string> = {
  Skillshare: 'https://www.skillshare.com/en/search?query=',
  Udemy: 'https://www.udemy.com/courses/search/?q=',
  Coursera: 'https://www.coursera.org/search?query=',
  edX: 'https://www.edx.org/search?q=',
}

// Where each course lives: [partner, what to search for there].
const COURSE_LINKS: Record<string, [Partner, string]> = {
  'Creative Drawing': ['Skillshare', 'drawing for beginners'],
  'Watercolor Studio': ['Skillshare', 'watercolor'],
  'Guitar Basics': ['Udemy', 'guitar for beginners'],
  'Piano for Beginners': ['Udemy', 'piano for beginners'],
  'Film Photography': ['Skillshare', 'film photography'],
  'Journaling Habits': ['Skillshare', 'journaling'],
  'Indoor Gardening': ['Udemy', 'indoor plants'],
  'Home Baking': ['Udemy', 'baking'],
  'Easy Cooking': ['Udemy', 'cooking basics'],
  'Knitting Club': ['Skillshare', 'knitting'],
  'Origami Folds': ['Skillshare', 'origami'],
  'Pottery Wheel': ['Skillshare', 'pottery'],
  'Stargazing Nights': ['Coursera', 'astronomy'],
  'Poetry Corner': ['Coursera', 'poetry'],
  'Trail Hiking': ['Udemy', 'hiking'],
  Birdwatching: ['Coursera', 'ornithology'],
  'Chess Strategy': ['Udemy', 'chess strategy'],
  'Puzzle Masters': ['Udemy', 'logic puzzles'],
  Calligraphy: ['Skillshare', 'calligraphy'],
  'Sewing Studio': ['Skillshare', 'sewing'],
  'Singing Warm-ups': ['Udemy', 'singing'],
  'Drum Circle': ['Udemy', 'drums for beginners'],
  'Mindful Breathing': ['edX', 'mindfulness'],
  'Tea Rituals': ['Udemy', 'tea'],
  'Candle Making': ['Skillshare', 'candle making'],
  'Bead Jewelry': ['Skillshare', 'jewelry making'],
  'Paper Planes': ['Skillshare', 'paper crafts'],
  'Kite Flying': ['Skillshare', 'kite making'],
  'Short Films': ['Skillshare', 'filmmaking'],
  'Bug Explorers': ['Coursera', 'entomology'],
  Woodworking: ['Udemy', 'woodworking'],
  'Bread & Sourdough': ['Skillshare', 'sourdough bread'],
  'Board Game Design': ['Coursera', 'game design'],
  'Yoga Flow': ['Udemy', 'yoga for beginners'],
}

export type ShopItem = {
  id: string
  category: ShopCategory
  title: string
  sub: string
  price: number
  bloom?: boolean
  art: ShopArt
  /** Courses: the education site the class opens on, and a link to it there. */
  course?: { partner: Partner; url: string }
}

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')

// [title, lessons, price, glyph, palette, bloom?]
const COURSES: [string, number, number, CourseGlyph, Palette, boolean?][] = [
  ['Creative Drawing', 5, 300, 'pencil', 'blue'],
  ['Watercolor Studio', 6, 360, 'palette', 'lavender', true],
  ['Guitar Basics', 8, 340, 'guitar', 'peach'],
  ['Piano for Beginners', 10, 380, 'piano', 'sky'],
  ['Film Photography', 6, 320, 'camera', 'teal'],
  ['Journaling Habits', 4, 220, 'notebook', 'coral'],
  ['Indoor Gardening', 5, 260, 'plant', 'lime', true],
  ['Home Baking', 7, 300, 'cupcake', 'pink'],
  ['Easy Cooking', 8, 320, 'pan', 'yellow'],
  ['Knitting Club', 6, 280, 'yarn', 'lavender'],
  ['Origami Folds', 5, 200, 'crane', 'blue', true],
  ['Pottery Wheel', 6, 420, 'vase', 'peach'],
  ['Stargazing Nights', 4, 260, 'telescope', 'sky'],
  ['Poetry Corner', 5, 220, 'book', 'lavender'],
  ['Trail Hiking', 6, 280, 'mountain', 'mint', true],
  ['Birdwatching', 5, 240, 'bird', 'lime'],
  ['Chess Strategy', 9, 300, 'chess', 'yellow'],
  ['Puzzle Masters', 6, 240, 'puzzle', 'coral'],
  ['Calligraphy', 7, 340, 'nib', 'yellow', true],
  ['Sewing Studio', 8, 360, 'spool', 'pink'],
  ['Singing Warm-ups', 5, 260, 'mic', 'sky'],
  ['Drum Circle', 6, 300, 'drum', 'peach'],
  ['Mindful Breathing', 4, 180, 'lotus', 'mint', true],
  ['Tea Rituals', 4, 200, 'teacup', 'lime'],
  ['Candle Making', 5, 280, 'candle', 'yellow'],
  ['Bead Jewelry', 5, 240, 'beads', 'lavender'],
  ['Paper Planes', 3, 120, 'plane', 'blue', true],
  ['Kite Flying', 3, 160, 'kite', 'sky'],
  ['Short Films', 8, 400, 'clapper', 'coral'],
  ['Bug Explorers', 4, 200, 'magnifier', 'lime'],
  ['Woodworking', 9, 480, 'hammer', 'peach', true],
  ['Bread & Sourdough', 6, 340, 'bread', 'yellow'],
  ['Board Game Design', 7, 360, 'dice', 'lavender'],
  ['Yoga Flow', 6, 260, 'mat', 'teal'],
]

// [title, price, bloom?, art]
const THEMES: [string, number, boolean, ThemeArtSpec][] = [
  ['Fancy Pink', 150, false, { sky: '#FBD3E2', glow: '#FDE6EF', hill1: '#F7B9CF', hill2: '#FCE3EC', symbol: 'heart', color: '#EC7FA5' }],
  ['Moonlit Garden', 320, true, { sky: '#3B3570', glow: '#4D4689', hill1: '#4D4689', hill2: '#2E2A5C', symbol: 'moon', color: '#FFE08A', leaves: true }],
  ['Sunny Meadow', 150, false, { sky: '#FFF1C2', glow: '#FFF8DE', hill1: '#CDEB8E', hill2: '#A9DB6A', symbol: 'sun', color: '#FFC93C' }],
  ['Ocean Breeze', 180, false, { sky: '#CDEBFB', glow: '#E6F5FD', hill1: '#8FCDF2', hill2: '#5EB3E6', symbol: 'fish', color: '#FF9A6B' }],
  ['Cherry Blossom', 200, false, { sky: '#FFE7EF', glow: '#FFF3F7', hill1: '#F9C6D8', hill2: '#F4A8C4', symbol: 'flower', color: '#F27DA6' }],
  ['Snow Day', 160, false, { sky: '#DCEBFA', glow: '#EEF5FD', hill1: '#FFFFFF', hill2: '#EAF3FC', symbol: 'snowflake', color: '#7FB2E5' }],
  ['Autumn Walk', 180, false, { sky: '#FCE3C8', glow: '#FEF1E3', hill1: '#F2B477', hill2: '#E28B4A', symbol: 'leaf', color: '#D9622B' }],
  ['Starry Night', 300, true, { sky: '#2A2F66', glow: '#3A4080', hill1: '#3B4290', hill2: '#232858', symbol: 'star', color: '#FFD45C' }],
  ['Rainbow Pop', 220, false, { sky: '#EAF6FF', glow: '#F6FBFF', hill1: '#CDEFB0', hill2: '#A9E08A', symbol: 'rainbow', color: '#F27D8E' }],
  ['Pine Forest', 180, false, { sky: '#DFF3E6', glow: '#EFF9F2', hill1: '#9FD8B0', hill2: '#6DBB8A', symbol: 'pine', color: '#2F8A5C' }],
  ['Desert Dusk', 200, false, { sky: '#FFD9B8', glow: '#FFE9D6', hill1: '#F2B07A', hill2: '#E0925A', symbol: 'cactus', color: '#5FA85A' }],
  ['Rainy Window', 160, false, { sky: '#D6E4F5', glow: '#E8F0FA', hill1: '#B6CBE6', hill2: '#93B1D9', symbol: 'drop', color: '#5B8FD9' }],
  ['Space Trip', 340, true, { sky: '#20234F', glow: '#2F3366', hill1: '#34386E', hill2: '#191C40', symbol: 'planet', color: '#F5B342' }],
  ['Mushroom Grove', 200, false, { sky: '#F4ECDD', glow: '#FAF5EC', hill1: '#CFE3A8', hill2: '#A9CF7A', symbol: 'mushroom', color: '#E9455A' }],
  ['Lemonade', 140, false, { sky: '#FFF7C8', glow: '#FFFBE3', hill1: '#FFE88A', hill2: '#FFD95C', symbol: 'lemon', color: '#F5C800' }],
  ['Cloud Nine', 160, false, { sky: '#CFE3FF', glow: '#E4EFFF', hill1: '#FFFFFF', hill2: '#E6F0FF', symbol: 'cloud', color: '#FFFFFF' }],
  ['Lavender Field', 220, true, { sky: '#ECE4FD', glow: '#F6F2FE', hill1: '#C9B6F3', hill2: '#A98BEB', symbol: 'flower', color: '#8A60DE', leaves: true }],
  ['Mint Fresh', 150, false, { sky: '#DDF7EC', glow: '#EEFBF5', hill1: '#A8E8CB', hill2: '#7FD8B2', symbol: 'leaf', color: '#3FAF7F' }],
  ['Peachy Sun', 160, false, { sky: '#FFE3D3', glow: '#FFF0E7', hill1: '#FFC4A8', hill2: '#FFA987', symbol: 'sun', color: '#FF8A5C' }],
  ['Midnight Ocean', 300, true, { sky: '#1E3A5F', glow: '#2A4C75', hill1: '#24507F', hill2: '#173055', symbol: 'moon', color: '#F2F5FF' }],
  ['Sunset Glow', 240, false, { sky: '#FFC9A8', glow: '#FFE0A8', hill1: '#E98A9A', hill2: '#C8667F', symbol: 'sun', color: '#FFD45C' }],
  ['Berry Bliss', 200, false, { sky: '#F3D9F5', glow: '#F9ECFA', hill1: '#D9A8E3', hill2: '#B97FCC', symbol: 'heart', color: '#8E3FA8' }],
  ['Golden Hour', 260, false, { sky: '#FFE8B8', glow: '#FFF3D8', hill1: '#F5C46A', hill2: '#E8A23E', symbol: 'star', color: '#FFFFFF' }],
  ['Northern Lights', 360, true, { sky: '#1F3B4D', glow: '#2B4C60', hill1: '#2B5566', hill2: '#173040', symbol: 'aurora', color: '#7CE0B0' }],
  ['Matcha Latte', 180, false, { sky: '#EEF3DC', glow: '#F6F9EC', hill1: '#C9DB9A', hill2: '#A8C273', symbol: 'leaf', color: '#5E8A2E' }],
  ['Coral Reef', 220, false, { sky: '#CFF1F2', glow: '#E5F8F8', hill1: '#FF9E8A', hill2: '#FF7F6E', symbol: 'fish', color: '#FFB547' }],
  ['Cozy Cocoa', 180, false, { sky: '#EBDDCF', glow: '#F5EDE5', hill1: '#C9A88A', hill2: '#A8805E', symbol: 'cloud', color: '#FFF8F0' }],
  ['Bubblegum', 160, false, { sky: '#FFE0F0', glow: '#FFF0F7', hill1: '#BDE7FF', hill2: '#9AD5FB', symbol: 'star', color: '#FF8AC4' }],
  ['Spring Rain', 170, false, { sky: '#E3F1E8', glow: '#F0F8F3', hill1: '#B8E0C3', hill2: '#8FCFA0', symbol: 'drop', color: '#6FA8DC' }],
  ['Frosty Mint', 180, false, { sky: '#E0F7F7', glow: '#F0FBFB', hill1: '#FFFFFF', hill2: '#CFEDED', symbol: 'snowflake', color: '#5FC4C4' }],
  ['Night Garden', 320, true, { sky: '#2E2A4A', glow: '#3B365E', hill1: '#3E3866', hill2: '#26223F', symbol: 'flower', color: '#F7A7C4', leaves: true }],
  ['Sunflower Fields', 200, false, { sky: '#DFF0FF', glow: '#EEF7FF', hill1: '#B7E08A', hill2: '#93CF62', symbol: 'flower', color: '#FFC93C' }],
  ['Lilac Moon', 240, false, { sky: '#D9CCF7', glow: '#E9E1FB', hill1: '#B9A2EE', hill2: '#9B7BE8', symbol: 'moon', color: '#FFFFFF' }],
]

// [title, sub, price, bloom?, art]
const WIDGETS: [string, string, number, boolean, WidgetArtSpec][] = [
  ['Daily Break', 'Draw shortcut', 120, false, { layout: 'shortcut', tint: '#FFFFFF', ink: '#6B45D1', palette: 'blue', label: 'Draw', icon: 'cards' }],
  ['Bloom Garden', 'Weekly progress', 240, true, { layout: 'progress', tint: '#8A60DE', ink: '#FFFFFF', palette: 'lavender', icon: 'leaf' }],
  ['Streak Flame', 'Streak counter', 140, false, { layout: 'streak', tint: '#FFFFFF', ink: '#E8762E', palette: 'peach' }],
  ['Focus Ring', 'Offline time ring', 160, false, { layout: 'ring', tint: '#FFFFFF', ink: '#6B45D1', palette: 'lavender' }],
  ['Quest List', 'Today’s quests', 150, false, { layout: 'checklist', tint: '#FFFFFF', ink: '#58A12B', palette: 'lime' }],
  ['Break Calendar', 'Monthly breaks', 180, false, { layout: 'calendar', tint: '#FFFFFF', ink: '#3F86DB', palette: 'sky' }],
  ['Kind Words', 'Daily quote', 110, false, { layout: 'quote', tint: '#FFFFFF', ink: '#D24E83', palette: 'pink' }],
  ['Mood Check', 'How you feel today', 130, false, { layout: 'mood', tint: '#FFFFFF', ink: '#E3A21A', palette: 'yellow' }],
  ['Breathe Button', 'Breathing shortcut', 120, false, { layout: 'shortcut', tint: '#FFFFFF', ink: '#2E9C8F', palette: 'teal', label: 'Breathe', icon: 'wave' }],
  ['Walk Reminder', 'Walk shortcut', 120, false, { layout: 'shortcut', tint: '#FFFFFF', ink: '#58A12B', palette: 'mint', label: 'Walk', icon: 'leaf' }],
  ['Seed Bank', 'Seeds balance', 100, false, { layout: 'seeds', tint: '#FFFFFF', ink: '#B9750E', palette: 'yellow' }],
  ['Break Timer', 'Countdown timer', 160, false, { layout: 'clock', tint: '#FFFFFF', ink: '#3F86DB', palette: 'blue' }],
  ['Sunny Streak', 'Streak counter', 140, false, { layout: 'streak', tint: '#FFD45C', ink: '#8A4B0E', palette: 'yellow' }],
  ['Mint Ring', 'Offline time ring', 160, false, { layout: 'ring', tint: '#FFFFFF', ink: '#2E9C6B', palette: 'mint' }],
  ['Garden Grid', 'Monthly breaks', 180, true, { layout: 'calendar', tint: '#58A12B', ink: '#FFFFFF', palette: 'lime' }],
  ['Night Owl Quotes', 'Bedtime quote', 200, true, { layout: 'quote', tint: '#2E2A4A', ink: '#FFD45C', palette: 'lavender' }],
  ['Mini Draw', 'Draw shortcut', 90, false, { layout: 'shortcut', tint: '#C3EA3B', ink: '#2C3A07', palette: 'lime', label: 'Draw', icon: 'cards' }],
  ['Plant Pal', 'Weekly progress', 200, false, { layout: 'progress', tint: '#58A12B', ink: '#FFFFFF', palette: 'mint', icon: 'leaf' }],
  ['Weekly Wins', 'Done this week', 150, false, { layout: 'checklist', tint: '#FFFFFF', ink: '#D24E83', palette: 'pink' }],
  ['Calm Clock', 'Countdown timer', 220, true, { layout: 'clock', tint: '#8A60DE', ink: '#FFFFFF', palette: 'lavender' }],
  ['Happy Faces', 'How you feel today', 130, false, { layout: 'mood', tint: '#FFFFFF', ink: '#D24E83', palette: 'coral' }],
  ['Seed Jar', 'Seeds balance', 110, false, { layout: 'seeds', tint: '#FFF4D1', ink: '#8A5A12', palette: 'peach' }],
  ['Goal Ring', 'Monthly goal', 220, true, { layout: 'ring', tint: '#FFFFFF', ink: '#E8762E', palette: 'peach' }],
  ['Sky Calendar', 'Monthly breaks', 170, false, { layout: 'calendar', tint: '#FFFFFF', ink: '#5868D2', palette: 'sky' }],
  ['Fire Week', 'Streak counter', 150, false, { layout: 'streak', tint: '#E9574B', ink: '#FFFFFF', palette: 'coral' }],
  ['Stretch Break', 'Stretch shortcut', 120, false, { layout: 'shortcut', tint: '#FFFFFF', ink: '#E8762E', palette: 'peach', label: 'Stretch', icon: 'stretch' }],
  ['Book Nook', 'Reading shortcut', 120, false, { layout: 'shortcut', tint: '#FFFFFF', ink: '#5868D2', palette: 'lavender', label: 'Read', icon: 'book' }],
  ['Water Sips', 'Hydration progress', 140, false, { layout: 'progress', tint: '#3F86DB', ink: '#FFFFFF', palette: 'blue', icon: 'drop' }],
  ['Tiny Quotes', 'Daily quote', 110, false, { layout: 'quote', tint: '#FFFFFF', ink: '#6B45D1', palette: 'lavender' }],
  ['Moon Timer', 'Bedtime countdown', 220, true, { layout: 'clock', tint: '#2E2A4A', ink: '#FFE08A', palette: 'sky' }],
  ['Sprout Buddy', 'Sprout on your screen', 260, true, { layout: 'buddy', tint: '#FFFFFF', ink: '#6B45D1', palette: 'lime' }],
  ['Daily Card', 'Today’s card', 160, false, { layout: 'card', tint: '#FFFFFF', ink: '#6B45D1', palette: 'pink' }],
  ['Mood Garden', 'How you feel today', 180, true, { layout: 'mood', tint: '#58A12B', ink: '#FFFFFF', palette: 'mint' }],
]

// [title, price, bloom?, accessory, palette, face]
const COSMETICS: [string, number, boolean, Accessory, Palette, 'excited' | 'wink' | 'love'][] = [
  ['Sunny Hat', 90, false, 'sunhat', 'yellow', 'wink'],
  ['Star Glasses', 120, false, 'starglasses', 'lavender', 'excited'],
  ['Party Hat', 80, false, 'party', 'pink', 'excited'],
  ['Royal Crown', 240, true, 'crown', 'yellow', 'wink'],
  ['Cozy Beanie', 100, false, 'beanie', 'sky', 'love'],
  ['Wizard Hat', 180, true, 'wizard', 'lavender', 'excited'],
  ['Cowboy Hat', 140, false, 'cowboy', 'peach', 'wink'],
  ['Chef Hat', 110, false, 'chef', 'coral', 'excited'],
  ['Top Hat', 160, false, 'tophat', 'sky', 'wink'],
  ['Sporty Cap', 90, false, 'cap', 'mint', 'excited'],
  ['Graduation Cap', 150, false, 'gradcap', 'lavender', 'love'],
  ['French Beret', 120, false, 'beret', 'pink', 'wink'],
  ['Pirate Hat', 170, true, 'pirate', 'teal', 'wink'],
  ['Viking Helmet', 200, false, 'viking', 'sky', 'excited'],
  ['Flower Crown', 140, false, 'flowercrown', 'lime', 'love'],
  ['Golden Halo', 220, true, 'halo', 'yellow', 'love'],
  ['Bunny Ears', 120, false, 'bunny', 'pink', 'excited'],
  ['Kitty Ears', 120, false, 'cat', 'lavender', 'wink'],
  ['Forest Antlers', 160, false, 'antlers', 'mint', 'excited'],
  ['Big Headphones', 180, true, 'headphones', 'coral', 'love'],
  ['Cute Bow', 70, false, 'bow', 'pink', 'love'],
  ['Propeller Cap', 130, false, 'propeller', 'sky', 'excited'],
  ['Bucket Hat', 100, false, 'bucket', 'peach', 'wink'],
  ['Heart Glasses', 120, false, 'heartglasses', 'coral', 'excited'],
  ['Round Specs', 90, false, 'specs', 'yellow', 'excited'],
  ['Cool Shades', 110, false, 'shades', 'teal', 'excited'],
  ['Fancy Monocle', 150, true, 'monocle', 'lavender', 'wink'],
  ['Swim Goggles', 90, false, 'goggles', 'blue', 'excited'],
  ['3D Glasses', 80, false, '3d', 'sky', 'excited'],
  ['Masquerade Mask', 190, true, 'mask', 'lavender', 'excited'],
  ['Dapper Mustache', 60, false, 'mustache', 'peach', 'excited'],
  ['Bow Tie', 70, false, 'bowtie', 'lime', 'wink'],
  ['Striped Scarf', 100, false, 'scarf', 'sky', 'love'],
  ['Explorer Bandana', 90, false, 'bandana', 'yellow', 'excited'],
  ['Sweatband', 60, false, 'sweatband', 'mint', 'excited'],
  ['Space Helmet', 260, true, 'helmet', 'sky', 'excited'],
]

export const SHOP_ITEMS: ShopItem[] = [
  ...COURSES.map(([title, lessons, price, glyph, palette, bloom]) => ({
    id: `course-${slug(title)}`, category: 'courses' as const, title, sub: `${lessons} lessons`, price, bloom: !!bloom,
    art: { kind: 'course' as const, glyph, palette },
    course: { partner: COURSE_LINKS[title][0], url: SEARCH[COURSE_LINKS[title][0]] + encodeURIComponent(COURSE_LINKS[title][1]) },
  })),
  ...THEMES.map(([title, price, bloom, art]) => ({
    id: `theme-${slug(title)}`, category: 'themes' as const, title, sub: 'App theme', price, bloom, art: { kind: 'theme' as const, ...art },
  })),
  ...WIDGETS.map(([title, sub, price, bloom, art]) => ({
    id: `widget-${slug(title)}`, category: 'widgets' as const, title, sub, price, bloom, art: { kind: 'widget' as const, ...art },
  })),
  ...COSMETICS.map(([title, price, bloom, acc, palette, face]) => ({
    id: `cosmetic-${slug(title)}`, category: 'cosmetics' as const, title, sub: 'Character accessory', price, bloom,
    art: { kind: 'cosmetic' as const, acc, palette, face },
  })),
]

export const itemsIn = (c: ShopCategory) => SHOP_ITEMS.filter((i) => i.category === c)
