'use client';

export default function ShopError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="mx-auto max-w-lg px-4 py-24 text-center">
      <h1 className="text-3xl font-semibold tracking-tight">Не удалось открыть страницу</h1>
      <p className="mt-3 text-muted">Проверьте соединение и попробуйте ещё раз.</p>
      {process.env.NODE_ENV === 'development' ? <p className="mt-2 text-xs text-muted">{error.message}</p> : null}
      <button type="button" onClick={reset} className="mt-6 h-12 rounded-full bg-graphite px-5 text-sm font-medium text-white">
        Повторить
      </button>
    </div>
  );
}
