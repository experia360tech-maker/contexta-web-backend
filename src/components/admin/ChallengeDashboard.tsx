import { can } from '@/lib/access'
import React from 'react'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { DefaultTemplate } from '@payloadcms/next/templates'
import { Gutter } from '@payloadcms/ui'
import type { AdminViewServerProps } from 'payload'
import { activity, bonus, maxXP, rules, weeklyResults } from '@/lib/dailyChallenge'

export default async function ChallengeDashboard(props: AdminViewServerProps) {
  const { req, visibleEntities, permissions, locale } = props.initPageResult
  if (!can(req.user, 'learners')) notFound()
  const now = new Date()
  const { today, activeToday, finishedToday, weekStart, weekEnd, ranked } = weeklyResults(
    await activity(req.payload, now),
    now,
  )
  const leaders = ranked.slice(0, 20)
  const accounts = leaders.length
    ? await req.payload.find({
        collection: 'app-users',
        where: { id: { in: leaders.map((l) => l.userId) } },
        select: { name: true, email: true },
        depth: 0,
        limit: 20,
      })
    : null
  const names = new Map(accounts?.docs.map((a) => [a.id, a.name || a.email]))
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
      viewType="dailyChallenge"
    >
      <Gutter>
        <div className="cx-dash challenge-page">
          <header className="cx-between">
            <div>
              <h2>Daily Learning Challenge</h2>
              <p>{today} · Resets at midnight IST</p>
            </div>
            <Link className="cx-full" href="/admin/collections/quizzes">
              Manage quizzes →
            </Link>
          </header>
          <div className="challenge-totals">
            {[
              [activeToday, 'Active today'],
              [finishedToday, 'Completed today'],
              [
                activeToday ? Math.round((finishedToday * 100) / activeToday) + '%' : '—',
                'Completion rate',
              ],
              [ranked.length, 'Earned XP this week'],
            ].map(([value, label]) => (
              <section className="cx-card cx-kpi" key={label}>
                {label}
                <strong>{value}</strong>
              </section>
            ))}
          </div>
          <div className="challenge-columns">
            <section className="cx-card">
              <h3>Today’s missions</h3>
              {rules.map((rule) => (
                <div key={rule.id} className="challenge-rule">
                  <b>{rule.xp} XP</b>
                  {rule.title}
                </div>
              ))}
              <div className="challenge-rule">
                <b>+{bonus} XP</b>Finish both missions
              </div>
              <p>Up to {maxXP} XP per day. Only first opens count. Quiz scores do not affect XP.</p>
              <small>
                Consecutive completions build a streak. Badges unlock on the first finish, at 3 and
                7 consecutive days, and after 30 completed days.
              </small>
            </section>
            <section className="cx-card">
              <h3>Weekly leaderboard</h3>
              <p>
                {weekStart} to {weekEnd} · Top 20 learners
              </p>
              {leaders.length ? (
                <div className="challenge-scroll">
                  <table>
                    <thead>
                      <tr>
                        <th>Rank</th>
                        <th>Learner</th>
                        <th>Days completed</th>
                        <th>Today</th>
                        <th>Week</th>
                      </tr>
                    </thead>
                    <tbody>
                      {leaders.map((r) => (
                        <tr key={r.userId}>
                          <td>#{r.rank}</td>
                          <td>{names.get(r.userId) ?? 'Unavailable'}</td>
                          <td>{r.completedDays}</td>
                          <td>{r.todayXP} XP</td>
                          <td>
                            <b>{r.xp} XP</b>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p>
                  No points yet. Complete a quiz or open two new articles with a mobile account to
                  appear here.
                </p>
              )}
              <small>Only staff see learner names. Mobile rankings use anonymous labels.</small>
            </section>
          </div>
        </div>
      </Gutter>
    </DefaultTemplate>
  )
}
