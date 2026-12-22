'use client'

import { DefaultListView, useAuth, useListDrawerContext } from '@payloadcms/ui'
import { type ComponentProps, useEffect, useRef, useState } from 'react'
import { articles } from '@/lib/access'
import KnappReader from './KnappReader'

const sortLabelSelector =
  '.table thead .sort-column:has(> .sort-column__buttons) > .sort-column__label'

export default function CollectionListView(props: ComponentProps<typeof DefaultListView>) {
  const { isInDrawer } = useListDrawerContext()
  const { user } = useAuth()
  const restrictBulk = !isInDrawer && articles.includes(props.collectionSlug) && user?.role !== 'admin'
  const [preview, setPreview] = useState<string | null>(null)
  const previewKnapps = props.collectionSlug === 'knapps' && !isInDrawer && props.viewType !== 'trash'
  const listRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const list = listRef.current
    if (!list) return

    function prepareSortLabels() {
      list
        ?.querySelectorAll<HTMLElement>(`${sortLabelSelector}:not([aria-expanded])`)
        .forEach((label) => {
          label.setAttribute('role', 'button')
          label.setAttribute('aria-expanded', 'false')
          label.tabIndex = 0
        })
    }

    prepareSortLabels()
    const observer = new MutationObserver(prepareSortLabels)
    observer.observe(list, { childList: true, subtree: true })
    return () => observer.disconnect()
  }, [])

  return (
    <div
      ref={listRef}
      className="collection-sort-headers"
      onClickCapture={(event) => {
        if (!previewKnapps || !(event.target instanceof Element)) return
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
        const row = event.target.closest('.table tbody tr')
        if (!row || event.target.closest('.cell-actions, .cell-_select, button, input, label, select, textarea, [role="button"]')) return
        const link = row.querySelector<HTMLAnchorElement>('td:not(.cell-actions) a[href*="/collections/knapps/"]')
        const clicked = event.target.closest('a')
        if (!link || (clicked && clicked !== link) || window.getSelection()?.isCollapsed === false) return
        const id = link.pathname.match(/\/collections\/knapps\/([^/]+)\/?$/)?.[1]
        if (!id) return
        event.preventDefault()
        event.stopPropagation()
        setPreview(id)
      }}
      onClick={(event) => {
        if (!(event.target instanceof Element)) return
        const row = event.target.closest('tbody tr')
        if (row) {
          if (event.target.closest('a, button, input, label, select, textarea, [role="button"], .cell-actions, .cell-_select')) return
          if (!window.getSelection()?.isCollapsed) return
          row.querySelector<HTMLButtonElement>('button.news-headline')?.click()
          return
        }
        const label = event.target.closest<HTMLElement>(sortLabelSelector)
        if (!label) return
        label.focus()
        label.setAttribute('aria-expanded', String(label.getAttribute('aria-expanded') !== 'true'))
      }}
      onKeyDown={(event) => {
        if (!(event.target instanceof HTMLElement)) return
        if (event.key === 'Escape') {
          const label = event.target
            .closest('.sort-column')
            ?.querySelector<HTMLElement>(sortLabelSelector)
          if (label?.getAttribute('aria-expanded') === 'true') {
            event.stopPropagation()
            label.setAttribute('aria-expanded', 'false')
            label.focus()
          }
        } else if (event.target.matches(sortLabelSelector) && ['Enter', ' '].includes(event.key)) {
          event.preventDefault()
          event.target.click()
        }
      }}
      onBlur={(event) => {
        const heading = event.target.closest('.sort-column')
        if (!heading || heading.contains(event.relatedTarget)) return
        heading.querySelector(sortLabelSelector)?.setAttribute('aria-expanded', 'false')
      }}
    >
      {preview && <KnappReader key={preview} id={preview} onClose={() => setPreview(null)} />}
      <DefaultListView
        {...props}
        disableBulkEdit={restrictBulk || props.disableBulkEdit}
        hasCreatePermission={isInDrawer ? props.hasCreatePermission : false}
      />
    </div>
  )
}
