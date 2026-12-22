'use client'

import { useConfig } from '@payloadcms/ui'
import { useEffect, useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import type { Knapp } from '@/payload-types'

const sections = ['what', 'why', 'when', 'where', 'who', 'how'] as const

export default function KnappReader({ id, onClose }: { id: string; onClose: () => void }) {
  const { config } = useConfig()
  const dialog = useRef<HTMLDialogElement>(null)
  const title = useId()
  const [item, setItem] = useState<Knapp | null>(null)
  const [failed, setFailed] = useState(false)
  const url = `${config.routes.api}/knapps/${encodeURIComponent(id)}?depth=1`

  useEffect(() => {
    dialog.current?.showModal()
    const controller = new AbortController()
    void fetch(url, { signal: controller.signal, cache: 'no-store' })
      .then(async (response) => {
        if (!response.ok) throw new Error()
        const doc: Knapp = await response.json()
        if (!controller.signal.aborted) setItem(doc)
      })
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true)
      })
    return () => controller.abort()
  }, [url])

  const image = (typeof item?.image === 'object' && item.image?.url) || item?.imageUrl
  const category = typeof item?.category === 'object' && item.category?.name

  return createPortal(
    <dialog
      className="news-reader knapp-reader"
      ref={dialog}
      aria-labelledby={title}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) dialog.current?.close()
      }}
    >
      <article>
        <header>
          <strong>
            {category || 'Knapp'} {item && ' · ' + item.status.replace('_', ' ')}
            {item?.readTimeMin ? ` · ${item.readTimeMin} min read` : ''}
          </strong>
          <button type="button" onClick={() => dialog.current?.close()}>Close</button>
        </header>
        <h2 id={title}>{item?.title ?? (failed ? 'Could not load this Knapp' : 'Loading Knapp…')}</h2>
        {item && (
          <>
            {image && /^(https?:\/\/|\/(?!\/))/i.test(image) && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={image} alt="" referrerPolicy="no-referrer" onError={(e) => { e.currentTarget.hidden = true }} />
            )}
            <p>{item.summary}</p>
            {sections.map((key) => item[key] && (
              <section key={key}>
                <h3>{key[0].toUpperCase() + key.slice(1)}</h3>
                <p>{item[key]}</p>
              </section>
            ))}
            {!!item.references?.length && (
              <section>
                <h3>References</h3>
                {item.references.map((ref) => (
                  <div key={ref.id ?? ref.url}>
                    {/^https?:\/\//i.test(ref.url) ? (
                      <a href={ref.url} target="_blank" rel="noopener noreferrer">{ref.title} ↗</a>
                    ) : ref.title}
                  </div>
                ))}
              </section>
            )}
            {!!item.related?.some((doc) => typeof doc === 'object' && doc?.title) && (
              <section>
                <h3>Related Knapps</h3>
                <ul>{item.related.map((doc) => typeof doc === 'object' && doc?.title && (
                  <li key={doc.id}>{doc.title}</li>
                ))}</ul>
              </section>
            )}
          </>
        )}
      </article>
    </dialog>,
    document.body,
  )
}
