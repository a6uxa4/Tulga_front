import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="grid min-h-screen place-items-center bg-paper px-6">
      <div className="max-w-md text-center">
        <p className="text-xs uppercase tracking-[0.18em] text-copper">404</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight">Страница не найдена</h1>
        <p className="mt-3 text-muted">Возможно, товар снят с публикации или адрес изменился.</p>
        <Link href="/catalog" className="mt-6 inline-flex h-12 items-center rounded-full bg-graphite px-5 text-sm font-medium text-white">
          Перейти в каталог
        </Link>
      </div>
    </div>
  );
}
