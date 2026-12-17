import { ButtonLink } from './button';

export function EmptyState({ title, text, href, action }: { title: string; text: string; href?: string; action?: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-line bg-white px-6 py-16 text-center">
      <h2 className="text-2xl font-semibold tracking-tight">{title}</h2>
      <p className="mx-auto mt-3 max-w-md text-muted">{text}</p>
      {href && action ? (
        <div className="mt-6">
          <ButtonLink href={href} variant="secondary">
            {action}
          </ButtonLink>
        </div>
      ) : null}
    </div>
  );
}
