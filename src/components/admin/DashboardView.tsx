import Link from 'next/link'
import { NewBadge } from './NewBadge'
import React from 'react'
import type { DashboardData } from '@/lib/dashboard'

// Brand colours
const C = {
  orange: '#F36B32',
  navy: '#173B63',
  text: '#202936',
  sub: '#78818D',
  border: '#E6E9EE',
  bg: '#F5F6F8',
  green: '#269B68',
}

const css = `
.cx-dash{container-type:inline-size;color:${C.text};margin-bottom:28px;font-variant-numeric:tabular-nums}
.cx-dash *{box-sizing:border-box;min-width:0}
.cx-dash a{text-decoration:none;color:inherit}
.cx-dash a:focus-visible{outline:3px solid ${C.orange};outline-offset:2px}
.cx-dash .cx-head{background:repeating-radial-gradient(circle at 85% 140%,transparent 0 25px,#ffffff0d 26px 27px),${C.navy};color:white;padding:26px;border-radius:18px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:18px;margin-bottom:16px}
.cx-dash h2{font-size:26px;letter-spacing:-.6px;color:white;margin:0 0 6px;line-height:1.2}
.cx-dash .cx-head small{font-size:12px;color:${C.border}}
.cx-dash .cx-actions{display:flex;flex-wrap:wrap;gap:10px}
.cx-dash .cx-actions a{border-radius:9px;background:white;color:${C.navy};padding:11px 15px;font-size:13px;font-weight:600}
.cx-dash .cx-actions a:first-child{background:#FFF3EC;color:#B3481A}
.cx-dash .cx-actions a:hover{text-decoration:underline}
.cx-dash .cx-sub{font-size:12px;color:${C.sub}}
.cx-dash .cx-kpis,.cx-dash .cx-grid,.cx-dash .cx-feature{display:grid;gap:16px;margin-bottom:16px}
.cx-dash .cx-kpis{grid-template-columns:repeat(6,1fr)}
.cx-dash .cx-grid{grid-template-columns:repeat(2,1fr)}
.cx-dash .cx-feature{grid-template-columns:1.8fr 1fr}
.cx-dash .cx-card{background:white;border:1px solid ${C.border};border-radius:15px;padding:20px;box-shadow:0 4px 14px #173B6307;overflow-wrap:anywhere}
.cx-dash .cx-kpi{padding:16px;position:relative}
.cx-dash .cx-kpi:hover{border-color:${C.orange};box-shadow:0 4px 16px #173B6314}
.cx-dash .cx-kpi b{display:block;font-size:clamp(22px,2.3cqw,32px);letter-spacing:-.6px;line-height:1.2;color:${C.navy};margin:9px 0}
.cx-dash .cx-kpi span{display:flex;align-items:center;justify-content:space-between;font-size:13px;font-weight:600}
.cx-dash .cx-kpi span:after{content:'↗';color:${C.orange};font-size:16px}
.cx-dash .cx-kpi em{font-size:12px;font-style:normal;color:#1B7550}
.cx-dash h3{margin:0 0 16px;font-size:16px;color:${C.navy};line-height:1.3}
.cx-dash .cx-queue a{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 0;font-size:13px;border-top:1px solid ${C.border}}
.cx-dash .cx-queue b{background:#FFF3EC;color:#B3481A;padding:3px 10px;border-radius:8px}
.cx-dash .cx-queue a:hover,.cx-dash li a:hover{text-decoration:underline;color:${C.navy}}
.cx-dash .cx-import{margin-bottom:16px;border-left:4px solid ${C.orange};font-size:14px}
.cx-dash .cx-import h3{margin-bottom:8px}
.cx-dash .cx-row{display:grid;grid-template-columns:minmax(0,130px) 1fr auto;gap:10px;align-items:center;margin:8px 0;font-size:13px}
.cx-dash .cx-row .cx-name{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cx-dash .cx-track{display:flex;height:10px;background:${C.bg};border-radius:6px;overflow:hidden}
.cx-dash .cx-seg{height:100%}
.cx-dash .cx-num{text-align:right;color:${C.sub}}
.cx-dash .cx-legend{display:flex;gap:14px;font-size:12px;color:${C.sub};margin-top:10px;flex-wrap:wrap}
.cx-dash .cx-dot{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:5px}
.cx-dash ul{list-style:none;margin:0;padding:0}
.cx-dash li{display:flex;justify-content:space-between;gap:10px;padding:7px 0;border-bottom:1px solid ${C.border};font-size:13px}
.cx-dash li:last-child{border-bottom:0}
.cx-dash li span.t{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cx-dash li span.m{color:${C.sub};white-space:nowrap;font-size:12px}
.cx-dash .cx-empty{color:${C.sub};font-size:13px}
@container (max-width:1080px){.cx-dash .cx-kpis{grid-template-columns:repeat(3,1fr)}}
@container (max-width:790px){.cx-dash .cx-feature,.cx-dash .cx-grid{grid-template-columns:1fr}}
@container (max-width:550px){
 .cx-dash .cx-kpis{grid-template-columns:repeat(2,1fr);gap:10px}
 .cx-dash .cx-card,.cx-dash .cx-head{padding:14px}
 .cx-dash .cx-row{grid-template-columns:34% 1fr auto}
 .cx-dash li{flex-direction:column;gap:2px}
 .cx-dash li span.t{white-space:normal}
}
`

