'use client'

import React, { useState, useId } from 'react'
import type { DashboardData } from '@/lib/dashboard'

const series = [
  ['all', 'All articles'],
  ['knapps', 'Knapps'],
  ['news', 'News'],
  ['currentAffairs', 'Current affairs'],
] as const

export function DashboardActivity({ data }: { data: DashboardData['timeline'] }) {
  const [days, setDays] = useState(14)
  const [metric, setMetric] = useState<(typeof series)[number][0]>('all')
  const [active, setActive] = useState<number | null>(null)
  const gradient = useId()
  const rows = data.slice(-days).map((d) => ({
    label: new Date(d.date + 'T00:00:00Z').toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      timeZone: 'UTC',
    }),
    value: metric === 'all' ? d.knapps + d.news + d.currentAffairs : d[metric],
  }))
  const sum = rows.reduce((n, d) => n + d.value, 0)
  const step = Math.max(1, Math.ceil(Math.max(0, ...rows.map((d) => d.value)) / 4))
  const points = rows.map((r, i) => ({
    x: (100 * i) / Math.max(rows.length - 1, 1),
    y: 100 - (r.value * 25) / step,
  }))
  const line = points.map(({ x, y }) => x + ',' + y).join(' ')
  return (
    <section className="cx-card cx-activity">
      <div className="cx-between">
        <h3>Articles added</h3>
        <div className="cx-range">
          {[7, 14].map((n) => (
            <button
              key={n}
              type="button"
              aria-pressed={days === n}
              onClick={() => {
                setDays(n)
                setActive(null)
              }}
            >
              {n} days
            </button>
          ))}
        </div>
      </div>
      <div className="cx-filters">
        {series.map(([key, label]) => (
          <button
            key={key}
            type="button"
            aria-pressed={key === metric}
            onClick={() => {
              setMetric(key)
              setActive(null)
            }}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="cx-value">
        <strong>{sum.toLocaleString('en-IN')}</strong> in the last {days} days
      </div>
      <div className="cx-chart">
        {[0, 1, 2, 3, 4].map((n) => (
          <div className="cx-guide" key={n} style={{ bottom: n * 25 + '%' }}>
            <span>
              {(step * n).toLocaleString('en-IN', {
                notation: 'compact',
                maximumFractionDigits: 2,
              })}
            </span>
          </div>
        ))}
        {sum > 0 && (
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            width="100%"
            height="100%"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id={gradient} x2="0" y2="1">
                <stop stopColor="#F36B32" stopOpacity=".28" />
                <stop offset="1" stopColor="#F36B32" stopOpacity=".02" />
              </linearGradient>
            </defs>
            <polygon points={'0,100 ' + line + ' 100,100'} fill={'url(#' + gradient + ')'} />
            <polyline
              points={line}
              vectorEffect="non-scaling-stroke"
              stroke="#F36B32"
              strokeWidth="3"
              strokeLinejoin="round"
              fill="none"
            />
          </svg>
        )}
        {!sum && <span className="cx-no-data">No articles added</span>}
        {rows.map((d, i) => {
          const { x, y } = points[i]
          return (
            <React.Fragment key={d.label}>
              <button
                className="cx-point"
                type="button"
                aria-label={d.label + ', ' + d.value + ' articles'}
                style={{ left: x + '%', top: y + '%' }}
                onMouseEnter={() => setActive(i)}
                onMouseLeave={() => setActive(null)}
                onFocus={() => setActive(i)}
                onBlur={() => setActive(null)}
                onClick={() => setActive(i)}
              >
                {active === i && (
                  <span
                    style={{
                      transform:
                        x < 20
                          ? 'translateX(-20%)'
                          : x > 80
                            ? 'translateX(-80%)'
                            : 'translateX(-50%)',
                    }}
                  >
                    {d.label} · {d.value}
                  </span>
                )}
              </button>
              {(i === 0 ||
                i === rows.length - 1 ||
                i === Math.floor(rows.length / 2) ||
                (days === 14 && (i === 3 || i === 10))) && (
                <span className="cx-date" style={{ left: x + '%' }}>
                  {d.label}
                </span>
              )}
            </React.Fragment>
          )
        })}
      </div>
    </section>
  )
}
