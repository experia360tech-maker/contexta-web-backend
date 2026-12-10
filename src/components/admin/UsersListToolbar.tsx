'use client'

import React from 'react'
import { useState } from 'react'
import { useListQuery } from '@payloadcms/ui'

type UsersListToolbarProps = {
  collectionSlug: string
  hasCreatePermission: boolean
  newDocumentURL: string
}

export default function UsersListToolbar({
  collectionSlug,
  hasCreatePermission,
  newDocumentURL,
}: UsersListToolbarProps) {
  const [filterMenuOpen, setFilterMenuOpen] = useState(false)
  const { handleWhereChange, query } = useListQuery()

  if (collectionSlug !== 'users') return null

  const addFilter = async (field: string) => {
    setFilterMenuOpen(false)
    const filterToggle = document.getElementById('toggle-list-filters')
    if (filterToggle?.getAttribute('aria-expanded') !== 'true') filterToggle?.click()

    const currentWhere = query?.where
    const existingOr = currentWhere
      ? 'or' in currentWhere && Array.isArray(currentWhere.or)
        ? currentWhere.or
        : [{ and: [currentWhere] }]
      : []

    await handleWhereChange?.({
      or: [...existingOr, { and: [{ [field]: { equals: undefined } }] }],
    })
  }

  return (
    <div className="contexta-users-toolbar">
      <div className="contexta-users-toolbar__filter-menu">
        <button
          aria-expanded={filterMenuOpen}
          aria-haspopup="menu"
          className="contexta-users-toolbar__filter"
          onClick={() => setFilterMenuOpen((open) => !open)}
          type="button"
        >
          <span aria-hidden="true">＋</span> Add Filter
        </button>
        {filterMenuOpen && (
          <div className="contexta-users-toolbar__menu" role="menu">
            {[
              ['email', 'Email'],
              ['name', 'Name'],
              ['role', 'Role'],
              ['status', 'Status'],
              ['updatedAt', 'Updated At'],
            ].map(([field, label]) => (
              <button key={field} onClick={() => void addFilter(field)} role="menuitem" type="button">
                {label}
              </button>
            ))}
          </div>
        )}
      </div>
      {hasCreatePermission && (
        <a className="contexta-users-toolbar__create" href={newDocumentURL}>
          <span aria-hidden="true">＋</span> Create New
        </a>
      )}
    </div>
  )
}
