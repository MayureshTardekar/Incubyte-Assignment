import { Loader2 } from 'lucide-react';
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
      <div className="flex flex-wrap justify-end gap-2.5 pt-2">
        <button
          type="button"
          onClick={onClose}
          className="min-h-[44px] rounded-lg border border-line-strong bg-paper px-5 py-2 text-sm font-medium text-ink transition hover:bg-surface-2"
        >
          Keep it
        </button>
        <button
          type="button"
          disabled={pending}
          onClick={onConfirm}
          className={
            destructive
              ? 'inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-accent px-5 py-2 text-base font-semibold text-surface transition hover:bg-accent-ink disabled:opacity-60'
              : 'inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-ink px-5 py-2 text-base font-semibold text-surface transition hover:bg-ink-soft disabled:opacity-60'
          }
        >
          {pending && <Loader2 className="h-4 w-4 animate-spin" />}
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
