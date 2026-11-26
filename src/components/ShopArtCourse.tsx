import type { ReactNode } from 'react'
import type { CourseGlyph } from './shopData'

/** Course objects, drawn around the middle of a 160×80 tile. */
const INK = '#2F2B45'

const note = (x: number, y: number, c: string) => (
  <g fill={c}>
    <ellipse cx={x} cy={y + 10} rx="4" ry="3" />
    <rect x={x + 2.6} y={y - 2} width="2" height="13" />
    <path d={`M${x + 2.6} ${y - 2} q6 2 7 7 q-2-3-7-3z`} />
  </g>
)

export const COURSE_GLYPHS: Record<CourseGlyph, ReactNode> = {
  pencil: (
    <g>
      <rect x="50" y="18" width="44" height="48" rx="6" fill="#fff" stroke="#B8D3EE" strokeWidth="2" />
      <path d="M58 34q6-8 12 0t12 0M58 46q6-8 12 0t8 0" stroke="#7FB2E5" strokeWidth="3" strokeLinecap="round" fill="none" />
      <g transform="rotate(35 104 42)">
        <rect x="98" y="12" width="12" height="44" rx="3" fill="#F7B84B" />
        <rect x="98" y="8" width="12" height="7" rx="2.5" fill="#F28CA8" />
        <rect x="98" y="15" width="12" height="3" fill="#C9C2D6" />
        <path d="M98 56h12l-6 12z" fill="#F6D7A8" />
        <path d="M102.4 64.6h3.2L104 68z" fill={INK} />
      </g>
    </g>
  ),
  palette: (
    <g>
      <path d="M46 44C46 28 66 18 86 20s28 16 24 26c-3 8-12 4-16 10s-12 8-24 6S46 54 46 44z" fill="#fff" stroke="#D9CFEE" strokeWidth="2" />
      <circle cx="60" cy="38" r="5.5" fill="#6FB8F0" />
      <circle cx="73" cy="30" r="5.5" fill="#F5C451" />
      <circle cx="88" cy="30" r="5.5" fill="#F27D8E" />
      <circle cx="98" cy="40" r="5.5" fill="#7CCB6B" />
      <circle cx="64" cy="51" r="5.5" fill="#9B7BE8" />
      <circle cx="84" cy="50" r="4" fill="#E3D9FA" />
      <g transform="rotate(32 116 40)">
        <rect x="112" y="10" width="7" height="40" rx="3" fill="#8A5BD6" />
        <rect x="112" y="48" width="7" height="6" fill="#C9C2D6" />
        <path d="M112 54h7l-3.5 13z" fill="#5E3DB8" />
      </g>
    </g>
  ),
  guitar: (
    <g transform="rotate(-35 80 42)">
      <rect x="77" y="2" width="6" height="34" fill="#8A5226" />
      <rect x="74.5" y="-4" width="11" height="9" rx="2" fill="#6B3A1A" />
      <circle cx="80" cy="36" r="11" fill="#E8964A" />
      <circle cx="80" cy="55" r="15" fill="#E8964A" />
      <circle cx="80" cy="46" r="4.5" fill="#6B3A1A" />
      <rect x="73" y="57" width="14" height="3.5" rx="1.5" fill="#6B3A1A" />
      <path d="M78.5 4V58M81.5 4V58" stroke="#FFF4E0" strokeWidth=".8" />
    </g>
  ),
  piano: (
    <g>
      <rect x="44" y="26" width="72" height="34" rx="5" fill="#fff" stroke={INK} strokeWidth="2.5" />
      {[1, 2, 3, 4, 5, 6, 7].map((k) => <path key={k} d={`M${44 + 9 * k} 27V59`} stroke="#CFC8DE" strokeWidth="1.5" />)}
      {[1, 2, 4, 5, 6].map((k) => <rect key={k} x={44 + 9 * k - 3} y="27" width="6" height="18" rx="1.5" fill={INK} />)}
      {note(120, 12, '#6B45D1')}
      {note(30, 18, '#9B7BE8')}
    </g>
  ),
  camera: (
    <g>
      <rect x="62" y="20" width="18" height="10" rx="3" fill="#4A5674" />
      <rect x="48" y="26" width="64" height="38" rx="8" fill="#5E6B8C" />
      <rect x="48" y="34" width="64" height="6" fill="#4A5674" />
      <circle cx="80" cy="46" r="14" fill="#DDE6F5" stroke="#2F3A55" strokeWidth="4" />
      <circle cx="80" cy="46" r="6" fill="#2F3A55" />
      <circle cx="77" cy="43" r="2" fill="#fff" />
      <rect x="98" y="29" width="9" height="5" rx="2" fill="#FFD45C" />
    </g>
  ),
  notebook: (
    <g>
      <rect x="56" y="16" width="46" height="54" rx="5" fill="#F28C5E" />
      <rect x="60" y="16" width="42" height="54" rx="4" fill="#F7A57C" />
      <rect x="68" y="28" width="26" height="11" rx="3" fill="#fff" />
      <path d="M71 33.5h20" stroke="#F28C5E" strokeWidth="2" strokeLinecap="round" />
      {[22, 31, 40, 49, 58].map((y) => <circle key={y} cx="57" cy={y + 2} r="3.4" fill="none" stroke="#6B5A7A" strokeWidth="2" />)}
      <g transform="rotate(28 112 40)">
        <rect x="108" y="16" width="7" height="40" rx="3" fill="#6B45D1" />
        <path d="M108 56h7l-3.5 9z" fill={INK} />
      </g>
    </g>
  ),
  plant: (
    <g>
      <path d="M80 48C66 46 58 32 62 20c13 3 20 14 18 28z" fill="#6DBB4A" />
      <path d="M80 48c12-4 20-16 16-30-11 3-18 15-16 30z" fill="#8FD85A" />
      <path d="M80 50V30" stroke="#4E9A2E" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M63 52h34l-4 20H67z" fill="#E58A5A" />
      <rect x="60" y="47" width="40" height="8" rx="3" fill="#F0A274" />
    </g>
  ),
  cupcake: (
    <g>
      <path d="M62 46h36l-5 24H67z" fill="#F7B7C9" />
      <path d="M70 46l2 24M80 46v24M90 46l-2 24" stroke="#EE93AD" strokeWidth="2" />
      <path d="M58 48c-4-8 4-16 10-14 0-10 24-10 24 0 7-2 14 6 10 14z" fill="#fff" stroke="#F0D6E0" strokeWidth="2" />
      <circle cx="80" cy="22" r="5.5" fill="#E9455A" />
      <path d="M80 17q2-5 6-6" stroke="#4E9A2E" strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M68 40l3-1M86 36l3 1M78 42l2 2M93 42l2-2" stroke="#9B7BE8" strokeWidth="2.2" strokeLinecap="round" />
    </g>
  ),
  pan: (
    <g>
      <rect x="90" y="40" width="34" height="8" rx="4" fill="#3A3D55" transform="rotate(-8 90 44)" />
      <circle cx="72" cy="46" r="21" fill="#4A4E69" />
      <circle cx="72" cy="46" r="16" fill="#6B6F8F" />
      <path d="M60 44c-2-8 8-12 14-8 6-4 14 2 10 10 2 8-8 10-12 6-6 4-14-2-12-8z" fill="#fff" />
      <circle cx="72" cy="46" r="6" fill="#FFC93C" />
      <path d="M58 22q3-6 0-10M70 18q3-6 0-10" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" fill="none" opacity=".8" />
    </g>
  ),
  yarn: (
    <g>
      <path d="M58 18l44 46M104 18L62 62" stroke="#C9A06A" strokeWidth="3.5" strokeLinecap="round" />
      <circle cx="58" cy="18" r="4" fill="#9A6338" />
      <circle cx="104" cy="18" r="4" fill="#9A6338" />
      <circle cx="80" cy="44" r="21" fill="#F27D8E" />
      <path d="M62 36c10 4 26 4 36-4M60 46c12 6 30 6 40-4M66 58c10 2 22 0 30-8M72 25c-6 10-6 30 4 38" stroke="#D45A6E" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <path d="M99 52c8 6 14 14 24 12" stroke="#F27D8E" strokeWidth="3" fill="none" strokeLinecap="round" />
    </g>
  ),
  crane: (
    <g>
      <path d="M54 54l26-12 26 12-26 6z" fill="#8FC6F2" />
      <path d="M80 42L68 14l22 30z" fill="#6FB0EA" />
      <path d="M80 42l22-24-10 28z" fill="#A9D3F6" />
      <path d="M106 54l14-20-4-1-12 19z" fill="#6FB0EA" />
      <path d="M120 34l6 1-6 3z" fill="#4A8FD6" />
      <path d="M54 54L40 40l18 12z" fill="#6FB0EA" />
    </g>
  ),
  vase: (
    <g>
      <path d="M70 26h20C100 34 108 46 102 58c-4 9-40 9-44 0-6-12 2-24 12-32z" fill="#D9895A" />
      <rect x="66" y="20" width="28" height="7" rx="3" fill="#C47447" />
      <path d="M62 46c6-4 12 4 18 0s12 4 18 0" stroke="#FFE08A" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M72 34q-4 6-4 12" stroke="#fff" strokeOpacity=".45" strokeWidth="3" strokeLinecap="round" fill="none" />
      <ellipse cx="80" cy="68" rx="30" ry="4" fill="#B98A6A" opacity=".35" />
    </g>
  ),
  telescope: (
    <g>
      <path d="M78 48L66 72M78 48l12 24M78 48v24" stroke="#4A5674" strokeWidth="3" strokeLinecap="round" />
      <g transform="rotate(-25 80 40)">
        <rect x="54" y="33" width="48" height="14" rx="4" fill="#5E6B8C" />
        <rect x="98" y="29" width="11" height="22" rx="3" fill="#4A5674" />
        <rect x="47" y="36" width="9" height="8" rx="2" fill="#4A5674" />
        <rect x="66" y="33" width="6" height="14" fill="#FFD45C" />
      </g>
      <path d="M122 12q0 6 6 6-6 0-6 6 0-6-6-6 6 0 6-6z" fill="#FFC93C" />
      <path d="M134 32q0 3 3 3-3 0-3 3 0-3-3-3 3 0 3-3z" fill="#FFC93C" />
    </g>
  ),
  book: (
    <g>
      <path d="M80 30c-10-7-24-8-36-3v38c12-5 26-4 36 3 10-7 24-8 36-3V27c-12-5-26-4-36 3z" fill="#7B5BD6" />
      <path d="M80 28c-10-6-22-6-32-2v34c10-4 22-4 32 2z" fill="#fff" />
      <path d="M80 28c10-6 22-6 32-2v34c-10-4-22-4-32 2z" fill="#F6F1FF" />
      <path d="M55 36h18M55 43h18M55 50h12M87 36h18M87 43h18M87 50h14" stroke="#C9B6F3" strokeWidth="2" strokeLinecap="round" />
    </g>
  ),
  mountain: (
    <g>
      <path d="M78 68l22-32 24 32z" fill="#5F8CC9" />
      <path d="M40 68l32-44 32 44z" fill="#7FA7D9" />
      <path d="M72 24l-8 11 6-2 4 4 4-5z" fill="#fff" />
      <path d="M72 24V10" stroke="#4A3F5C" strokeWidth="2" strokeLinecap="round" />
      <path d="M72 10l12 3-12 4z" fill="#F27D8E" />
    </g>
  ),
  bird: (
    <g>
      <path d="M44 64h76" stroke="#8A5A2B" strokeWidth="4" strokeLinecap="round" />
      <path d="M62 46L46 38l4 12z" fill="#D9922A" />
      <ellipse cx="78" cy="46" rx="19" ry="15" fill="#F5B342" />
      <ellipse cx="83" cy="51" rx="11" ry="8" fill="#FCE3A6" />
      <circle cx="94" cy="34" r="10" fill="#F5B342" />
      <circle cx="97" cy="32" r="2" fill={INK} />
      <path d="M103 34l9 3-9 3z" fill="#E8762E" />
      <path d="M64 44c6-6 16-4 18 4-8 4-14 2-18-4z" fill="#D9922A" />
      <path d="M76 60v4M84 60v4" stroke="#8A5A2B" strokeWidth="2" />
    </g>
  ),
  chess: (
    <g>
      <circle cx="66" cy="26" r="8" fill={INK} />
      <path d="M60 34h12l4 22H56z" fill={INK} />
      <rect x="52" y="54" width="28" height="9" rx="3" fill={INK} />
      <path d="M90 22c10-6 20 2 18 12l-4 8 4 12H88l4-14-6-2 2-6z" fill="#fff" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      <rect x="84" y="54" width="28" height="9" rx="3" fill="#fff" stroke={INK} strokeWidth="2.5" />
      <circle cx="99" cy="28" r="1.8" fill={INK} />
    </g>
  ),
  puzzle: (
    <g>
      <path d="M52 30h10a6 6 0 1 1 12 0h10v10a6 6 0 1 1 0 12v10H52z" fill="#9B7BE8" />
      <path d="M84 40a6 6 0 1 1 0 12v10h10a6 6 0 1 0 12 0h10V30h-10a6 6 0 1 0-12 0H84z" fill="#F5B342" />
      <path d="M56 34l4 4" stroke="#fff" strokeOpacity=".5" strokeWidth="3" strokeLinecap="round" />
    </g>
  ),
  nib: (
    <g>
      <path d="M38 62c10-22 20 6 30-12s14 8 24-2" stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M104 70L92 44c0-10 6-18 12-26 6 8 12 16 12 26z" fill="#F2C14E" stroke="#C98A1E" strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M104 70V46" stroke="#C98A1E" strokeWidth="2" />
      <circle cx="104" cy="44" r="3" fill="#fff" />
    </g>
  ),
  spool: (
    <g>
      <path d="M86 48c10-2 16 6 18 14" stroke="#F27D8E" strokeWidth="2" fill="none" />
      <rect x="64" y="26" width="26" height="36" fill="#F27D8E" />
      <path d="M64 32h26M64 38h26M64 44h26M64 50h26M64 56h26" stroke="#D45A6E" strokeWidth="1.6" />
      <rect x="60" y="20" width="34" height="7" rx="3" fill="#C9A06A" />
      <rect x="60" y="61" width="34" height="7" rx="3" fill="#C9A06A" />
      <path d="M106 18l12 48" stroke="#9AA3B5" strokeWidth="2.6" strokeLinecap="round" />
      <ellipse cx="107" cy="22" rx="1.4" ry="3" fill="none" stroke="#9AA3B5" strokeWidth="1.4" transform="rotate(-14 107 22)" />
    </g>
  ),
  mic: (
    <g>
      <rect x="70" y="14" width="20" height="30" rx="10" fill="#9AA3B5" />
      <path d="M72 22h16M71 29h18M72 36h16" stroke="#6B7488" strokeWidth="1.6" />
      <rect x="70" y="38" width="20" height="5" fill="#6B7488" />
      <rect x="75" y="43" width="10" height="24" rx="4" fill="#3A3D55" />
      {note(102, 18, '#F27D8E')}
      {note(48, 26, '#9B7BE8')}
    </g>
  ),
  drum: (
    <g>
      <path d="M62 14l24 22M100 12L76 36" stroke="#C9A06A" strokeWidth="4" strokeLinecap="round" />
      <circle cx="62" cy="14" r="4" fill="#9A6338" />
      <circle cx="100" cy="12" r="4" fill="#9A6338" />
      <path d="M56 40v22c0 4 10 8 24 8s24-4 24-8V40z" fill="#E9455A" />
      <path d="M56 46l12 18 12-18 12 18 12-18" stroke="#FFD45C" strokeWidth="2.4" fill="none" strokeLinejoin="round" />
      <ellipse cx="80" cy="40" rx="24" ry="7" fill="#FFF4E0" stroke="#C9C2D6" strokeWidth="2" />
    </g>
  ),
  lotus: (
    <g>
      <ellipse cx="80" cy="64" rx="36" ry="5" fill="#9FD4F5" />
      <path d="M80 60c-14 0-30-6-34-18 12-2 26 4 34 18z" fill="#FBC6DA" />
      <path d="M80 60c14 0 30-6 34-18-12-2-26 4-34 18z" fill="#FBC6DA" />
      <path d="M80 60c-10-4-20-16-18-30 10 4 18 16 18 30z" fill="#F28CB0" />
      <path d="M80 60c10-4 20-16 18-30-10 4-18 16-18 30z" fill="#F28CB0" />
      <path d="M80 18c10 12 10 30 0 42-10-12-10-30 0-42z" fill="#F7A7C4" />
    </g>
  ),
  teacup: (
    <g>
      <path d="M70 22q4-6 0-12M80 24q4-6 0-12M90 22q4-6 0-12" stroke="#fff" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <ellipse cx="78" cy="66" rx="32" ry="5" fill="#B8D98A" />
      <path d="M98 40c8 0 10 10 0 12" stroke="#8FC6A8" strokeWidth="4" fill="none" />
      <path d="M56 34h44v10c0 12-10 20-22 20s-22-8-22-20z" fill="#fff" stroke="#8FC6A8" strokeWidth="2.5" />
      <ellipse cx="78" cy="34" rx="22" ry="4" fill="#B8D98A" />
      <path d="M70 50q8 4 16 0" stroke="#8FC6A8" strokeWidth="2" fill="none" strokeLinecap="round" />
    </g>
  ),
  candle: (
    <g>
      <circle cx="80" cy="24" r="14" fill="#FFE9A8" opacity=".6" />
      <path d="M80 12c6 8 6 14 0 18-6-4-6-10 0-18z" fill="#FFB42E" />
      <path d="M80 20c3 4 3 7 0 9-3-2-3-5 0-9z" fill="#FFE07A" />
      <path d="M80 30v5" stroke={INK} strokeWidth="2" />
      <rect x="68" y="35" width="24" height="33" rx="3" fill="#F7E3C0" stroke="#E2C08A" strokeWidth="2" />
      <path d="M70 37v8a2 2 0 0 0 4 0v-4a2 2 0 0 1 4 0v8a2 2 0 0 0 4 0v-10" stroke="#FFF4DC" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <ellipse cx="80" cy="69" rx="20" ry="3" fill="#C9A06A" opacity=".5" />
    </g>
  ),
  beads: (
    <g>
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2
        const colors = ['#F27D8E', '#FFC93C', '#7CCB6B', '#6FB8F0', '#9B7BE8', '#FF9A6B']
        return <circle key={i} cx={80 + Math.cos(a) * 22} cy={42 + Math.sin(a) * 22} r="6" fill={colors[i % colors.length]} stroke="#fff" strokeWidth="1.5" />
      })}
      <circle cx="80" cy="42" r="3" fill="none" />
    </g>
  ),
  plane: (
    <g>
      <path d="M18 64q16-14 30-10" stroke="#fff" strokeWidth="2.4" strokeDasharray="4 5" fill="none" strokeLinecap="round" />
      <path d="M46 46l72-24-48 30z" fill="#fff" stroke="#9AB8D8" strokeWidth="2" strokeLinejoin="round" />
      <path d="M70 52l48-30-32 42z" fill="#DCE9F7" stroke="#9AB8D8" strokeWidth="2" strokeLinejoin="round" />
      <path d="M70 52l6 10 10 2" stroke="#9AB8D8" strokeWidth="2" fill="none" strokeLinejoin="round" />
    </g>
  ),
  kite: (
    <g>
      <path d="M80 62c4 6-4 8 0 12s10 2 14 4" stroke="#6B5A7A" strokeWidth="1.6" fill="none" />
      <path d="M84 70l-5-3 1 6zM90 76l-4-4-1 6z" fill="#FFC93C" />
      <path d="M80 12l22 24-22 26-22-26z" fill="#F27D8E" />
      <path d="M80 12l22 24H80zM80 36v26L58 36z" fill="#F5B342" />
      <path d="M80 12v50M58 36h44" stroke="#fff" strokeWidth="1.6" />
    </g>
  ),
  clapper: (
    <g>
      <rect x="52" y="36" width="56" height="32" rx="4" fill="#3A3D55" />
      <path d="M58 46h44M58 54h30" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" opacity=".7" />
      <g transform="rotate(-14 52 34)">
        <rect x="52" y="24" width="56" height="11" rx="2" fill="#3A3D55" />
        <path d="M60 24l-6 11M72 24l-6 11M84 24l-6 11M96 24l-6 11M108 24l-6 11" stroke="#fff" strokeWidth="4" />
      </g>
    </g>
  ),
  magnifier: (
    <g>
      <path d="M86 50l20 20" stroke="#8A5A2B" strokeWidth="8" strokeLinecap="round" />
      <circle cx="74" cy="38" r="18" fill="#DDEFFB" stroke="#5E6B8C" strokeWidth="5" />
      <circle cx="74" cy="40" r="8" fill="#E9455A" />
      <path d="M74 32v16" stroke={INK} strokeWidth="1.6" />
      <circle cx="74" cy="32" r="3.5" fill={INK} />
      <circle cx="70" cy="40" r="1.6" fill={INK} />
      <circle cx="78" cy="43" r="1.6" fill={INK} />
    </g>
  ),
  hammer: (
    <g>
      <rect x="40" y="54" width="70" height="12" rx="2" fill="#E2B07A" stroke="#C48A52" strokeWidth="2" />
      <path d="M50 60h10M70 58h14" stroke="#C48A52" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M58 54v-8" stroke="#9AA3B5" strokeWidth="2.4" />
      <g transform="translate(-6 12) rotate(-30 94 34)">
        <rect x="90" y="28" width="7" height="34" rx="3" fill="#C9A06A" />
        <rect x="78" y="18" width="31" height="12" rx="3" fill="#6B7488" />
      </g>
    </g>
  ),
  bread: (
    <g>
      <path d="M50 58c-2-20 12-30 30-30s32 10 30 30z" fill="#E4A15A" />
      <rect x="48" y="56" width="64" height="10" rx="4" fill="#D18A45" />
      <path d="M64 40l6 8M78 36l6 8M92 40l6 8" stroke="#C47E3A" strokeWidth="3" strokeLinecap="round" />
      <path d="M118 22c-4 10-4 20 0 28M118 28l-5-3M118 34l5-3M118 40l-5-3" stroke="#D9A44A" strokeWidth="2.2" strokeLinecap="round" fill="none" />
    </g>
  ),
  dice: (
    <g>
      <g transform="rotate(-12 69 45)">
        <rect x="54" y="30" width="30" height="30" rx="6" fill="#fff" stroke="#9B7BE8" strokeWidth="2.5" />
        <circle cx="62" cy="38" r="2.6" fill={INK} />
        <circle cx="69" cy="45" r="2.6" fill={INK} />
        <circle cx="76" cy="52" r="2.6" fill={INK} />
      </g>
      <g transform="rotate(14 98 40)">
        <rect x="84" y="26" width="28" height="28" rx="6" fill="#9B7BE8" />
        <circle cx="92" cy="34" r="2.6" fill="#fff" />
        <circle cx="104" cy="34" r="2.6" fill="#fff" />
        <circle cx="92" cy="46" r="2.6" fill="#fff" />
        <circle cx="104" cy="46" r="2.6" fill="#fff" />
      </g>
    </g>
  ),
  mat: (
    <g>
      <path d="M40 60l52-8v12l-52 6z" fill="#A98BEB" />
      <circle cx="102" cy="50" r="15" fill="#7B5BD6" />
      <path d="M102 50m-9 0a9 9 0 1 0 18 0a9 9 0 1 0-18 0M102 50m-4 0a4 4 0 1 0 8 0" stroke="#B49BF0" strokeWidth="2" fill="none" />
      <circle cx="58" cy="26" r="7" fill="#F5B342" />
      <path d="M58 33v12M50 38h16M58 45l-6 9M58 45l6 9" stroke="#F5B342" strokeWidth="3.5" strokeLinecap="round" />
    </g>
  ),
}