type Seg = { value: number; color: string; label?: string }

function Bars({
  rows,
  color = C.orange,
}: {
  rows: { name: string; segs?: Seg[]; total: number }[]
  color?: string
}) {
  const max = Math.max(1, ...rows.map((r) => r.total))
  if (!rows.length) return <p className="cx-empty">Nothing yet.</p>
  return (
    <div>
      {rows.map((r) => (
        <div className="cx-row" key={r.name}>
          <span className="cx-name" title={r.name}>
            {r.name}
          </span>
          <div className="cx-track">
            {(r.segs ?? [{ value: r.total, color }]).map((s, i) => (
              <div
                className="cx-seg"
                key={i}
                style={{ width: `${(s.value / max) * 100}%`, background: s.color }}
                title={s.label}
              />
            ))}
          </div>
          <span className="cx-num">{r.total}</span>
        </div>
      ))}
    </div>
  )
}

function Legend({ items }: { items: { color: string; label: string }[] }) {
  return (
    <div className="cx-legend">
      {items.map((i) => (
        <span key={i.label}>
          <i className="cx-dot" style={{ background: i.color }} />
          {i.label}
        </span>
      ))}
    </div>
  )
}

function Timeline({ data }: { data: DashboardData['timeline'] }) {
  const W = 520,
    H = 150,
    pad = 22
  const max = Math.max(1, ...data.map((d) => d.knapps + d.news + d.currentAffairs))
  const bw = (W - pad * 2) / data.length
  return (
    <svg
      viewBox={`0 0 ${W} ${H + 22}`}
      width="100%"
      role="img"
      aria-label="Articles added per day, last 14 days"
    >
      {[0, 0.5, 1].map((t) => (
        <line
          key={t}
          x1={pad}
          x2={W - pad}
          y1={H - t * (H - 12)}
          y2={H - t * (H - 12)}
          stroke={C.border}
          strokeWidth="1"
        />
      ))}
      {data.map((d, i) => {
        const x = pad + i * bw + bw * 0.18
        const w = bw * 0.64
        const parts = [
          { v: d.knapps, c: C.navy },
          { v: d.news, c: C.orange },
          { v: d.currentAffairs, c: C.green },
        ]
        let y = H
        return (
          <g key={d.date}>
            <title>{`${d.date} · ${d.knapps} Knapps, ${d.news} news, ${d.currentAffairs} current affairs`}</title>
            {parts.map((p, k) => {
              const h = (p.v / max) * (H - 12)
              y -= h
              return h > 0 ? (
                <rect key={k} x={x} y={y} width={w} height={h} fill={p.c} rx="2" />
              ) : null
            })}
            <text x={x + w / 2} y={H + 14} fontSize="11" textAnchor="middle" fill={C.sub}>
              {d.date.slice(5)}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

const statusColors = { published: C.green, in_review: C.navy, draft: C.orange }

export function DashboardView({ data }: { data: DashboardData }) {
  const { totals, needsAttention: na, knapps, news, currentAffairs: ca, users, timeline } = data
  const { attempts, withNews, added, last } = news.imports
  const attention =
    na.knappsInReview + na.knappsDraft + na.currentAffairsInReview + na.currentAffairsDraft
  const when = new Date(data.generatedAt).toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    dateStyle: 'medium',
    timeStyle: 'short',
  })
  const fmt = (iso: string) =>
    new Date(iso).toLocaleDateString('en-IN', {
      timeZone: 'Asia/Kolkata',
      day: 'numeric',
      month: 'short',
    })

  return (
    <section className="cx-dash">
      <style>{css}</style>
      <header className="cx-head">
        <div>
          <h2>Editorial overview</h2>
          <small>Updated {when} IST</small>
        </div>
        <div className="cx-actions">
          <Link prefetch={false} href="/admin/collections/knapps/create">
            + New Knapp
          </Link>
          <Link prefetch={false} href="/admin/collections/current-affairs/create">
            + New current affair
          </Link>
        </div>
      </header>
      <div className="cx-kpis">
        {[
          { label: 'Knapps', slug: 'knapps', total: totals.knapps, added: knapps.addedLast7Days },
          { label: 'News', slug: 'news-items', total: totals.news, added: news.addedLast7Days },
          {
            label: 'Current affairs',
            slug: 'current-affairs',
            total: totals.currentAffairs,
            added: ca.addedLast7Days,
          },
          { label: 'App users', slug: 'users', total: totals.appUsers, added: users.newLast7Days },
          { label: 'Quizzes', slug: 'quizzes', total: totals.quizzes },
          { label: 'Categories', slug: 'categories', total: totals.categories },
        ].map((metric) => (
          <Link
            prefetch={false}
            className="cx-card cx-kpi"
            key={metric.slug}
            href={`/admin/collections/${metric.slug}`}
          >
            <span>{metric.label}</span>
            <b>{metric.total.toLocaleString('en-IN')}</b>
            {metric.added !== undefined ? (
              <em>+{metric.added} in 7 days</em>
            ) : (
              <small className="cx-sub">View all</small>
            )}
          </Link>
        ))}
      </div>
      <div className="cx-feature">
        <div className="cx-card">
          <h3>Articles added · Last 14 days</h3>
          <Timeline data={timeline} />
          <Legend
            items={[
              { color: C.navy, label: 'Knapps' },
              { color: C.orange, label: 'News' },
              { color: C.green, label: 'Current affairs' },
            ]}
          />
        </div>
        <div className="cx-card cx-queue">
          <h3>Editorial queue · {attention}</h3>
          {attention === 0 ? (
            <p className="cx-empty">No drafts or reviews pending.</p>
          ) : (
            [
              { slug: 'knapps', label: 'Knapps', review: na.knappsInReview, draft: na.knappsDraft },
              {
                slug: 'current-affairs',
                label: 'Current affairs',
                review: na.currentAffairsInReview,
                draft: na.currentAffairsDraft,
              },
            ].map((group) => (
              <React.Fragment key={group.slug}>
                {(['in_review', 'draft'] as const).map((status) => (
                  <Link
                    prefetch={false}
                    key={status}
                    href={`/admin/collections/${group.slug}?where[status][equals]=${status}`}
                  >
                    {group.label} · {status === 'draft' ? 'Drafts' : 'In review'}
                    <b>{status === 'draft' ? group.draft : group.review}</b>
                  </Link>
                ))}
              </React.Fragment>
            ))
          )}
        </div>
      </div>
      <div className="cx-card cx-import">
        <h3>News imports · Last 24 hours</h3>
        <div>
          <b>{attempts}</b> fetch attempts · <b>{withNews}</b> with new articles · <b>{added}</b>{' '}
          articles added
        </div>
        <div style={{ marginTop: 8, fontSize: 13 }}>
          {last ? (
            <>
              Last fetch ·{' '}
              {new Date(last.started).toLocaleString('en-IN', {
                timeZone: 'Asia/Kolkata',
                dateStyle: 'medium',
                timeStyle: 'short',
              })}{' '}
              IST
              {' · '}
              {last.trigger} · {last.status} · {last.added} added
              {last.failedSources.length > 0 && (
                <strong style={{ color: '#B3481A' }}>
                  {' '}
                  · Failed sources — {last.failedSources.join(', ')}
                </strong>
              )}
            </>
          ) : (
            'No fetches recorded yet.'
          )}
        </div>
      </div>

      <div className="cx-grid">
        <div className="cx-card">
          <h3>Knapps by category</h3>
          <Bars
            rows={knapps.byCategory.map((c) => ({
              name: c.name,
              total: c.total,
              segs: [
                {
                  value: c.published,
                  color: statusColors.published,
                  label: `Published ${c.published}`,
                },
                {
                  value: c.in_review,
                  color: statusColors.in_review,
                  label: `In review ${c.in_review}`,
                },
                { value: c.draft, color: statusColors.draft, label: `Draft ${c.draft}` },
              ],
            }))}
          />
          <Legend
            items={[
              { color: statusColors.published, label: 'Published' },
              { color: statusColors.in_review, label: 'In review' },
              { color: statusColors.draft, label: 'Draft' },
            ]}
          />
        </div>

        <div className="cx-card">
          <h3>News by category</h3>
          <Bars rows={news.byCategory.map((c) => ({ name: c.name, total: c.total }))} />
        </div>

        <div className="cx-card">
          <h3>News by source</h3>
          <Bars
            rows={news.bySource.map((s) => ({ name: s.source, total: s.total }))}
            color={C.navy}
          />
          <p className="cx-sub" style={{ marginTop: 10 }}>
            {news.addedLast24Hours} added in the last 24 hours
          </p>
        </div>

        <div className="cx-card">
          <h3>Current Affairs by subject</h3>
          <Bars
            rows={ca.bySubject.map((s) => ({ name: s.subject.replace(/-/g, ' '), total: s.total }))}
            color={C.green}
          />
          <p className="cx-sub" style={{ marginTop: 10 }}>
            Draft {ca.byStatus.draft} · In review {ca.byStatus.in_review} · Published{' '}
            {ca.byStatus.published} · With full text {ca.withFullText}
          </p>
        </div>
      </div>

      <div className="cx-grid">
        <div className="cx-card">
          <h3>Recently updated Knapps</h3>
          {knapps.recentlyUpdated.length ? (
            <ul>
              {knapps.recentlyUpdated.map((k) => (
                <li key={k.id}>
                  <span className="t">
                    <Link prefetch={false} href={`/admin/collections/knapps/${k.id}`}>
                      {k.title}
                    </Link>
                  </span>
                  <span className="m">
                    {k.status.replace('_', ' ')} · {fmt(k.updatedAt)}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="cx-empty">No Knapps yet.</p>
          )}
        </div>
        <div className="cx-card">
          <h3>Recently updated Current Affairs</h3>
          {ca.recentlyUpdated.length ? (
            <ul>
              {ca.recentlyUpdated.map((a) => (
                <li key={a.id}>
                  <span className="t">
                    <Link prefetch={false} href={`/admin/collections/current-affairs/${a.id}`}>
                      {a.title}
                    </Link>
                  </span>
                  <span className="m">
                    {a.status.replace('_', ' ')} · {fmt(a.updatedAt)}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="cx-empty">No articles yet.</p>
          )}
        </div>
        <div className="cx-card">
          <h3>Latest news</h3>
          {news.recentlyAdded.length ? (
            <ul>
              {news.recentlyAdded.map((n) => (
                <li key={n.id}>
                  <span className="t">
                    <NewBadge publishedAt={n.publishedAt} />
                    <Link prefetch={false} href={`/admin/collections/news-items/${n.id}`}>
                      {n.headline}
                    </Link>
                  </span>
                  <span className="m">{n.source}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="cx-empty">No news yet.</p>
          )}
        </div>
        <div className="cx-card">
          <h3>App activity</h3>
          <ul>
            <li>
              <span className="t">Registered app users</span>
              <span className="m">{users.appUsers}</span>
            </li>
            <li>
              <span className="t">New in the last 7 days</span>
              <span className="m">{users.newLast7Days}</span>
            </li>
            <li>
              <span className="t">Bookmarks saved</span>
              <span className="m">{users.bookmarks}</span>
            </li>
            <li>
              <span className="t">Quiz attempts</span>
              <span className="m">{users.quizAttempts}</span>
            </li>
          </ul>
        </div>
      </div>
    </section>
  )
}
