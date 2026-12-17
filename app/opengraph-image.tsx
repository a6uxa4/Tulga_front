import { ImageResponse } from 'next/og';

export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div style={{ display: 'flex', width: '100%', height: '100%', background: '#171716', color: '#F4F2ED', padding: '72px', flexDirection: 'column', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', fontSize: 28, letterSpacing: 8, color: '#C56A32' }}>TULGA</div>
        <div style={{ display: 'flex', width: 180, height: 6, background: '#C56A32' }} />
      </div>
    ),
    size,
  );
}
