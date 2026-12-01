import { useEffect, useRef, type ReactNode } from 'react'
import ExerciseMedia from './exercises/ExerciseMedia'
import { CloseIcon } from './icons'

interface ModalProps {
  open: boolean
  onClose: () => void
  title: ReactNode
  children: ReactNode
  footer?: ReactNode
}

/** A native <dialog>: focus trapping, Esc to close and the backdrop come for free. */
export default function Modal({ open, onClose, title, children, footer }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      className="modal"
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
    >
      {open && (
        <>
          <div className="modal-head">
            <h3>{title}</h3>
            <button type="button" className="icon-btn" aria-label="Close" onClick={onClose}>
              <CloseIcon />
            </button>
          </div>
          <div className="modal-body">{children}</div>
          {footer && <div className="modal-foot">{footer}</div>}
        </>
      )}
    </dialog>
  )
}

/** Full-screen view of an image. Click anywhere or press Esc to close. */
export function Lightbox({ src, alt, onClose }: { src: string | null; alt: string; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (src && !dialog.open) dialog.showModal()
    if (!src && dialog.open) dialog.close()
  }, [src])

  return (
    <dialog ref={ref} className="lightbox-dialog" onClose={onClose} aria-label={alt}>
      {src && (
        <button type="button" className="lightbox" onClick={onClose} aria-label="Close full-size view">
          <span className="lightbox-frame">
            <ExerciseMedia src={src} alt={alt} />
          </span>
        </button>
      )}
    </dialog>
  )
}
