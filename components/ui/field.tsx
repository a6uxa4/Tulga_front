'use client';

import { Children, forwardRef, isValidElement, useEffect, useId, useRef, useState, type ChangeEvent, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/cn';

const control =
  'w-full rounded-xl border border-line bg-white px-3.5 text-[15px] font-medium text-ink shadow-soft outline-none transition placeholder:font-normal placeholder:text-muted/80 hover:border-ink/15 focus:border-copper focus:ring-4 focus:ring-copper/10';

export function Field({ label, error, children, hint }: { label: string; error?: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold text-ink">{label}</span>
      {children}
      {error ? <span className="mt-1.5 block text-sm font-medium text-danger">{error}</span> : null}
      {!error && hint ? <span className="mt-1.5 block text-sm text-muted">{hint}</span> : null}
    </label>
  );
}

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn(control, 'h-12', className)} {...props} />;
}

export function TextArea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={cn(control, 'min-h-28 py-3', className)} {...props} />;
}

type Choice = { value: string; label: string };

function readOptions(children: ReactNode): Choice[] {
  const options: Choice[] = [];
  Children.forEach(children, (child) => {
    if (!isValidElement<{ value?: string | number; children?: ReactNode }>(child)) return;
    if (child.type !== 'option') return;
    const value = child.props.value === undefined ? '' : String(child.props.value);
    options.push({ value, label: textOf(child.props.children) || value || '—' });
  });
  return options;
}

function textOf(node: ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(textOf).join('');
  return '';
}

export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement>>(function Select(
  { className, children, value, onChange, disabled, id, name, ...props },
  ref,
) {
  const options = readOptions(children);
  const listId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLSelectElement>(null);
  const [open, setOpen] = useState(false);
  const [internal, setInternal] = useState(value === undefined ? '' : String(value));
  const shown = value !== undefined ? String(value) : internal;
  const current = options.find((option) => option.value === shown);

  useEffect(() => {
    if (value !== undefined) return;
    setInternal(innerRef.current?.value ?? '');
  }, [value, options.length]);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  function setNode(node: HTMLSelectElement | null) {
    innerRef.current = node;
    if (typeof ref === 'function') ref(node);
    else if (ref) ref.current = node;
  }

  function choose(next: string) {
    const node = innerRef.current;
    if (node && value === undefined) node.value = next;
    setInternal(next);
    setOpen(false);
    onChange?.({
      target: { value: next, name: name ?? node?.name ?? '' },
      currentTarget: { value: next, name: name ?? node?.name ?? '' },
    } as ChangeEvent<HTMLSelectElement>);
  }

  return (
    <div ref={rootRef} className="relative">
      <select
        {...props}
        ref={setNode}
        name={name}
        id={id ? `${id}-native` : undefined}
        tabIndex={-1}
        aria-hidden
        className="sr-only"
        {...(value !== undefined ? { value } : {})}
        onChange={(event) => {
          setInternal(event.target.value);
          onChange?.(event);
        }}
        disabled={disabled}
      >
        {children}
      </select>
      <button
        type="button"
        id={id}
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={props['aria-label']}
        className={cn(control, 'flex h-12 items-center justify-between gap-3 pr-3 text-left', className)}
        onClick={() => setOpen((item) => !item)}
      >
        <span className="truncate">{current?.label ?? 'Выберите'}</span>
        <ChevronDown className={cn('h-4 w-4 shrink-0 text-muted transition-transform', open && 'rotate-180')} />
      </button>
      {open ? (
        <ul id={listId} role="listbox" className="absolute left-0 right-0 z-30 mt-1.5 max-h-64 overflow-auto rounded-xl border border-line bg-white p-1.5 shadow-card">
          {options.map((option) => {
            const selected = option.value === shown;
            return (
              <li key={option.value || 'empty'} role="presentation">
                <button
                  type="button"
                  role="option"
                  aria-selected={selected}
                  className={cn(
                    'flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-ink hover:bg-paper',
                    selected && 'bg-copper-soft',
                  )}
                  onClick={() => choose(option.value)}
                >
                  <span className="truncate">{option.label}</span>
                  {selected ? <Check className="h-4 w-4 shrink-0 text-copper" /> : null}
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
});
