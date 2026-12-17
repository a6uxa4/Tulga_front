'use client';

import { useId, useRef, useState } from 'react';
import { CloudUpload, GripVertical, Trash2 } from 'lucide-react';
import { resolveMedia } from '@/lib/media';
import { cn } from '@/lib/cn';
import { uploadFiles } from '@/services/upload';

const TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif']);
const MAX_BYTES = 8 * 1024 * 1024;

function previewSrc(src: string): string {
  if (!src) return '';
  return src.startsWith('/') ? src : resolveMedia(src);
}

export function ImageDropzone({
  images,
  onChange,
  multiple = true,
  maxFiles = 8,
}: {
  images: string[];
  onChange: (images: string[]) => void;
  multiple?: boolean;
  maxFiles?: number;
}) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const replaceRef = useRef<HTMLInputElement>(null);
  const replaceIndex = useRef<number | null>(null);
  const dragFrom = useRef<number | null>(null);
  const [over, setOver] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState('');
  const limit = multiple ? maxFiles : 1;
  const full = images.length >= limit;

  async function accept(list: File[], mode: 'add' | 'replace') {
    if (!list.length) return;
    const room = mode === 'replace' ? 1 : limit - images.length;
    if (room <= 0) {
      setError(limit === 1 ? 'Можно загрузить одно изображение' : `Не больше ${limit} изображений`);
      return;
    }
    const batch = list.slice(0, room);
    for (const file of batch) {
      if (!TYPES.has(file.type)) {
        setError('Форматы: JPG, PNG, WEBP, AVIF, GIF');
        return;
      }
      if (file.size > MAX_BYTES) {
        setError('Каждый файл не больше 8 МБ');
        return;
      }
    }
    setError('');
    setProgress(0);
    try {
      const urls = await uploadFiles(batch, setProgress);
      if (mode === 'replace' && replaceIndex.current !== null) {
        const index = replaceIndex.current;
        onChange(images.map((item, itemIndex) => (itemIndex === index ? urls[0] ?? item : item)));
      } else if (multiple) {
        onChange([...images, ...urls]);
      } else {
        onChange(urls.slice(0, 1));
      }
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Не удалось загрузить файл');
    } finally {
      setProgress(null);
      replaceIndex.current = null;
    }
  }

  function move(from: number, to: number) {
    if (to < 0 || to >= images.length || from === to) return;
    const next = [...images];
    const [item] = next.splice(from, 1);
    if (!item) return;
    next.splice(to, 0, item);
    onChange(next);
  }

  return (
    <div>
      <label
        htmlFor={inputId}
        onDragEnter={(event) => {
          event.preventDefault();
          setOver(true);
        }}
        onDragOver={(event) => {
          event.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(event) => {
          event.preventDefault();
          setOver(false);
          if (progress !== null || full) return;
          void accept(Array.from(event.dataTransfer.files), 'add');
        }}
        className={cn(
          'flex min-h-40 cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed px-6 py-8 text-center transition',
          over ? 'border-copper bg-copper-soft' : 'border-ink/20 bg-paper hover:border-copper hover:bg-white',
          (progress !== null || full) && 'pointer-events-none opacity-60',
        )}
      >
        <span className="grid h-12 w-12 place-items-center rounded-full bg-white text-copper shadow-soft">
          <CloudUpload className="h-5 w-5" aria-hidden />
        </span>
        <span className="mt-4 text-base font-semibold text-ink">Перетащите изображения сюда или выберите файлы</span>
        <span className="mt-1 max-w-sm text-sm leading-relaxed text-muted">JPG, PNG, WEBP, AVIF или GIF, до 8 МБ. Первое фото становится основным.</span>
        <input
          id={inputId}
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
          multiple={multiple}
          className="sr-only"
          disabled={progress !== null || full}
          onChange={(event) => {
            const files = event.target.files ? Array.from(event.target.files) : [];
            event.target.value = '';
            void accept(files, 'add');
          }}
        />
      </label>
      <input
        ref={replaceRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
        className="sr-only"
        onChange={(event) => {
          const files = event.target.files ? Array.from(event.target.files) : [];
          event.target.value = '';
          void accept(files, 'replace');
        }}
      />
      {progress !== null ? (
        <div className="mt-3" aria-live="polite">
          <div className="flex justify-between text-sm font-medium">
            <span>Загрузка</span>
            <span>{progress}%</span>
          </div>
          <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-paper-deep">
            <div className="h-full rounded-full bg-copper transition-[width] duration-200" style={{ width: `${progress}%` }} />
          </div>
        </div>
      ) : null}
      {error ? <p className="mt-2 text-sm font-medium text-danger">{error}</p> : null}
      {images.length ? (
        <ul className={cn('mt-4 grid gap-3', multiple ? 'grid-cols-2 sm:grid-cols-3' : 'grid-cols-1')}>
          {images.map((image, index) => (
            <li
              key={`${image}-${index}`}
              draggable={multiple}
              onDragStart={() => {
                dragFrom.current = index;
              }}
              onDragOver={(event) => event.preventDefault()}
              onDrop={() => {
                if (dragFrom.current === null) return;
                move(dragFrom.current, index);
                dragFrom.current = null;
              }}
              className={cn('group relative overflow-hidden rounded-2xl border border-line bg-paper', multiple ? 'aspect-square' : 'aspect-[16/9]')}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={previewSrc(image)} alt="" className="h-full w-full object-cover" />
              {index === 0 && multiple ? <span className="absolute left-2 top-2 rounded-full bg-graphite px-2.5 py-1 text-xs font-semibold text-white">Основное</span> : null}
              <div className="absolute inset-x-2 bottom-2 flex items-center justify-between gap-2">
                {multiple ? <span className="grid h-8 w-8 cursor-grab place-items-center rounded-full bg-white/95 text-ink shadow-soft" aria-hidden><GripVertical className="h-4 w-4" /></span> : <span />}
                <span className="flex gap-1">
                  <button
                    type="button"
                    className="rounded-full bg-white/95 px-3 py-1.5 text-xs font-semibold shadow-soft"
                    onClick={() => {
                      replaceIndex.current = index;
                      replaceRef.current?.click();
                    }}
                  >
                    Заменить
                  </button>
                  <button
                    type="button"
                    className="grid h-8 w-8 place-items-center rounded-full bg-white/95 text-danger shadow-soft"
                    aria-label="Удалить фотографию"
                    onClick={() => onChange(images.filter((_, itemIndex) => itemIndex !== index))}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </span>
              </div>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
