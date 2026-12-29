import { X } from 'lucide-react'
import { useEffect, useRef, type ReactNode } from 'react'

interface Props {
  title: string
  onClose: () => void
  /** Receives a function that closes the dialog. */
  children: (close: () => void) => ReactNode
}

/** Mount to open. Closing always goes through onClose. */
export function Modal({ title, onClose, children }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const close = () => dialog.current?.close()

  useEffect(() => {
    const el = dialog.current
    if (el && !el.open) el.showModal()
  }, [])

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      onClick={(e) => e.target === dialog.current && close()}
      aria-labelledby="modal-title"
      className="m-auto w-[calc(100%-2rem)] max-w-[460px] rounded-card bg-white p-0 text-ink shadow-raised max-sm:mb-0 max-sm:w-full max-sm:max-w-none max-sm:rounded-b-none"
    >
      <div className="p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <h2 id="modal-title" className="text-xl font-bold">{title}</h2>
          <button onClick={close} aria-label="Close" className="-mr-2 -mt-2 flex size-11 shrink-0 items-center justify-center rounded-control text-slate hover:bg-canvas"><X className="size-5" /></button>
        </div>
        {children(close)}
      </div>
    </dialog>
  )
}
