'use client';

import { useState } from 'react';

interface ConfirmDialogProps {
  onConfirm: () => void;
  label?: string;
}

export default function ConfirmDialog({ onConfirm, label = 'Delete' }: ConfirmDialogProps) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button onClick={() => setOpen(true)} className="text-xs text-red-600 hover:underline">{label}</button>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="w-full max-w-sm border border-gray-200 dark:border-[var(--border)] bg-[var(--surface)] dark:bg-[var(--surface)] p-4">
            <h3 className="text-base font-medium text-[var(--text-primary)] dark:text-[var(--text-primary)] mb-2">Confirm</h3>
            <p className="text-sm text-[var(--text-primary)] dark:text-[var(--text-primary)] mb-4">Are you sure you want to proceed?</p>
            <div className="flex justify-end gap-2">
              <button onClick={() => setOpen(false)} className="px-3 py-1 text-sm border border-gray-300 dark:border-[var(--border)] text-[var(--text-primary)] dark:text-[var(--text-primary)]">Cancel</button>
              <button onClick={() => { setOpen(false); onConfirm(); }} className="px-3 py-1 text-sm border border-red-500 text-red-600">Confirm</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}


