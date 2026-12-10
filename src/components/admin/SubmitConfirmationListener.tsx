'use client'

import { useEffect } from 'react'

export default function SubmitConfirmationListener() {
  useEffect(() => {
    const handleSubmit = (event: SubmitEvent) => {
      const form = event.target
      if (!(form instanceof HTMLFormElement)) return

      const path = window.location.pathname
      const isCreating = /\/collections\/[^/]+\/create\/?$/.test(path)
      const isUpdating =
        /\/collections\/[^/]+\/[^/]+\/?$/.test(path) || /\/globals\/[^/]+\/?$/.test(path)

      if (!isCreating && !isUpdating) return

      if (form.dataset.confirmedSubmit === 'true') {
        delete form.dataset.confirmedSubmit
        return
      }

      event.preventDefault()
      event.stopImmediatePropagation()

      const message = isCreating
        ? 'Are you sure you want to create this item?'
        : 'Are you sure you want to save these updates?'

      if (window.confirm(message)) {
        form.dataset.confirmedSubmit = 'true'
        const submitter = event.submitter
        if (submitter instanceof HTMLElement) {
          form.requestSubmit(submitter as HTMLButtonElement)
        } else {
          form.requestSubmit()
        }
      }
    }

    document.addEventListener('submit', handleSubmit, true)
    return () => document.removeEventListener('submit', handleSubmit, true)
  }, [])

  return null
}
