import { DashboardActivity } from './DashboardActivity'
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
.cx-dash :is(a,button):focus-visible{outline:3px solid ${C.orange};outline-offset:3px}
.cx-dash button{cursor:pointer;border:0;background:none;padding:0;font:inherit;color:inherit}
.cx-dash .cx-head,.cx-dash .cx-between,.cx-dash .cx-actions{display:flex;align-items:center;gap:12px;flex-wrap:wrap;justify-content:space-between}
.cx-dash .cx-head{margin:6px 0 24px}
.cx-dash h2{font-size:clamp(25px,3cqw,32px);letter-spacing:-1px;line-height:1.2;margin:0 0 6px;color:${C.navy}}
.cx-dash .cx-sub,.cx-dash small,.cx-dash .cx-value{font-size:12px;color:#52667B}
.cx-dash .cx-actions a{padding:11px 16px;border-radius:10px;background:white;border:1px solid ${C.border};font-weight:600;font-size:13px;color:${C.navy}}
.cx-dash .cx-actions a:last-child{color:white;background:${C.navy};border-color:${C.navy}}
.cx-dash .cx-actions a:hover,.cx-dash .cx-kpi:hover{box-shadow:0 5px 14px #173B6314;border-color:${C.orange}}
.cx-dash .cx-grid,.cx-dash .cx-feature,.cx-dash .cx-kpis{display:grid;grid-template-columns:repeat(2,1fr);gap:18px;margin-bottom:18px}
.cx-dash .cx-feature{grid-template-columns:1.8fr minmax(320px,1fr)}
.cx-dash .cx-kpis{grid-template-columns:repeat(4,1fr)}
.cx-dash .cx-card{border-radius:18px;padding:22px;background:white;border:1px solid ${C.border};box-shadow:0 3px 10px #173B6306;overflow-wrap:anywhere}
.cx-dash .cx-kpi{display:grid;gap:10px;align-content:start;position:relative}
.cx-dash .cx-kpi span{color:#4c6078;font-size:14px;font-weight:600;display:flex;align-items:center;gap:10px}
.cx-dash .cx-kpi svg{background:#edf0f5;color:${C.navy};padding:8px;border-radius:11px;flex:none}
.cx-dash .cx-kpi:nth-child(2) svg{background:#fff3ec;color:#B3481A}
.cx-dash .cx-kpi:nth-child(4) svg{background:#EAF6F0;color:#1B7550}
.cx-dash .cx-kpi b,.cx-dash .cx-value strong{color:${C.navy};font-size:clamp(25px,3cqw,34px);letter-spacing:-1px;line-height:1.1}
.cx-dash .cx-kpi em{background:#EAF6F0;color:#1B7550;font-style:normal;font-weight:600;padding:3px 7px;border-radius:7px;margin-right:5px}
.cx-dash h3{font-size:17px;line-height:1.3;margin:0 0 16px;letter-spacing:-.3px;color:${C.navy}}
.cx-dash .cx-between h3{margin:0}
.cx-dash .cx-range{display:flex;padding:3px;background:${C.bg};border-radius:10px}
.cx-dash .cx-range button,.cx-dash .cx-filters button{font-size:12px;color:#4c6078;padding:7px 11px;border-radius:8px}
.cx-dash .cx-range button[aria-pressed=true]{background:white;color:${C.navy};box-shadow:0 1px 4px #173B6320}
.cx-dash .cx-filters{display:flex;flex-wrap:wrap;gap:5px;margin:14px 0}
.cx-dash .cx-filters button[aria-pressed=true]{background:#fff3ec;color:#B3481A;font-weight:600}
.cx-dash .cx-filters button:hover,.cx-dash .cx-range button:hover{text-decoration:underline}
.cx-dash .cx-value strong{font-size:26px;margin-right:6px}
.cx-dash .cx-chart{position:relative;height:168px;margin:29px 20px 28px 43px}
.cx-dash .cx-chart svg{position:relative;overflow:visible}
.cx-dash .cx-guide{position:absolute;width:100%;border-top:1px dashed #dfe5ed}
.cx-dash .cx-guide span,.cx-dash .cx-date{position:absolute;font-size:11px;color:#52667B;white-space:nowrap}
.cx-dash .cx-guide span{right:calc(100% + 10px);transform:translateY(-50%)}
.cx-dash .cx-date{top:calc(100% + 14px);transform:translateX(-50%)}
.cx-dash .cx-point{display:grid;place-items:center;position:absolute;width:22px;height:22px;transform:translate(-50%,-50%)}
.cx-dash .cx-point:before{content:'';width:6px;height:6px;background:white;border:2px solid ${C.orange};border-radius:50%}
.cx-dash .cx-point:has(span){z-index:2}
.cx-dash .cx-point span,.cx-dash .cx-no-data{position:absolute;left:50%;bottom:100%;font-size:12px;background:${C.navy};color:white;border-radius:7px;padding:7px 10px;white-space:nowrap;pointer-events:none}
.cx-dash .cx-no-data{bottom:40%;transform:translateX(-50%);background:white;color:${C.navy}}
.cx-dash .cx-queue{background:${C.navy};color:white;border-color:${C.navy};display:flex;flex-direction:column}
.cx-dash .cx-queue h3{color:white;margin:0}
.cx-dash .cx-ring{display:grid;place-content:center;text-align:center;width:148px;aspect-ratio:1;border-radius:50%;margin:auto;position:relative}
.cx-dash .cx-ring:before{content:'';position:absolute;inset:12px;background:${C.navy};border-radius:50%}
.cx-dash .cx-ring b,.cx-dash .cx-ring span{position:relative;font-size:12px}
.cx-dash .cx-ring b{font-size:34px;line-height:1.2}
.cx-dash .cx-queue-row{display:grid;grid-template-columns:1fr 65px 76px;align-items:center;border-top:1px solid #ffffff26;font-size:13px;padding:7px 0}
.cx-dash .cx-queue-row>*:not(:first-child){text-align:center}
.cx-dash .cx-queue-row a{font-weight:600;padding:6px;border-radius:8px}
.cx-dash .cx-queue-row a:hover{background:#ffffff20;text-decoration:underline}
.cx-dash .cx-queue-labels{font-size:12px;border:0;color:#e1e6ed}
.cx-dash .cx-import{margin-bottom:18px;font-size:13px}
.cx-dash .cx-import summary{cursor:pointer;color:${C.navy};font-size:14px;font-weight:600}
.cx-dash .cx-import summary span{margin-left:10px;color:#52667B;font-weight:400}
.cx-dash .cx-import[open] summary{margin-bottom:14px}
.cx-dash li a:hover{text-decoration:underline}
.cx-dash .cx-shortcuts{display:flex;gap:16px;flex-wrap:wrap;margin:22px 0;font-size:13px;font-weight:600;color:${C.navy}}
.cx-dash .cx-shortcuts a:hover{text-decoration:underline}
.cx-dash .cx-row{display:grid;grid-template-columns:minmax(0,130px) 1fr auto;gap:10px;align-items:center;margin:8px 0;font-size:13px}
.cx-dash .cx-row .cx-name{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cx-dash .cx-track{display:flex;height:7px;background:${C.bg};border-radius:6px;overflow:hidden}
.cx-dash .cx-seg{height:100%}
.cx-dash .cx-num{text-align:right;color:#52667B}
.cx-dash .cx-legend{display:flex;gap:14px;font-size:12px;color:#52667B;margin-top:10px;flex-wrap:wrap}
.cx-dash .cx-dot{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:5px}
.cx-dash ul{list-style:none;margin:0;padding:0}
.cx-dash li{display:flex;justify-content:space-between;gap:10px;padding:12px 0;border-bottom:1px solid ${C.border};font-size:13px}
.cx-dash li:last-child{border-bottom:0}
.cx-dash li span.t{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cx-dash li span.m{color:#52667B;white-space:nowrap;font-size:12px}
.cx-dash .cx-empty{color:#52667B;font-size:13px}
@container (max-width:850px){
 .cx-dash .cx-kpis{grid-template-columns:repeat(2,1fr)}
 .cx-dash .cx-feature,.cx-dash .cx-grid{grid-template-columns:1fr}
 .cx-dash .cx-ring{margin:20px auto}
}
@container (max-width:550px){
 .cx-dash .cx-kpis{gap:10px}
 .cx-dash .cx-card{padding:14px}
 .cx-dash .cx-kpi span{align-items:start;flex-direction:column;font-size:13px}
 .cx-dash .cx-kpi small{font-size:11px}
 .cx-dash .cx-filters button{padding:6px;font-size:11px}
 .cx-dash .cx-actions{gap:6px}
 .cx-dash .cx-actions a{font-size:12px;padding:10px}
 .cx-dash .cx-date:nth-of-type(even){display:none}
 .cx-dash .cx-chart{margin-left:34px}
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
          <h2>Dashboard</h2>
          <small>Updated {when} IST</small>
        </div>
        <div className="cx-actions">
          <Link prefetch={false} href="/admin/collections/current-affairs/create">
            + Current affair
          </Link>
          <Link prefetch={false} href="/admin/collections/knapps/create">
            + New Knapp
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
        ].map((metric, index) => (
          <Link
            prefetch={false}
            className="cx-card cx-kpi"
            key={metric.slug}
            href={`/admin/collections/${metric.slug}`}
          >
            <span>
              <svg
                width="36"
                height="36"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinejoin="round"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path
                  d={
                    [
                      'M5 3h10l4 4v14H5z M14 3v5h5 M9 12h6 M9 16h4',
                      'M5 5h16v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9h2 M7 21V5 M10 9h7 M10 13h7 M10 17h4',
                      'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M2 12h20 M12 2q-9 10 0 20 9-10 0-20',
                      'M13 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M2 21v-2q0-4 7-4t7 4v2 M17 5q6 3 0 6 M19 15q3 1 3 5',
                    ][index]
                  }
                />
              </svg>
              {metric.label}
            </span>
            <b>{metric.total.toLocaleString('en-IN')}</b>
            <small>
              <em>+{metric.added.toLocaleString('en-IN')}</em> last 7 days
            </small>
          </Link>
        ))}
      </div>
      <div className="cx-feature">
        <DashboardActivity data={timeline} />
        <section className="cx-card cx-queue">
          <h3>Editorial queue</h3>
          <div
            className="cx-ring"
            style={{
              background: attention
                ? `conic-gradient(${C.orange} ${(100 * (na.knappsDraft + na.currentAffairsDraft)) / attention}%, #d4dce6 0)`
                : '#ffffff20',
            }}
          >
            <b>{attention}</b>
            <span>{attention ? 'Pending' : 'All caught up'}</span>
          </div>
          <div className="cx-queue-row cx-queue-labels">
            <span>Content</span>
            <span>
              <i className="cx-dot" style={{ background: C.orange }} />
              Drafts
            </span>
            <span>
              <i className="cx-dot" style={{ background: '#d4dce6' }} />
              In review
            </span>
          </div>
          {[
            { slug: 'knapps', label: 'Knapps', draft: na.knappsDraft, review: na.knappsInReview },
            {
              slug: 'current-affairs',
              label: 'Current affairs',
              draft: na.currentAffairsDraft,
              review: na.currentAffairsInReview,
            },
          ].map((group) => (
            <div key={group.slug} className="cx-queue-row">
              <span>{group.label}</span>
              {(['draft', 'in_review'] as const).map((status) => (
                <Link
                  prefetch={false}
                  key={status}
                  aria-label={
                    group.label +
                    ' ' +
                    status.replace('_', ' ') +
                    ' ' +
                    (status === 'draft' ? group.draft : group.review)
                  }
                  href={`/admin/collections/${group.slug}?where[status][equals]=${status}`}
                >
                  {status === 'draft' ? group.draft : group.review}
                </Link>
              ))}
            </div>
          ))}
        </section>
      </div>
      <nav className="cx-shortcuts" aria-label="Collection shortcuts">
        <Link href="/admin/exam-mode">Exam Mode ↗</Link>
        <Link href="/admin/collections/stories">Story timelines ↗</Link>
        <Link href="/admin/collections/views-360">360° Views ↗</Link>
        <Link href="/admin/collections/quizzes">Quizzes ({totals.quizzes}) ↗</Link>
        <Link href="/admin/collections/categories">Categories ({totals.categories}) ↗</Link>
      </nav>
      <details
        className="cx-card cx-import"
        open={!!last && last.status !== 'complete' && last.status !== 'running'}
      >
        <summary>
          News imports{' '}
          <span>
            {added} articles added in 24h · {last?.status ?? 'No fetches yet'}
          </span>
        </summary>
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
      </details>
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
    </section>
  )
}
