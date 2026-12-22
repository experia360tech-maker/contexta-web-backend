import Link from 'next/link'
import React from 'react'
import { DashboardActivity, DashboardSearch } from './DashboardActivity'
import { NewBadge } from './NewBadge'
import type { DashboardData } from '@/lib/dashboard'

const C = { sage: '#818cf8', purple: '#d9a441', clay: '#be8d7e' }

type Seg = { value: number; color: string; label?: string }

function Bars({
  rows,
  color = C.clay,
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

const statusColors = { published: C.sage, in_review: C.purple, draft: C.clay }

type DashboardProps = {
  data: DashboardData
  showReports: boolean
  canCreate: boolean
  manageUsers: boolean
}

export function DashboardView({ data, showReports, canCreate, manageUsers }: DashboardProps) {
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

  const collections = [
    { slug: 'knapps', title: 'Knapps', total: totals.knapps, added: knapps.addedLast7Days },
    { slug: 'news-items', title: 'News items', total: totals.news, added: news.addedLast7Days },
    {
      slug: 'current-affairs',
      title: 'Current affairs',
      total: totals.currentAffairs,
      added: ca.addedLast7Days,
    },
  ]
  const shortcuts = [
    ...collections,
    ...(manageUsers ? [{ slug: 'users', title: 'Users' }] : []),
    { slug: 'stories', title: 'Story timelines' },
    { slug: 'views-360', title: '360° Views' },
    { slug: 'quizzes', title: 'Quizzes' },
    { slug: 'categories', title: 'Categories' },
  ].map((c) => ({ title: c.title, href: '/admin/collections/' + c.slug }))
  const recent = [
    ...knapps.recentlyUpdated.map((k) => ({
      ...k,
      kind: 'Knapp',
      href: '/admin/collections/knapps/' + k.id,
    })),
    ...ca.recentlyUpdated.map((k) => ({
      ...k,
      kind: 'Current affairs',
      href: '/admin/collections/current-affairs/' + k.id,
    })),
  ].sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt))
  const links = [
    ...shortcuts,
    ...(showReports ? [
      { title: 'Exam Mode', href: '/admin/exam-mode' },
      { title: 'Daily Challenge', href: '/admin/daily-challenge' },
    ] : []),
    ...recent.map(({ title, href }) => ({ title, href })),
    ...news.recentlyAdded.map((n) => ({
      title: n.headline,
      href: '/admin/collections/news-items/' + n.id,
    })),
  ]
  const edits = recent.map((r) => (
    <Link key={r.href} href={r.href} prefetch={false} className="cx-edit">
      <i aria-hidden="true">{r.kind[0]}</i>
      <span>
        <b>{r.title}</b>
        <small>
          {r.kind} · {r.status.replace('_', ' ')}
        </small>
      </span>
      <small>{fmt(r.updatedAt)}</small>
    </Link>
  ))
  const metrics = (
    <div className="cx-kpis">
      {collections.map((c) => (
        <Link
          key={c.slug}
          href={'/admin/collections/' + c.slug}
          className="cx-card cx-kpi"
          prefetch={false}
        >
          <span>{c.title}</span>
          <strong>
            {c.total.toLocaleString('en-IN')} <span aria-hidden="true">↗</span>
          </strong>
          <small>
            Last 7 days <b>+{c.added.toLocaleString('en-IN')}</b>
          </small>
        </Link>
      ))}
    </div>
  )
  const sidebar = (
    <>
      <div className="cx-strip">Editorial queue · {attention}</div>
      {[
        { slug: 'knapps', title: 'Knapps', draft: na.knappsDraft, review: na.knappsInReview },
        {
          slug: 'current-affairs',
          title: 'Current affairs',
          draft: na.currentAffairsDraft,
          review: na.currentAffairsInReview,
        },
      ].map((group) => (
        <div className="cx-queue" key={group.slug}>
          <b>{group.title}</b>
          {(['draft', 'in_review'] as const).map((status) => (
            <Link
              key={status}
              prefetch={false}
              href={'/admin/collections/' + group.slug + '?where[status][equals]=' + status}
            >
              {status === 'draft' ? 'Drafts' : 'In review'}{' '}
              <strong>{status === 'draft' ? group.draft : group.review}</strong>
            </Link>
          ))}
        </div>
      ))}
      <div className="cx-strip">News imports · Last 24 hours</div>
      <div className="cx-between">
        <strong>{added} imported</strong>
        <small>
          {withNews} of {attempts} runs added news
        </small>
      </div>
      {last ? (
        <p>
          Last run ·{' '}
          {new Date(last.started).toLocaleString('en-IN', {
            timeZone: 'Asia/Kolkata',
            dateStyle: 'medium',
            timeStyle: 'short',
          })}{' '}
          IST · {last.trigger} · {last.status} · {last.added} added
          {last.failedSources.length > 0 && (
            <strong className="cx-error">Failed sources — {last.failedSources.join(', ')}</strong>
          )}
        </p>
      ) : (
        <p>No fetches recorded yet.</p>
      )}
      <Link className="cx-full" href="/admin/collections/news-items">
        View all news ↗
      </Link>
    </>
  )
  return (
    <section className="cx-dash">
      <header className="cx-between">
        <h2>Dashboard</h2>
        <div className="cx-controls">
          <DashboardSearch items={links} />
          {canCreate && (
            <>
              <Link className="cx-full" href="/admin/collections/knapps/create">
                + New Knapp
              </Link>
              <Link className="cx-full" href="/admin/collections/current-affairs/create">
                + Current affair
              </Link>
            </>
          )}
        </div>
      </header>
      <DashboardActivity data={timeline} metrics={metrics} sidebar={sidebar}>
        <div className="cx-lower">
          <section className="cx-card">
            <h3>App overview</h3>
            <div className="cx-audience">
              <small>
                {manageUsers ? <Link href="/admin/collections/users">Registered learners ↗</Link> : 'Registered learners'}
              </small>
              <strong>{users.appUsers.toLocaleString('en-IN')}</strong>
              <small>+{users.newLast7Days} in the last 7 days</small>
            </div>
            <div className="cx-counts">
              <span>
                Bookmarks<b>{users.bookmarks}</b>
              </span>
              <span>
                Quiz attempts<b>{users.quizAttempts}</b>
              </span>
            </div>
            <div className="cx-between">
              <Link href="/admin/collections/quizzes">Quizzes · {totals.quizzes}</Link>
              <Link href="/admin/collections/categories">Categories · {totals.categories}</Link>
            </div>
          </section>
          <section className="cx-card">
            <div className="cx-between">
              <h3>Recent edits</h3>
              <small>Updated</small>
            </div>
            {recent.length === 0 && <p>No recent edits</p>}
            {edits.slice(0, 4)}
            {edits.length > 4 && (
              <details>
                <summary>Show more</summary>
                {edits.slice(4)}
              </details>
            )}
          </section>
        </div>
      </DashboardActivity>
      <div className="cx-between cx-links">
        <div className="cx-controls">
          <Link href="/admin/collections/stories">Story timelines ↗</Link>
          <Link href="/admin/collections/views-360">360° Views ↗</Link>
          {showReports && <Link href="/admin/exam-mode">Exam Mode ↗</Link>}
        </div>
        <small>Updated {when} IST</small>
      </div>
      <section className="cx-card cx-news">
        <h3>Latest news</h3>
        {!news.recentlyAdded.length && <p>No news yet.</p>}
        {news.recentlyAdded.map((n) => (
          <Link key={n.id} prefetch={false} href={'/admin/collections/news-items/' + n.id}>
            <span>
              <NewBadge publishedAt={n.publishedAt} />
              {n.headline}
            </span>
            <small>{n.source}</small>
          </Link>
        ))}
      </section>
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
            rows={news.bySource.slice(0, 5).map((s) => ({ name: s.source, total: s.total }))}
            color={C.purple}
          />
          <p className="cx-sub" style={{ marginTop: 10 }}>
            {news.addedLast24Hours} added in the last 24 hours
          </p>
        </div>

        <div className="cx-card">
          <h3>Current Affairs by subject</h3>
          <Bars
            rows={ca.bySubject.map((s) => ({ name: s.subject.replace(/-/g, ' '), total: s.total }))}
            color={C.sage}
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
