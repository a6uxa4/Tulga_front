'use client';

import { useState } from 'react';
import Image from 'next/image';
import { cn } from '@/lib/cn';
import { resolveMedia } from '@/lib/media';

export function Media({
  src,
  alt,
  className,
  sizes,
  priority = false,
}: {
  src: string;
  alt: string;
  className?: string;
  sizes: string;
  priority?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return <div className={cn('h-full w-full bg-paper-deep', className)} role="img" aria-label={alt} />;
  }
  const resolved = resolveMedia(src);
  return (
    <Image
      src={resolved}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      unoptimized={resolved.startsWith('/uploads/')}
      className={cn('object-cover', className)}
      onError={() => setFailed(true)}
    />
  );
}
