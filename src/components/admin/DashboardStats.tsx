import { active, can } from '@/lib/access'
import React, { Suspense } from 'react'
import type { ServerProps } from 'payload'
import { getDashboardCached } from '@/lib/dashboard'
import { DashboardView } from './DashboardView'

// Shown at the top of the admin home page (before the collection cards). Editorial staff only.
async function Stats({ payload, user }: Pick<ServerProps, 'payload' | 'user'>) {
  if (!active(user)) return null
  try {
    return (
      <DashboardView
        data={await getDashboardCached(payload)}
        showReports={can(user, 'learners')}
        canCreate={can(user, 'createDraft')}
        manageUsers={user.role === 'admin'}
      />
    )
  } catch (e) {
    return (
      <p style={{ color: '#DC4C4C', marginBottom: 24 }}>
        Statistics could not be loaded{e instanceof Error ? `: ${e.message}` : '.'}
      </p>
    )
  }
}

export default function DashboardStats(props: ServerProps) {
  return (
    <Suspense
      fallback={<div className="cx-dashboard-loader" role="status" aria-label="Loading statistics" />}
    >
      <Stats payload={props.payload} user={props.user} />
    </Suspense>
  )
}
