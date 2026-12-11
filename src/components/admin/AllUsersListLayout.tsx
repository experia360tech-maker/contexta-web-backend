'use client'

import { useListDrawerContext } from '@payloadcms/ui'
import type { ComponentProps, ReactNode } from 'react'
import CollectionListView from './CollectionListView'

export default function AllUsersListLayout({
  children,
  nativeList,
  staffOnly,
}: {
  children?: ReactNode
  nativeList: ComponentProps<typeof CollectionListView>
  staffOnly?: boolean
}) {
  const { isInDrawer } = useListDrawerContext()
  return staffOnly || isInDrawer ? <CollectionListView {...nativeList} /> : children
}
