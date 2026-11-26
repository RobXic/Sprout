import { useMemo, useState, type CSSProperties } from 'react'
import { useNavigate } from 'react-router-dom'
import BackButton from '../components/BackButton'
import { Mascot } from '../components/Illustrations'
import { CATEGORIES, CategoryIcon, categoryById, type CategoryId } from '../components/categories'
import { settingsOf, useProfile } from '../components/Profile'
import { useCountUp } from '../components/useCountUp'
import { addDays, keyOf, logFor, type LogEntry } from '../components/progressData'

const DAY_SHORT = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']
const DAY_LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

type Period = 'week' | 'month'
type Metric = 'minutes' | 'breaks'

/** "View progress": this week (bar chart, categories, insight) or this month (heatmap). */
export default function Progress() {
  const navigate = useNavigate()
  const { profile } = useProfile()
  const goal = settingsOf(profile).dailyGoal
  const [today] = useState(() => new Date())
  const [period, setPeriod] = useState<Period>('week')
  const [metric, setMetric] = useState<Metric>('minutes')
  const [picked, setPicked] = useState(today.getDay()) // selected weekday (0 = Sunday)
  const [pickedDate, setPickedDate] = useState(today.getDate()) // selected day of the month
  const [showAll, setShowAll] = useState(false)

  const log = useMemo(() => logFor(profile, today), [profile, today])
  const byDate = useMemo(() => {
    const m = new Map<string, LogEntry[]>()
    for (const e of log) m.set(e.date, [...(m.get(e.date) ?? []), e])
    return m
  }, [log])
  const sum = (entries: LogEntry[] = []) => entries.reduce((n, e) => n + e.minutes, 0)

  // ----- week -----
  const weekStart = addDays(today, -today.getDay())
  const week = DAY_SHORT.map((label, i) => {
    const date = addDays(weekStart, i)
    const entries = byDate.get(keyOf(date)) ?? []
    return { label, i, date, entries, minutes: sum(entries), breaks: entries.length, future: date > today }
  })
  const weekMinutes = week.reduce((n, d) => n + d.minutes, 0)
  const weekBreaks = week.reduce((n, d) => n + d.breaks, 0)
  const daysSoFar = today.getDay() + 1
  const avg = Math.round(weekMinutes / daysSoFar)
  const goalDays = week.filter((d) => d.minutes >= goal).length
  const best = week.reduce((a, b) => (b.minutes > a.minutes ? b : a), week[0])
  const weekEntries = week.flatMap((d) => d.entries.map((e) => ({ ...e, day: d.i }))).reverse()
  const byCategory = CATEGORIES.map((c) => ({ c, minutes: sum(weekEntries.filter((e) => e.category === c.id)) }))
    .filter((x) => x.minutes > 0)
    .sort((a, b) => b.minutes - a.minutes)

  const value = (d: (typeof week)[number]) => (metric === 'minutes' ? d.minutes : d.breaks)
  const top = Math.max(...week.map(value))
  // A clean scale: minutes in tens (the daily goal always fits), breaks in even numbers.
  const max = metric === 'minutes' ? Math.max(20, Math.ceil((Math.max(top, goal) * 1.15) / 10) * 10) : Math.max(4, Math.ceil((top + 1) / 2) * 2)
  const sel = week[picked]

  // ----- month -----
  const monthDays = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate()
  const firstDow = new Date(today.getFullYear(), today.getMonth(), 1).getDay()
  const month = Array.from({ length: monthDays }, (_, k) => {
    const date = new Date(today.getFullYear(), today.getMonth(), k + 1)
    const entries = byDate.get(keyOf(date)) ?? []
    return { n: k + 1, date, entries, minutes: sum(entries), future: date > today }
  })
  const monthMinutes = month.reduce((n, d) => n + d.minutes, 0)
  const monthBreaks = month.reduce((n, d) => n + d.entries.length, 0)
  const activeDays = month.filter((d) => d.minutes > 0).length
  const level = (m: number) => (m <= 0 ? 0 : m < 6 ? 1 : m < 10 ? 2 : m < 15 ? 3 : 4)
  const monthName = today.toLocaleString('en-US', { month: 'long' })
  const selDay = month[pickedDate - 1]

  // counting-up numbers (restart when switching period)
  const k1 = useCountUp(period === 'week' ? weekBreaks : monthBreaks, { start: 0, duration: 900, delay: 200 })
  const k2 = useCountUp(period === 'week' ? weekMinutes : monthMinutes, { start: 0, duration: 900, delay: 300 })
  const k3 = useCountUp(profile.streak.days, { start: 0, duration: 900, delay: 400 })
  const k4 = useCountUp(period === 'week' ? avg : activeDays, { start: 0, duration: 900, delay: 500 })

  const insight =
    weekMinutes === 0
      ? { title: 'Your chart is waiting!', text: 'Finish your first break and watch your first bar grow.' }
      : goalDays > 0
        ? { title: `${goalDays} goal ${goalDays === 1 ? 'day' : 'days'} this week!`, text: `Your best day was ${DAY_LONG[best.i]} with ${best.minutes} minutes offline.` }
        : { title: 'Nice start!', text: `Your best day was ${DAY_LONG[best.i]}. Try for ${goal} minutes in one day to hit your goal.` }

  return (
    <main className="screen progress-page">
      <header className="screen__top progress__top">
        <BackButton fallback="/home" />
        <p className="progress__heading">Your progress</p>
      </header>

      <button type="button" className="recapbanner" onClick={() => navigate('/recap')}>
        <span aria-hidden="true">✨</span>
        <span><strong>Play your weekly recap</strong><small>A 30-second story of your week</small></span>
        <span className="recapbanner__go" aria-hidden="true">▶</span>
      </button>

      <div className="seg seg--period" role="tablist" aria-label="Period">
        {(['week', 'month'] as const).map((p) => (
          <button key={p} type="button" role="tab" aria-selected={period === p} className={period === p ? 'is-on' : ''} onClick={() => setPeriod(p)}>
            {p === 'week' ? 'This week' : 'This month'}
          </button>
        ))}
        <span className="seg__thumb" style={{ transform: period === 'month' ? 'translateX(100%)' : 'none' }} aria-hidden="true" />
      </div>

      <div key={period} className="progress__body">
        {/* KPI tiles */}
        <div className="kpis">
          <Kpi tone="purple" label={period === 'week' ? 'Breaks this week' : `Breaks in ${monthName}`} value={k1} />
          <Kpi tone="green" label="Minutes offline" value={k2} unit="min" />
          <Kpi tone="orange" label="Day streak" value={k3} icon="🔥" />
          <Kpi tone="blue" label={period === 'week' ? 'Daily average' : 'Active days'} value={k4} unit={period === 'week' ? 'min' : `/ ${today.getDate()}`} />
        </div>

        {period === 'week' ? (
          <>
            <section className="pcard" aria-labelledby="chart-title">
              <div className="pcard__head">
                <div>
                  <h2 id="chart-title" className="pcard__title">{metric === 'minutes' ? 'Minutes offline' : 'Breaks finished'}</h2>
                  <p className="pcard__sub">
                    {weekStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} – {addDays(weekStart, 6).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </p>
                </div>
                <div className="seg seg--small" role="tablist" aria-label="Show">
                  {(['minutes', 'breaks'] as const).map((m) => (
                    <button key={m} type="button" role="tab" aria-selected={metric === m} className={metric === m ? 'is-on' : ''} onClick={() => setMetric(m)}>
                      {m === 'minutes' ? 'Minutes' : 'Breaks'}
                    </button>
                  ))}
                </div>
              </div>

              <div key={metric} className="wchart" style={{ '--max': max } as CSSProperties}>
                <div className="wchart__grid" aria-hidden="true">
                  {[max, Math.round(max / 2), 0].map((v) => (
                    <span key={v} style={{ bottom: `${(v / max) * 100}%` }}><em>{v}</em></span>
                  ))}
                  {metric === 'minutes' && (
                    <span className="wchart__goal" style={{ bottom: `${(goal / max) * 100}%` }}>
                      <em>Goal</em>
                    </span>
                  )}
                </div>
                <div className="wchart__bars">
                  {week.map((d) => {
                    const v = value(d)
                    const isToday = d.i === today.getDay()
                    const label = `${DAY_LONG[d.i]}: ${d.minutes} minutes, ${d.breaks} ${d.breaks === 1 ? 'break' : 'breaks'}${isToday ? ' (today)' : ''}`
                    return (
                      <button
                        key={d.i}
                        type="button"
                        className={`wbar ${isToday ? 'is-today' : ''} ${picked === d.i ? 'is-picked' : ''} ${d.future ? 'is-future' : ''}`}
                        style={{ '--h': `${(v / max) * 100}%`, '--i': d.i } as CSSProperties}
                        onClick={() => setPicked(d.i)}
                        onMouseEnter={() => setPicked(d.i)}
                        onFocus={() => setPicked(d.i)}
                        aria-label={label}
                        aria-pressed={picked === d.i}
                      >
                        <span className="wbar__col">
                          {picked === d.i && v > 0 && (
                            <span className="wbar__tip">
                              {v} {metric === 'minutes' ? 'min' : v === 1 ? 'break' : 'breaks'}
                            </span>
                          )}
                          <span className="wbar__fill" />
                        </span>
                        <span className="wbar__day">{d.label}</span>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* the picked day */}
              <div key={`day-${picked}`} className="dayinfo">
                <p className="dayinfo__title">
                  {DAY_LONG[sel.i]}
                  {sel.i === today.getDay() && <span className="dayinfo__today">Today</span>}
                </p>
                {sel.entries.length ? (
                  <ul className="dayinfo__list">
                    {sel.entries.map((e, i) => (
                      <BreakRow key={i} e={e} />
                    ))}
                  </ul>
                ) : (
                  <p className="dayinfo__empty">{sel.future ? 'Still to come — maybe a break then?' : 'No breaks this day. Rest days count too!'}</p>
                )}
              </div>
            </section>

            <section className="pcard" aria-labelledby="cat-title">
              <h2 id="cat-title" className="pcard__title">What you did</h2>
              <p className="pcard__sub">Minutes by category this week</p>
              {byCategory.length ? (
                <ul className="catbars">
                  {byCategory.map(({ c, minutes }, i) => (
                    <li key={c.id} style={{ '--w': `${(minutes / byCategory[0].minutes) * 100}%`, '--i': i } as CSSProperties}>
                      <span className="catbars__icon" style={{ background: c.tile }}><CategoryIcon id={c.id} size={16} /></span>
                      <span className="catbars__name">{c.label}</span>
                      <span className="catbars__track"><span className="catbars__fill" /></span>
                      <span className="catbars__val">{minutes} min</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="dayinfo__empty">Your categories will show up here after your first break.</p>
              )}
            </section>

            <section className="insight">
              <svg className="insight__buddy" viewBox="0 0 200 230" aria-hidden="true">
                <Mascot mood="excited" width={200} expression={weekMinutes ? 'cheer' : 'happy'} />
              </svg>
              <div>
                <p className="insight__title">{insight.title}</p>
                <p className="insight__text">{insight.text}</p>
              </div>
            </section>

            {weekEntries.length > 0 && (
              <section className="pcard" aria-labelledby="all-title">
                <div className="pcard__head">
                  <h2 id="all-title" className="pcard__title">All breaks this week</h2>
                  <span className="pcard__count">{weekEntries.length}</span>
                </div>
                <ul className={`dayinfo__list allbreaks ${showAll ? 'is-open' : ''}`}>
                  {(showAll ? weekEntries : weekEntries.slice(0, 3)).map((e, i) => (
                    <BreakRow key={i} e={e} day={DAY_SHORT[e.day]} />
                  ))}
                </ul>
                {weekEntries.length > 3 && (
                  <button type="button" className="link link--strong showmore" aria-expanded={showAll} onClick={() => setShowAll(!showAll)}>
                    {showAll ? 'Show less' : `Show all ${weekEntries.length} breaks`}
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d={showAll ? 'M6 15l6-6 6 6' : 'M6 9l6 6 6-6'} />
                    </svg>
                  </button>
                )}
              </section>
            )}
          </>
        ) : (
          <>
            <section className="pcard" aria-labelledby="month-title">
              <h2 id="month-title" className="pcard__title">{monthName} at a glance</h2>
              <p className="pcard__sub">Darker days = more minutes offline</p>
              <div className="heat" role="grid" aria-label={`${monthName} breaks calendar`}>
                {DAY_SHORT.map((d) => (
                  <span key={d} className="heat__dow" aria-hidden="true">{d}</span>
                ))}
                {Array.from({ length: firstDow }, (_, i) => (
                  <span key={`pad-${i}`} aria-hidden="true" />
                ))}
                {month.map((d) => (
                  <button
                    key={d.n}
                    type="button"
                    className={`heat__cell lv${level(d.minutes)} ${d.n === today.getDate() ? 'is-today' : ''} ${d.n === pickedDate ? 'is-picked' : ''} ${d.future ? 'is-future' : ''}`}
                    style={{ '--i': d.n } as CSSProperties}
                    onClick={() => setPickedDate(d.n)}
                    aria-label={`${monthName} ${d.n}: ${d.minutes} minutes, ${d.entries.length} breaks`}
                    aria-pressed={d.n === pickedDate}
                  >
                    {d.n}
                  </button>
                ))}
              </div>
              <div className="heat__legend" aria-hidden="true">
                Less {[0, 1, 2, 3, 4].map((l) => <span key={l} className={`heat__cell lv${l}`} />)} More
              </div>
              <div key={`m-${pickedDate}`} className="dayinfo">
                <p className="dayinfo__title">
                  {selDay.date.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
                  {selDay.n === today.getDate() && <span className="dayinfo__today">Today</span>}
                </p>
                {selDay.entries.length ? (
                  <ul className="dayinfo__list">
                    {selDay.entries.map((e, i) => (
                      <BreakRow key={i} e={e} />
                    ))}
                  </ul>
                ) : (
                  <p className="dayinfo__empty">{selDay.future ? 'Still to come.' : 'No breaks this day.'}</p>
                )}
              </div>
            </section>

            <section className="pcard" aria-labelledby="goal-title">
              <h2 id="goal-title" className="pcard__title">Monthly goal</h2>
              <p className="pcard__sub">Take a break on 20 days this month</p>
              <div className="meter" role="progressbar" aria-valuemin={0} aria-valuemax={20} aria-valuenow={activeDays} aria-label="Active days this month">
                <span className="meter__fill" style={{ width: `${Math.min(100, (activeDays / 20) * 100)}%` }} />
              </div>
              <p className="meter__label">
                <strong>{activeDays}</strong> of 20 days {activeDays >= 20 ? '— goal reached! 🎉' : `· ${20 - activeDays} to go`}
              </p>
            </section>
          </>
        )}

        <button type="button" className="btn btn--lime progress__cta" onClick={() => navigate('/draw')}>
          Draw a card
        </button>
      </div>
    </main>
  )
}

function Kpi({ tone, label, value, unit, icon }: { tone: string; label: string; value: number; unit?: string; icon?: string }) {
  return (
    <div className={`kpi kpi--${tone}`}>
      <p className="kpi__value">
        {icon && <span aria-hidden="true">{icon} </span>}
        {value}
        {unit && <small> {unit}</small>}
      </p>
      <p className="kpi__label">{label}</p>
    </div>
  )
}

function BreakRow({ e, day }: { e: LogEntry; day?: string }) {
  const c = categoryById(e.category as CategoryId)
  return (
    <li className="brow">
      <span className="brow__icon" style={{ background: c.tile }}><CategoryIcon id={c.id} size={16} /></span>
      <span className="brow__title">{e.title}</span>
      {day && <span className="brow__day">{day}</span>}
      <span className="brow__min">{e.minutes} min</span>
    </li>
  )
}
