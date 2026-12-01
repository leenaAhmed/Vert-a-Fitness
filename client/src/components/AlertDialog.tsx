import { useEffect, useRef } from 'react'

interface Props {
  /** null hides the dialog */
  alert: { title: string; message: string } | null
  onClose: () => void
}

/** A small iOS-style alert with a single OK button. */
export default function AlertDialog({ alert, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (alert && !dialog.open) dialog.showModal()
    if (!alert && dialog.open) dialog.close()
  }, [alert])

  return (
    <dialog
      ref={ref}
      className="alert-dialog"
      role="alertdialog"
      aria-labelledby="alert-title"
      aria-describedby="alert-message"
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
    >
      {alert && (
        <>
          <h3 id="alert-title">{alert.title}</h3>
          <p id="alert-message">{alert.message}</p>
          <button type="button" className="alert-ok" onClick={onClose} autoFocus>
            OK
          </button>
        </>
      )}
    </dialog>
  )
}
