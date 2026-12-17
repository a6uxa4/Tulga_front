'use client';

import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';

export function ConfirmDialog({
  open,
  title,
  text,
  confirmLabel = 'Удалить',
  pending = false,
  onConfirm,
  onClose,
}: {
  open: boolean;
  title: string;
  text: string;
  confirmLabel?: string;
  pending?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}) {
  return (
    <Modal open={open} title={title} onClose={onClose}>
      <p className="text-base leading-relaxed text-ink-soft">{text}</p>
      <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button type="button" variant="secondary" onClick={onClose} disabled={pending}>Отмена</Button>
        <Button type="button" variant="danger" onClick={onConfirm} disabled={pending}>{pending ? 'Удаляем…' : confirmLabel}</Button>
      </div>
    </Modal>
  );
}
