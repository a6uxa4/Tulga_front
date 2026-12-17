import { Container } from '@/components/layout/container';
import { CatalogSkeleton } from '@/components/ui/skeleton';

export default function Loading() {
  return (
    <Container className="py-10">
      <div className="h-10 w-64 animate-pulse rounded-xl bg-paper-deep" />
      <div className="mt-8">
        <CatalogSkeleton />
      </div>
    </Container>
  );
}
