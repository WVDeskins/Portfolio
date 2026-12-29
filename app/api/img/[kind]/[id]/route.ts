import { getImageUrl } from '@/lib/notion';

// Notion's file links expire after ~1 hour. This route looks up a fresh link,
// streams the image, and lets Vercel's CDN cache the result for a week.
export async function GET(_req: Request, { params }: { params: { kind: string; id: string } }) {
  const { kind, id } = params;
  if ((kind !== 'cover' && kind !== 'block' && kind !== 'video') || !/^[0-9a-f-]{32,36}$/i.test(id)) {
    return new Response('Not found', { status: 404 });
  }
  try {
    const url = await getImageUrl(kind, id);
    if (!url) return new Response('Not found', { status: 404 });
    // Browsers fetch video in pieces, so send them to Notion's fresh link instead of streaming it
    if (kind === 'video') return new Response(null, { status: 302, headers: { Location: url, 'Cache-Control': 'no-store' } });
    const res = await fetch(url, { cache: 'no-store' });
    if (!res.ok || !res.body) return new Response('Image unavailable', { status: 502 });
    return new Response(res.body, {
      headers: {
        'Content-Type': res.headers.get('content-type') ?? 'image/jpeg',
        'Cache-Control': 'public, max-age=3600, s-maxage=604800, stale-while-revalidate=86400',
      },
    });
  } catch {
    return new Response('Image unavailable', { status: 502 });
  }
}
