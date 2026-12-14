'use client'

import { DefaultCell, useListDrawerContext } from '@payloadcms/ui'
import type { DefaultCellComponentProps } from 'payload'
import { useEffect, useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import type { NewsItem } from '@/payload-types'
import { NewBadge } from './NewBadge'

function NewsReader({ item, onClose }: { item: NewsItem; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const title = useId()
  const date = new Date(item.publishedAt)
  const published = Number.isFinite(date.getTime())
    ? date.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })
    : null

  useEffect(() => {
    dialog.current?.showModal()
  }, [])

  return createPortal(
    <dialog
      className="news-reader"
      ref={dialog}
      aria-labelledby={title}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) dialog.current?.close()
      }}
    >
      <article>
        <header>
          <div>
            <strong>{item.source}</strong>
            {published && <time dateTime={item.publishedAt}>{published}</time>}
          </div>
          <button type="button" onClick={() => dialog.current?.close()}>Close</button>
        </header>
        <h2 id={title} lang={item.language ?? 'en'}>{item.headline}</h2>
        {item.imageUrl && /^https?:\/\//i.test(item.imageUrl) && (
          // Publisher images come from a changing set of external domains.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={item.imageUrl} alt="" referrerPolicy="no-referrer"
            onError={(event) => { event.currentTarget.hidden = true }} />
        )}
        {item.snippet && <p lang={item.language ?? 'en'}>{item.snippet}</p>}
        {/^https?:\/\//i.test(item.url) && (
          <a href={item.url} target="_blank" rel="noopener noreferrer">Read full article ↗</a>
        )}
      </article>
    </dialog>,
    document.body,
  )
}

export default function NewsHeadline(props: DefaultCellComponentProps) {
  const { isInDrawer } = useListDrawerContext()
  const [open, setOpen] = useState(false)
  const item = props.rowData as NewsItem
  if (isInDrawer || props.viewType === 'trash' || props.onClick) {
    return <DefaultCell {...props} />
  }

  return (
    <>
      <button type="button" className="news-headline" aria-haspopup="dialog" onClick={() => setOpen(true)}>
        <NewBadge publishedAt={item.publishedAt} />
        {item.headline}
      </button>
      {open && <NewsReader item={item} onClose={() => setOpen(false)} />}
    </>
  )
}
