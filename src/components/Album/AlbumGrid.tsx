'use client'

import React, { useCallback, useEffect, useRef, useState } from 'react'

export type GridPhoto = {
  id: number
  thumb: string
  srcSet: string
  full: string
  width: number
  height: number
  alt: string
}

type Labels = {
  open: string // "Open photo {i} of {n}" with {i} and {n}
  close: string
  prev: string
  next: string
  full: string
  of: string // "{i} of {n}"
}

const fill = (s: string, i: number, n: number) => s.replace('{i}', String(i)).replace('{n}', String(n))

/**
 * Photos laid out in justified rows, each opening a full-screen viewer.
 * Without JavaScript each photo is a plain link to the full-size file.
 */
export function AlbumGrid({ photos, labels, title }: { photos: GridPhoto[]; labels: Labels; title: string }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [index, setIndex] = useState<number | null>(null)
  const n = photos.length

  const open = useCallback((i: number) => {
    setIndex(i)
    if (!dialog.current?.open) dialog.current?.showModal()
    history.replaceState(null, '', `#photo-${i + 1}`)
  }, [])

  const go = useCallback((step: number) => setIndex((i) => (i === null ? i : (i + step + n) % n)), [n])

  useEffect(() => {
    if (index !== null) history.replaceState(null, '', `#photo-${index + 1}`)
  }, [index])

  // Open the photo named in the address, e.g. #photo-12
  useEffect(() => {
    const m = location.hash.match(/^#photo-(\d+)$/)
    const i = m ? Number(m[1]) - 1 : -1
    if (i >= 0 && i < n) open(i)
  }, [n, open])

  useEffect(() => {
    const d = dialog.current
    if (!d) return
    const onClose = () => {
      const last = index
      setIndex(null)
      history.replaceState(null, '', location.pathname + location.search)
      if (last !== null) document.getElementById(`photo-${photos[last]?.id}`)?.focus()
    }
    d.addEventListener('close', onClose)
    return () => d.removeEventListener('close', onClose)
  }, [index, photos])

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') go(1)
    if (e.key === 'ArrowLeft') go(-1)
  }

  // Swipe left or right on touch screens
  const start = useRef<number | null>(null)
  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse') start.current = e.clientX
  }
  const onPointerUp = (e: React.PointerEvent) => {
    if (start.current === null) return
    const dx = e.clientX - start.current
    start.current = null
    if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1)
  }

  const current = index === null ? null : photos[index]
  const neighbours = index === null ? [] : [photos[(index + 1) % n], photos[(index - 1 + n) % n]]

  return (
    <>
      <ul className="album-grid">
        {photos.map((p, i) => (
          <li key={p.id} style={{ '--r': p.width / p.height } as React.CSSProperties}>
            <a
              aria-label={fill(labels.open, i + 1, n)}
              href={p.full}
              id={`photo-${p.id}`}
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey) return
                e.preventDefault()
                open(i)
              }}
            >
              <img
                alt={p.alt}
                decoding="async"
                height={p.height}
                loading={i < 8 ? 'eager' : 'lazy'}
                sizes="(max-width: 640px) 50vw, 360px"
                src={p.thumb}
                srcSet={p.srcSet}
                width={p.width}
              />
            </a>
          </li>
        ))}
      </ul>

      <dialog
        aria-label={title}
        className="viewer"
        onKeyDown={onKey}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        ref={dialog}
      >
        {current && (
          <>
            <div className="viewer__bar">
              <p aria-live="polite" className="viewer__count">
                {fill(labels.of, index! + 1, n)}
              </p>
              <a className="viewer__full" href={current.full} rel="noopener" target="_blank">
                {labels.full}
              </a>
              <button autoFocus className="viewer__close" onClick={() => dialog.current?.close()} type="button">
                <span className="sr-only">{labels.close}</span>
                <svg aria-hidden="true" height="22" viewBox="0 0 24 24" width="22">
                  <path d="M5 5l14 14M19 5L5 19" stroke="currentColor" strokeWidth="2" />
                </svg>
              </button>
            </div>
            <figure className="viewer__stage">
              <img
                alt={current.alt}
                height={current.height}
                key={current.id}
                sizes="100vw"
                src={current.full}
                srcSet={current.srcSet}
                width={current.width}
              />
            </figure>
            {n > 1 && (
              <>
                <button className="viewer__nav viewer__nav--prev" onClick={() => go(-1)} type="button">
                  <span className="sr-only">{labels.prev}</span>
                  <svg aria-hidden="true" height="28" viewBox="0 0 24 24" width="28">
                    <path d="M15 4l-8 8 8 8" fill="none" stroke="currentColor" strokeWidth="2" />
                  </svg>
                </button>
                <button className="viewer__nav viewer__nav--next" onClick={() => go(1)} type="button">
                  <span className="sr-only">{labels.next}</span>
                  <svg aria-hidden="true" height="28" viewBox="0 0 24 24" width="28">
                    <path d="M9 4l8 8-8 8" fill="none" stroke="currentColor" strokeWidth="2" />
                  </svg>
                </button>
              </>
            )}
            {/* Fetch the next and previous photos early so paging feels instant */}
            <div hidden>
              {neighbours.map((p) =>
                p ? <img alt="" key={p.id} loading="eager" sizes="100vw" src={p.full} srcSet={p.srcSet} /> : null,
              )}
            </div>
          </>
        )}
      </dialog>
    </>
  )
}
