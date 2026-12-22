import Link from 'next/link'
import React from 'react'
import AdminLogoutButton from './AdminLogoutButton'

type AdminNavFooterProps = {
  user?: {
    name?: string | null
    email?: string | null
    role?: string | null
  } | null
}

export default function AdminNavFooter({ user }: AdminNavFooterProps) {
  const name = user?.name || user?.email || 'Admin'
  const initials = name
    .split(/[\s@._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('')

  return (
    <div className="contexta-admin-footer">
      <div className="contexta-admin-logout">
        <AdminLogoutButton />
      </div>
      <Link href="/admin/account" className="contexta-admin-profile" title="My profile">
        <span className="contexta-admin-profile__avatar">{initials || 'A'}</span>
        <span className="contexta-admin-profile__copy">
          <strong>{name}</strong>
          <small>{user?.role === 'admin' ? 'Super Admin' : user?.role || 'Admin'}</small>
        </span>
      </Link>
    </div>
  )
}
