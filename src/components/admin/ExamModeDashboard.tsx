import { can } from '@/lib/access'
import React from 'react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { DefaultTemplate } from '@payloadcms/next/templates'
import { Gutter } from '@payloadcms/ui'
import type { AdminViewServerProps } from 'payload'
import { examDashboard } from '@/lib/examDashboard'
import { examGoals, examStages, examSubjects } from '@/lib/examOptions'

const labels: Record<string, string> = {
  upsc: 'UPSC',
  mpsc: 'MPSC',
  general: 'General knowledge',
  both: 'Both stages',
  prelims: 'Prelims',
  mains: 'Mains',
}
const label = (key: string) =>
  labels[key] ?? key.replaceAll('-', ' ').replace(/^./, (c) => c.toUpperCase())

export default async function ExamModeDashboard(props: AdminViewServerProps) {
  const { req, visibleEntities, permissions, locale } = props.initPageResult
  if (!can(req.user, 'learners')) notFound()
  const path = req.payload.config.routes.admin + '/exam-mode'
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(props.searchParams ?? {})) {
    if (typeof value === 'string') params.set(key, value)
  }
  const { q, goal, page, counts, learners, selected, preview, feed } = await examDashboard(
    req.payload,
    params,
  )
  function url(values: Record<string, string>) {
    const search = new URLSearchParams(values)
    if (q) search.set('q', q)
    if (goal) search.set('goal', goal)
    return path + '?' + search.toString()
  }
  const total = counts.reduce((sum, n) => sum + n, 0)
  const stats = feed?.performance ?? []
  const scored = stats.reduce((sum, s) => sum + s.total, 0)
  const correct = stats.reduce((sum, s) => sum + s.correct, 0)
  return (
    <DefaultTemplate
      req={req}
      payload={req.payload}
      user={props.user}
      permissions={permissions}
      locale={locale}
      i18n={req.i18n}
      params={props.params}
      searchParams={props.searchParams}
      visibleEntities={{ ...visibleEntities }}
      viewType="examMode"
    >
      <Gutter>
        <div className="cx-dash cx-exam">
          <header className="cx-between">
            <h1>Exam Mode</h1>
            <div className="cx-controls">
              <Link
                className="cx-full"
                href={req.payload.config.routes.admin + '/collections/current-affairs'}
              >
                Current affairs ↗
              </Link>
              <Link
                className="cx-full"
                href={req.payload.config.routes.admin + '/collections/quizzes'}
              >
                Quizzes ↗
              </Link>
            </div>
          </header>
          <nav aria-label="Filter by goal" className="exam-counts">
            {[
              { name: 'All enrolled', value: total, href: path, active: !goal },
              ...examGoals.map((g, i) => ({
                name: label(g),
                value: counts[i],
                href: path + '?goal=' + g,
                active: goal === g,
              })),
            ].map((card) => (
              <Link
                className="cx-card cx-kpi"
                key={card.name}
                href={card.href}
                prefetch={false}
                aria-current={card.active ? 'page' : undefined}
              >
                <span>{card.name}</span>
                <strong>{card.value.toLocaleString('en-IN')}</strong>
                <small>
                  {card.href === path ? 'Learners' : 'Share of learners'}
                  <b>
                    {card.href === path
                      ? 'All'
                      : total
                        ? Math.round((100 * card.value) / total) + '%'
                        : '—'}
                  </b>
                </small>
              </Link>
            ))}
          </nav>
          <div className="exam-columns">
            <section className="cx-card">
              <div className="cx-between">
                <h3>Learners · {learners.totalDocs}</h3>
                {q && <Link href={goal ? path + '?goal=' + goal : path}>Clear search</Link>}
              </div>
              <form method="get" action={path} key={q + goal}>
                {goal && <input type="hidden" name="goal" value={goal} />}
                <input
                  type="search"
                  aria-label="Name or email"
                  name="q"
                  placeholder="Name or email"
                  maxLength={100}
                  defaultValue={q}
                />
                <button type="submit">Search</button>
              </form>
              {!learners.docs.length && (
                <p>
                  {q || goal || page > 1
                    ? 'No matches.'
                    : 'No learners have saved exam preferences yet. Try the preview.'}{' '}
                  <Link href={path}>Show all</Link>
                </p>
              )}
              {learners.docs.map((u) => (
                <Link
                  prefetch={false}
                  key={u.id}
                  href={url({ page: String(page), learner: u.id })}
                  className="exam-person"
                  aria-current={selected?.id === u.id ? 'true' : undefined}
                >
                  <i aria-hidden="true">{(u.name?.trim() || u.email).slice(0, 1).toUpperCase()}</i>
                  <span>
                    <b>{u.name || u.email}</b>
                    {u.name && <small>{u.email}</small>}
                    <small>
                      {label(u.examMode?.goal ?? '')} · {label(u.examMode?.stage ?? 'both')}
                    </small>
                  </span>
                </Link>
              ))}
              {learners.totalPages > 1 && (
                <div className="exam-pager">
                  {page > 1 && <Link href={url({ page: String(page - 1) })}>← Previous</Link>}
                  <span>
                    {page} / {learners.totalPages}
                  </span>
                  {learners.hasNextPage && (
                    <Link href={url({ page: String(page + 1) })}>Next →</Link>
                  )}
                </div>
              )}
            </section>
            <div className="exam-panels">
              <section className="cx-card">
                <div className="cx-between">
                  <h3>Preview a study plan</h3>
                  {preview && <Link href={url({ page: String(page) })}>Close preview</Link>}
                </div>
                <p>See recommendations without changing a learner’s settings.</p>
                <form
                  method="get"
                  action={path}
                  key={[preview?.goal, preview?.stage, preview?.subjects[0], goal].join('-')}
                >
                  {goal && <input type="hidden" name="goal" value={goal} />}
                  {q && <input type="hidden" name="q" value={q} />}
                  <input type="hidden" name="page" value={page} />
                  <select
                    name="preview"
                    aria-label="Exam goal"
                    defaultValue={preview?.goal ?? goal ?? 'upsc'}
                  >
                    {examGoals.map((g) => (
                      <option key={g} value={g}>
                        {label(g)}
                      </option>
                    ))}
                  </select>
                  <select
                    name="stage"
                    aria-label="Exam stage"
                    defaultValue={preview?.stage ?? 'both'}
                  >
                    {examStages.map((s) => (
                      <option key={s} value={s}>
                        {label(s)}
                      </option>
                    ))}
                  </select>
                  <select
                    name="focus"
                    aria-label="Focus subject"
                    defaultValue={preview?.subjects[0] ?? ''}
                  >
                    <option value="">All subjects</option>
                    {examSubjects.map((s) => (
                      <option key={s} value={s}>
                        {label(s)}
                      </option>
                    ))}
                  </select>
                  <button type="submit">Preview</button>
                </form>
              </section>
              {!feed && (
                <section className="cx-card exam-empty">
                  <h3>Explore recommendations</h3>
                  <p>
                    Choose a goal and stage above, then select Preview to see matching articles and
                    quizzes. Learner scores will appear here once you select an enrolled learner.
                  </p>
                </section>
              )}
              {feed && (
                <>
                  <section className="cx-card">
                    <h3>
                      {preview ? 'Preview' : selected?.name || selected?.email} ·{' '}
                      {label(feed.profile.goal)} · {label(feed.profile.stage)}
                    </h3>
                    {preview ? (
                      <p>
                        No personal quiz history is used in this preview.
                        {preview.subjects.length > 0 &&
                          ' Prioritizing ' + label(preview.subjects[0]) + '.'}
                      </p>
                    ) : (
                      <>
                        <p>
                          Chosen subjects ·{' '}
                          {feed.profile.subjects.map(label).join(', ') || 'No preference'}
                        </p>
                        <div className="exam-score">
                          <span>
                            Accuracy
                            <strong>
                              {scored ? Math.round((100 * correct) / scored) + '%' : '—'}
                            </strong>
                          </span>
                          <span>
                            Correct
                            <strong>
                              {correct} / {scored}
                            </strong>
                          </span>
                          <span>
                            To practice<strong>{feed.weakSubjects.length}</strong>
                          </span>
                        </div>
                        <h3>Subject performance</h3>
                        {!stats.length && <p>No matching subject scores yet.</p>}
                        {stats.map((s) => (
                          <div key={s.subject} className="exam-stat">
                            <span>
                              {label(s.subject)}{' '}
                              <small>
                                {s.correct}/{s.total}
                              </small>
                              {s.weak && <em>Practice</em>}
                            </span>
                            <progress
                              aria-label={label(s.subject)}
                              max={100}
                              value={s.accuracy}
                              className={s.weak ? 'weak' : ''}
                            />
                            <b>{s.accuracy}%</b>
                          </div>
                        ))}
                        <small>
                          Based on eligible subject quizzes in the last 100 attempts. Below 60%
                          across at least five questions is flagged for practice. Daily quizzes are
                          excluded.
                        </small>
                      </>
                    )}
                  </section>
                  <div className="exam-recs">
                    {(['currentAffairs', 'quizzes'] as const).map((key) => {
                      const slug = key === 'quizzes' ? 'quizzes' : 'current-affairs'
                      return (
                        <section key={key}>
                          <h3>
                            {key === 'quizzes'
                              ? 'Recommended quizzes'
                              : 'Recommended current affairs'}
                          </h3>
                          {!feed[key].length && <p>No matching content yet.</p>}
                          {feed[key].map((item) => (
                            <Link
                              className="exam-material"
                              prefetch={false}
                              key={item.id}
                              href={
                                req.payload.config.routes.admin +
                                '/collections/' +
                                slug +
                                '/' +
                                item.id
                              }
                            >
                              <b>{item.title} ↗</b>
                              <small>
                                {label(item.subject ?? 'Uncategorized')}
                                {'previousQuestions' in item
                                  ? ' · ' + item.previousQuestions.length + ' past questions'
                                  : ' · ' + item.questions.length + ' questions'}
                              </small>
                            </Link>
                          ))}
                          <Link href={req.payload.config.routes.admin + '/collections/' + slug}>
                            Manage {key === 'quizzes' ? 'quizzes' : 'current affairs'} →
                          </Link>
                        </section>
                      )
                    })}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </Gutter>
    </DefaultTemplate>
  )
}
