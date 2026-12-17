export function resolveMedia(src: string): string {
  if (!src) return '';
  if (src.startsWith('http://') || src.startsWith('https://')) return src;
  const base = process.env.NEXT_PUBLIC_ASSET_URL || 'http://127.0.0.1:4000';
  return `${base}${src.startsWith('/') ? src : `/${src}`}`;
}

export function videoEmbed(url: string): { kind: 'youtube' | 'vimeo' | 'file' | 'link'; src: string } | null {
  if (!url) return null;
  if (url.startsWith('/uploads/') && url.endsWith('.pdf')) return { kind: 'link', src: url };
  try {
    const parsed = new URL(url, 'http://localhost');
    const host = parsed.hostname;
    if (host.includes('youtube.com')) {
      const id = parsed.searchParams.get('v');
      if (id && /^[\w-]{6,}$/.test(id)) return { kind: 'youtube', src: `https://www.youtube.com/embed/${id}` };
    }
    if (host === 'youtu.be') {
      const id = parsed.pathname.split('/').filter(Boolean)[0];
      if (id && /^[\w-]{6,}$/.test(id)) return { kind: 'youtube', src: `https://www.youtube.com/embed/${id}` };
    }
    if (host.includes('vimeo.com')) {
      const id = parsed.pathname.split('/').filter(Boolean).pop();
      if (id && /^\d+$/.test(id)) return { kind: 'vimeo', src: `https://player.vimeo.com/video/${id}` };
    }
    if (parsed.pathname.toLowerCase().endsWith('.mp4')) return { kind: 'file', src: url };
    if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('/uploads/')) return { kind: 'link', src: url };
    return null;
  } catch {
    return null;
  }
}
