'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import Image from 'next/image';
import { resolveMedia } from '@/lib/media';

export function Gallery({ images, title }: { images: string[]; title: string }) {
  const photos = images.length ? images : [''];
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const [zoom, setZoom] = useState(false);
  const reduce = useReducedMotion();
  const current = photos[index] ?? photos[0] ?? '';

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
      if (event.key === 'ArrowRight') setIndex((value) => (value + 1) % photos.length);
      if (event.key === 'ArrowLeft') setIndex((value) => (value - 1 + photos.length) % photos.length);
    };
    document.addEventListener('keydown', onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previous;
    };
  }, [open, photos.length]);

  return (
    <div>
      <button type="button" onClick={() => setOpen(true)} className="relative block aspect-[4/3] w-full overflow-hidden rounded-2xl bg-paper-deep" aria-label="Увеличить фотографию">
        <AnimatePresence mode="wait">
          <motion.div key={current} className="absolute inset-0" initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.22 }}>
            {current ? (
              <Image src={resolveMedia(current)} alt={title} fill sizes="(max-width: 1024px) 100vw, 60vw" priority unoptimized={resolveMedia(current).startsWith('/uploads/')} className="object-cover" />
            ) : (
              <div className="h-full w-full bg-paper-deep" />
            )}
          </motion.div>
        </AnimatePresence>
      </button>
      {photos.length > 1 ? (
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {photos.map((photo, photoIndex) => (
            <button key={`${photo}-${photoIndex}`} type="button" onClick={() => setIndex(photoIndex)} aria-label={`Фото ${photoIndex + 1}`} className={`relative h-16 w-20 shrink-0 overflow-hidden rounded-lg border ${photoIndex === index ? 'border-ink' : 'border-line'}`}>
              {photo ? <Image src={resolveMedia(photo)} alt="" fill sizes="80px" unoptimized={resolveMedia(photo).startsWith('/uploads/')} className="object-cover" /> : null}
            </button>
          ))}
        </div>
      ) : null}
      {open ? (
        <div className="fixed inset-0 z-50 flex flex-col bg-graphite/95 p-4 text-white" role="dialog" aria-modal="true" aria-label="Галерея">
          <div className="flex justify-end">
            <button type="button" onClick={() => { setOpen(false); setZoom(false); }} className="grid h-11 w-11 place-items-center rounded-full bg-white/10" aria-label="Закрыть галерею">
              <X />
            </button>
          </div>
          <div className="flex flex-1 items-center justify-center gap-3 overflow-auto">
            {photos.length > 1 ? (
              <button type="button" className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white/10" aria-label="Предыдущее фото" onClick={() => setIndex((value) => (value - 1 + photos.length) % photos.length)}>
                <ChevronLeft />
              </button>
            ) : null}
            <button type="button" onClick={() => setZoom((value) => !value)} className="overflow-auto" aria-label={zoom ? 'Уменьшить' : 'Увеличить'}>
              {current ? (
                <Image src={resolveMedia(current)} alt={title} width={1600} height={1200} unoptimized={resolveMedia(current).startsWith('/uploads/')} className={`h-auto max-h-[78vh] w-auto max-w-[min(100%,1100px)] object-contain transition duration-300 ${zoom ? 'scale-150 cursor-zoom-out' : 'cursor-zoom-in'}`} />
              ) : null}
            </button>
            {photos.length > 1 ? (
              <button type="button" className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white/10" aria-label="Следующее фото" onClick={() => setIndex((value) => (value + 1) % photos.length)}>
                <ChevronRight />
              </button>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
