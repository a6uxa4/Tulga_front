'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { useToasts } from '@/store/toast';

export function Toaster() {
  const toasts = useToasts((state) => state.toasts);
  const dismiss = useToasts((state) => state.dismiss);
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-4 z-[60] flex flex-col items-center gap-2 px-4 sm:items-end sm:px-6">
      <AnimatePresence>
        {toasts.map((item) => (
          <motion.button
            key={item.id}
            type="button"
            onClick={() => dismiss(item.id)}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className={`pointer-events-auto w-full max-w-sm rounded-2xl px-4 py-3 text-left text-sm shadow-card ${
              item.tone === 'error' ? 'bg-[#3A2422] text-white' : item.tone === 'success' ? 'bg-graphite text-white' : 'bg-white text-ink'
            }`}
          >
            {item.title}
          </motion.button>
        ))}
      </AnimatePresence>
    </div>
  );
}
