import { Modal } from './Modal';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  pending?: boolean;
  destructive?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  pending = false,
  destructive = true,
  onConfirm,
  onClose,
}: ConfirmDialogProps) {
  return (
    <Modal open={open} onClose={onClose} title={title} description={description}>
      <div className="flex justify-end gap-2">
        <button
          type="button"
          onClick={onClose}
          className="rounded-full border border-white/12 px-5 py-2.5 text-sm text-white/65 transition hover:border-white/25 hover:text-white"
        >
          Keep it
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={pending}
          className={
            destructive
              ? 'rounded-full bg-rose-400 px-5 py-2.5 text-sm font-semibold text-ink transition hover:bg-rose-300 disabled:cursor-wait disabled:opacity-60'
              : 'rounded-full bg-acid px-5 py-2.5 text-sm font-semibold text-ink transition hover:bg-white disabled:cursor-wait disabled:opacity-60'
          }
        >
          {pending ? 'Working…' : confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
