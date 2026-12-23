import { revalidatePath } from 'next/cache';

// Publish Notion changes right away:
//   https://willdeskins.com/api/revalidate?secret=YOUR_REVALIDATE_SECRET
// Open it in a browser, bookmark it, or call it from a Notion "Send webhook" automation.
async function handle(req: Request) {
  const secret = new URL(req.url).searchParams.get('secret');
  if (!process.env.REVALIDATE_SECRET || secret !== process.env.REVALIDATE_SECRET) {
    return Response.json({ ok: false, error: 'Bad secret' }, { status: 401 });
  }
  revalidatePath('/', 'layout'); // home page and every project page
  return Response.json({ ok: true, revalidated: new Date().toISOString() });
}

export const GET = handle;
export const POST = handle;
