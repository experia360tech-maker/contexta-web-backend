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
.cx-dash{font-family:inherit;color:${C.text};margin:0 0 28px}
.cx-dash *{box-sizing:border-box}
.cx-dash h2{margin:0;font-size:22px;color:${C.navy}}
.cx-dash .cx-head{display:flex;align-items:baseline;justify-content:space-between;gap:12px;margin-bottom:16px;flex-wrap:wrap}
.cx-dash .cx-sub{font-size:12px;color:${C.sub}}
.cx-dash .cx-kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;margin-bottom:16px}
.cx-dash .cx-card{background:#fff;border:1px solid ${C.border};border-radius:12px;padding:16px}
.cx-dash .cx-kpi b{display:block;font-size:30px;line-height:1.1;color:${C.navy}}
.cx-dash .cx-kpi span{display:block;font-size:13px;color:${C.sub};margin-top:4px}
.cx-dash .cx-kpi em{display:block;font-size:12px;font-style:normal;color:${C.green};margin-top:6px}
.cx-dash .cx-kpi.accent{border-top:3px solid ${C.orange}}
.cx-dash .cx-attn{display:flex;gap:10px;flex-wrap:wrap;margin-bottom:16px}
.cx-dash .cx-pill{background:#FFF3EC;border:1px solid #FBD3BE;color:#B3481A;border-radius:999px;padding:6px 12px;font-size:13px}
.cx-dash .cx-pill.ok{background:#EAF6F0;border-color:#BFE3D1;color:#1B7550}
.cx-dash .cx-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:12px;margin-bottom:12px}
.cx-dash h3{margin:0 0 12px;font-size:15px;color:${C.navy}}
.cx-dash .cx-row{display:grid;grid-template-columns:130px 1fr 36px;gap:10px;align-items:center;margin:8px 0;font-size:13px}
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
`

type Seg = { value: number; color: string; label?: string }

function Bars({ rows, color = C.orange }: { rows: { name: string; segs?: Seg[]; total: number }[]; color?: string }) {
  const max = Math.max(1, ...rows.map((r) => r.total))
  if (!rows.length) return <p className="cx-empty">Nothing yet.</p>
  return (
    <div>
      {rows.map((r) => (
        <div className="cx-row" key={r.name}>
          <span className="cx-name" title={r.name}>{r.name}</span>
          <div className="cx-track">
            {(r.segs ?? [{ value: r.total, color }]).map((s, i) => (
              <div className="cx-seg" key={i} style={{ width: `${(s.value / max) * 100}%`, background: s.color }} title={s.label} />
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
        <span key={i.label}><i className="cx-dot" style={{ background: i.color }} />{i.label}</span>
      ))}
    </div>
  )
}

function Timeline({ data }: { data: DashboardData['timeline'] }) {
  const W = 640, H = 150, pad = 22
  const max = Math.max(1, ...data.map((d) => d.knapps + d.news + d.currentAffairs))
  const bw = (W - pad * 2) / data.length
  return (
    <svg viewBox={`0 0 ${W} ${H + 22}`} width="100%" role="img" aria-label="Articles added per day, last 14 days">
      {[0, 0.5, 1].map((t) => (
        <line key={t} x1={pad} x2={W - pad} y1={H - t * (H - 12)} y2={H - t * (H - 12)} stroke={C.border} strokeWidth="1" />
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
            {parts.map((p, k) => {
              const h = (p.v / max) * (H - 12)
              y -= h
              return h > 0 ? <rect key={k} x={x} y={y} width={w} height={h} fill={p.c} rx="2" /> : null
            })}
            <text x={x + w / 2} y={H + 14} fontSize="9" textAnchor="middle" fill={C.sub}>{d.date.slice(5)}</text>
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
  const attention = na.knappsInReview + na.knappsDraft + na.currentAffairsInReview + na.currentAffairsDraft
  const when = new Date(data.generatedAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' })
  const fmt = (iso: string) => new Date(iso).toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short' })

  return (
    <section className="cx-dash">
      <style>{css}</style>
      <div className="cx-head">
        <h2>Overview</h2>
        <span className="cx-sub">Updated {when} (refreshes every minute)</span>
      </div>

      <div className="cx-kpis">
        <div className="cx-card cx-kpi accent"><b>{totals.knapps}</b><span>Knapp articles</span><em>+{knapps.addedLast7Days} this week</em></div>
        <div className="cx-card cx-kpi accent"><b>{totals.news}</b><span>News items</span><em>+{news.addedLast7Days} this week</em></div>
        <div className="cx-card cx-kpi accent"><b>{totals.currentAffairs}</b><span>Current Affairs</span><em>+{ca.addedLast7Days} this week</em></div>
        <div className="cx-card cx-kpi"><b>{totals.quizzes}</b><span>Quizzes</span></div>
        <div className="cx-card cx-kpi"><b>{totals.categories}</b><span>Categories</span></div>
        <div className="cx-card cx-kpi"><b>{totals.appUsers}</b><span>App users</span><em>+{users.newLast7Days} this week</em></div>
      </div>

      <div className="cx-card" style={{ marginBottom: 16 }}>
        <h3>News imports · Last 24 hours</h3>
        <div><b>{attempts}</b> fetch attempts · <b>{withNews}</b> with new articles · <b>{added}</b> articles added</div>
        <div style={{ marginTop: 8, fontSize: 13 }}>
          {last ? (
            <>
              Last fetch · {new Date(last.started).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' })} IST
              {' · '}{last.trigger} · {last.status} · {last.added} added
              {last.failedSources.length > 0 && <strong style={{ color: '#B3481A' }}> · Failed sources — {last.failedSources.join(', ')}</strong>}
            </>
          ) : 'No fetches recorded yet.'}
        </div>
      </div>

      <div className="cx-attn">
        {attention === 0 ? (
          <span className="cx-pill ok">Nothing waiting for review</span>
        ) : (
          <>
            {na.knappsInReview > 0 && <span className="cx-pill">{na.knappsInReview} Knapps in review</span>}
            {na.knappsDraft > 0 && <span className="cx-pill">{na.knappsDraft} Knapp drafts</span>}
            {na.currentAffairsInReview > 0 && <span className="cx-pill">{na.currentAffairsInReview} Current Affairs in review</span>}
            {na.currentAffairsDraft > 0 && <span className="cx-pill">{na.currentAffairsDraft} Current Affairs drafts</span>}
          </>
        )}
      </div>

      <div className="cx-grid">
        <div className="cx-card">
          <h3>Knapps by category</h3>
          <Bars
            rows={knapps.byCategory.map((c) => ({
              name: c.name,
              total: c.total,
              segs: [
                { value: c.published, color: statusColors.published, label: `Published ${c.published}` },
                { value: c.in_review, color: statusColors.in_review, label: `In review ${c.in_review}` },
                { value: c.draft, color: statusColors.draft, label: `Draft ${c.draft}` },
              ],
            }))}
          />
          <Legend items={[{ color: statusColors.published, label: 'Published' }, { color: statusColors.in_review, label: 'In review' }, { color: statusColors.draft, label: 'Draft' }]} />
        </div>

        <div className="cx-card">
          <h3>News by category</h3>
          <Bars rows={news.byCategory.map((c) => ({ name: c.name, total: c.total }))} />
        </div>

        <div className="cx-card">
          <h3>News by source</h3>
          <Bars rows={news.bySource.map((s) => ({ name: s.source, total: s.total }))} color={C.navy} />
          <p className="cx-sub" style={{ marginTop: 10 }}>{news.addedLast24Hours} added in the last 24 hours</p>
        </div>

        <div className="cx-card">
          <h3>Current Affairs by subject</h3>
          <Bars rows={ca.bySubject.map((s) => ({ name: s.subject.replace(/-/g, ' '), total: s.total }))} color={C.green} />
          <p className="cx-sub" style={{ marginTop: 10 }}>
            Draft {ca.byStatus.draft} · In review {ca.byStatus.in_review} · Published {ca.byStatus.published} · With full text {ca.withFullText}
          </p>
        </div>
      </div>

      <div className="cx-card" style={{ marginBottom: 12 }}>
        <h3>Articles added per day (last 14 days)</h3>
        <Timeline data={timeline} />
        <Legend items={[{ color: C.navy, label: 'Knapps' }, { color: C.orange, label: 'News' }, { color: C.green, label: 'Current Affairs' }]} />
      </div>

      <div className="cx-grid">
        <div className="cx-card">
          <h3>Recently updated Knapps</h3>
          {knapps.recentlyUpdated.length ? (
            <ul>{knapps.recentlyUpdated.map((k) => <li key={k.id}><span className="t">{k.title}</span><span className="m">{k.status.replace('_', ' ')} · {fmt(k.updatedAt)}</span></li>)}</ul>
          ) : <p className="cx-empty">No Knapps yet.</p>}
        </div>
        <div className="cx-card">
          <h3>Recently updated Current Affairs</h3>
          {ca.recentlyUpdated.length ? (
            <ul>{ca.recentlyUpdated.map((a) => <li key={a.id}><span className="t">{a.title}</span><span className="m">{a.status.replace('_', ' ')} · {fmt(a.updatedAt)}</span></li>)}</ul>
          ) : <p className="cx-empty">No articles yet.</p>}
        </div>
        <div className="cx-card">
          <h3>Latest news</h3>
          {news.recentlyAdded.length ? (
            <ul>{news.recentlyAdded.map((n) => <li key={n.id}><span className="t"><NewBadge publishedAt={n.publishedAt} />{n.headline}</span><span className="m">{n.source}</span></li>)}</ul>
          ) : <p className="cx-empty">No news yet.</p>}
        </div>
        <div className="cx-card">
          <h3>App activity</h3>
          <ul>
            <li><span className="t">Registered app users</span><span className="m">{users.appUsers}</span></li>
            <li><span className="t">New in the last 7 days</span><span className="m">{users.newLast7Days}</span></li>
            <li><span className="t">Bookmarks saved</span><span className="m">{users.bookmarks}</span></li>
            <li><span className="t">Quiz attempts</span><span className="m">{users.quizAttempts}</span></li>
          </ul>
        </div>
      </div>
    </section>
  )
}
