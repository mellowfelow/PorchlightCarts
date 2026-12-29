import { NextRequest, NextResponse } from 'next/server';
import { getBaseUrl } from '@/lib/site';

const INDEXNOW_KEY = process.env.INDEXNOW_KEY;

export async function POST(req: NextRequest) {
  if (!INDEXNOW_KEY) {
    return NextResponse.json({ error: 'IndexNow key not configured' }, { status: 500 });
  }

  const { urls } = (await req.json()) as { urls?: string[] };
  if (!urls?.length) {
    return NextResponse.json({ error: 'No urls provided' }, { status: 400 });
  }

  const host = new URL(getBaseUrl()).host;

  const res = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({
      host,
      key: INDEXNOW_KEY,
      keyLocation: `https://${host}/${INDEXNOW_KEY}.txt`,
      urlList: urls.map((u) => (u.startsWith('http') ? u : `https://${host}${u}`)),
    }),
  });

  return NextResponse.json({ ok: res.ok, status: res.status });
}
