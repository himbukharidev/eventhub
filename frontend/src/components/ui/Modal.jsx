import { useId, useRef } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { useFocusTrap } from '../../hooks/useFocusTrap'
import { useLockBodyScroll } from '../../hooks/useLockBodyScroll'
import { cx } from '../../lib/cx'

const SIZES = {
  sm: 'max-w-[440px]',
  md: 'max-w-[560px]',
  lg: 'max-w-[720px]',
}

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  size = 'md',
}) {
  const panelRef = useRef(null)
  const closeRef = useRef(null)
  const titleId = useId()
  const descriptionId = useId()

  useLockBodyScroll(open)
  useFocusTrap(open, {
    containerRef: panelRef,
    initialFocusRef: closeRef,
    onEscape: onClose,
  })

  if (!open) return null

  return createPortal(
    <div
      className="modal-backdrop fixed inset-0 z-[120] grid place-items-center overflow-y-auto bg-ink/45 p-4 backdrop-blur-sm motion-safe:animate-[fade-in_200ms_var(--ease-out)_both]"
      onPointerDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div
        ref={panelRef}
        className={cx(
          'modal w-full max-h-[min(86svh,760px)] overflow-y-auto rounded-panel border border-line bg-paper shadow-overlay outline-none motion-safe:animate-[modal-in_360ms_var(--ease-out)_both]',
          SIZES[size] ?? SIZES.md,
        )}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
        tabIndex={-1}
      >
        <div className="modal__header flex items-start justify-between gap-4 border-b border-line-soft p-5 sm:p-6">
          <div>
            <h2 className="modal__title font-heading text-title-sm text-ink" id={titleId}>
              {title}
            </h2>
            {description ? (
              <p
                className="modal__description mt-1.5 max-w-[52ch] text-small leading-relaxed text-ink-muted"
                id={descriptionId}
              >
                {description}
              </p>
            ) : null}
          </div>
          <button
            ref={closeRef}
            type="button"
            className="icon-button inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-chip border border-transparent bg-transparent text-ink transition-colors duration-200 hover:bg-ink/10"
            onClick={onClose}
            aria-label="Close dialog"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>
        <div className="modal__body p-5 sm:p-6">{children}</div>
        {footer ? (
          <div className="modal__footer flex flex-wrap items-center justify-end gap-2.5 border-t border-line-soft p-5 sm:p-6">
            {footer}
          </div>
        ) : null}
      </div>
    </div>,
    document.body,
  )
}
