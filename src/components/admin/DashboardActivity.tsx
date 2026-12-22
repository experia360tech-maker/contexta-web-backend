'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import type { DashboardData } from '@/lib/dashboard'

const series = [
  { key: 'knapps', label: 'Knapps', color: '#6366f1' },
  { key: 'news', label: 'News', color: '#a5b4fc' },
  { key: 'currentAffairs', label: 'Current affairs', color: '#e0e7ff' },
] as const
type Metric = (typeof series)[number]['key'] | 'all'
const format = (date: string, options: Intl.DateTimeFormatOptions) =>
  new Date(date + 'T00:00:00Z').toLocaleDateString('en-GB', { ...options, timeZone: 'UTC' })

export function DashboardActivity({
  data,
  children,
  sidebar,
  metrics,
}: {
  data: DashboardData['timeline']
  children: React.ReactNode
  sidebar: React.ReactNode
  metrics: React.ReactNode
}) {
  const [days, setDays] = useState(14)
  const [metric, setMetric] = useState<Metric>('all')
  const [selected, setSelected] = useState(data.length - 1)
  const [hover, setHover] = useState<number | null>(null)
  const active = data[selected]
  const weekStart = selected < 7 ? 0 : 7
  const week = data.slice(weekStart, weekStart + 7)
  const offset = Math.max(0, data.length - days)
  const shown = data.slice(offset)
  const keys = series.filter((s) => metric === 'all' || s.key === metric)
  const totals = shown.map((row) => keys.reduce((sum, s) => sum + row[s.key], 0))
  const step = Math.max(1, Math.ceil(Math.max(...totals) / 4))
  const choose = (i: number) => {
    setSelected(i)
    if (i < offset) setDays(14)
  }
  return (
    <div className="cx-layout">
      <div className="cx-main">
        {metrics}
        <section className="cx-card cx-activity">
          <div className="cx-between">
            <h3>Content activity</h3>
            <div className="cx-controls">
              <select
                aria-label="Content type"
                value={metric}
                onChange={(e) => setMetric(e.target.value as Metric)}
              >
                <option value="all">All content</option>
                {series.map((s) => (
                  <option key={s.key} value={s.key}>
                    {s.label}
                  </option>
                ))}
              </select>
              <select
                aria-label="Chart period"
                value={days}
                onChange={(e) => {
                  const n = Number(e.target.value)
                  setDays(n)
                  if (selected < data.length - n) setSelected(data.length - 1)
                }}
              >
                <option value={7}>7 days</option>
                <option value={14}>14 days</option>
              </select>
            </div>
          </div>
          <div className="cx-legend">
            {keys.map((s) => (
              <span key={s.key}>
                <i style={{ background: s.color }} />
                {s.label}
              </span>
            ))}
          </div>
          <div className="cx-plot">
            {[0, 1, 2, 3, 4].map((n) => (
              <div key={n} className="cx-guide" style={{ bottom: n * 25 + '%' }}>
                <span>{(step * n).toLocaleString('en-IN', { notation: 'compact' })}</span>
              </div>
            ))}
            {shown.map((day, i) => {
              const date = format(day.date, { day: 'numeric', month: 'short' })
              const description = keys.map((s) => s.label + ' ' + day[s.key]).join(', ')
              return (
                <button
                  type="button"
                  key={day.date}
                  aria-label={date + ', ' + description}
                  aria-pressed={selected === i + offset}
                  className="cx-bar"
                  onMouseEnter={() => setHover(i)}
                  onFocus={() => setHover(i)}
                  onMouseLeave={() => setHover(null)}
                  onBlur={() => setHover(null)}
                  onClick={() => choose(i + offset)}
                >
                  <span className="cx-stack" style={{ height: (totals[i] * 25) / step + '%' }}>
                    {keys.map((s) => (
                      <i
                        key={s.key}
                        style={{
                          height: (day[s.key] * 100) / (totals[i] || 1) + '%',
                          background: s.color,
                        }}
                      />
                    ))}
                  </span>
                  <span className="cx-x">{day.date.slice(-2)}</span>
                  {hover === i && (
                    <span
                      className="cx-tooltip"
                      style={{
                        left: i < 2 ? '0' : undefined,
                        right: i > shown.length - 3 ? '0' : undefined,
                      }}
                    >
                      {date}
                      <br />
                      {keys.map((s) => (
                        <span key={s.key}>
                          {s.label} · {day[s.key]}
                        </span>
                      ))}
                    </span>
                  )}
                </button>
              )
            })}
            {totals.every((n) => !n) && (
              <span className="cx-empty-plot">No additions in this period</span>
            )}
          </div>
        </section>
        {children}
      </div>
      <aside className="cx-card cx-side">
        {active && (
          <>
            <div className="cx-between">
              <h3>Calendar</h3>
              <small>India time</small>
            </div>
            <p>Daily content additions</p>
            <div className="cx-month">
              <button
                type="button"
                aria-label="Previous week"
                disabled={!weekStart}
                onClick={() => choose(selected - 7)}
              >
                ‹
              </button>
              <b>
                {format(week[0].date, { day: 'numeric', month: 'short' })} –{' '}
                {format(week[week.length - 1].date, {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                })}
              </b>
              <button
                type="button"
                aria-label="Next week"
                disabled={weekStart + 7 >= data.length}
                onClick={() => choose(Math.min(data.length - 1, selected + 7))}
              >
                ›
              </button>
            </div>
            <div className="cx-week">
              {week.map((d, i) => (
                <button
                  key={d.date}
                  type="button"
                  aria-label={d.date}
                  aria-current={d === data.at(-1) ? 'date' : undefined}
                  aria-pressed={d === active}
                  onClick={() => choose(i + weekStart)}
                >
                  {d.date.slice(-2)}
                  <small>{format(d.date, { weekday: 'short' })}</small>
                </button>
              ))}
            </div>
            <div className="cx-strip">
              {active === data.at(-1) ? 'Today · ' : ''}
              {format(active.date, { day: 'numeric', month: 'long' })}
            </div>
            {series.map((s) => (
              <div key={s.key} className={'cx-tile cx-' + s.key}>
                <i aria-hidden="true">{s.label[0]}</i>
                <span>{s.label}</span>
                <b>{active[s.key]}</b>
              </div>
            ))}
          </>
        )}
        {sidebar}
      </aside>
    </div>
  )
}

export function DashboardSearch({ items }: { items: { title: string; href: string }[] }) {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const results = items
    .filter((item) => item.title.toLowerCase().includes(query.trim().toLowerCase()))
    .slice(0, 8)
  return (
    <div
      className="cx-search"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false)
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape') setOpen(false)
      }}
    >
      <input
        type="search"
        aria-label="Search dashboard links and recent articles"
        placeholder="Search dashboard…"
        value={query}
        onFocus={() => setOpen(true)}
        onChange={(e) => {
          setQuery(e.target.value)
          setOpen(true)
        }}
      />
      {open && (
        <div className="cx-results">
          {results.map((r) => (
            <Link key={r.href} href={r.href} prefetch={false} onClick={() => setOpen(false)}>
              {r.title}
            </Link>
          ))}
          {!results.length && <span>No matching links or recent articles</span>}
        </div>
      )}
    </div>
  )
}
