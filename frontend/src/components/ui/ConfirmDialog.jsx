import { CircleAlert } from 'lucide-react'
import { Modal } from './Modal'
import { Button } from './Button'

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  loading = false,
}) {
  return (
    <Modal
      open={open}
      onClose={loading ? () => {} : onClose}
      title={title}
      description={description}
      size="sm"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            {cancelLabel}
          </Button>
          <Button variant="primary" onClick={onConfirm} loading={loading}>
            {confirmLabel}
          </Button>
        </>
      }
    >
      <div className="text-center">
        <div
          className="confirm-graphic mx-auto mb-4 grid h-14 w-14 place-items-center rounded-full bg-ink/8 text-ink"
          aria-hidden="true"
        >
          <CircleAlert size={28} strokeWidth={1.7} />
        </div>
        <p className="confirm-note mx-auto max-w-[42ch] text-small leading-relaxed text-ink-muted">
          This action is sent straight to the EventHub server and cannot be undone from the
          browser.
        </p>
      </div>
    </Modal>
  )
}
