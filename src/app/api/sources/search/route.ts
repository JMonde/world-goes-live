import { NextResponse } from 'next/server';
import { searchAllSources, searchAggregated } from '@/lib/sources';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const query = searchParams.get('q') || '';
    const sourcesParam = searchParams.get('sources');
    const mode = searchParams.get('mode') || 'aggregated';

    if (!query) {
      return NextResponse.json({ error: 'Query parameter "q" is required' }, { status: 400 });
    }

    const sources = sourcesParam ? sourcesParam.split(',') : undefined;

    if (mode === 'by_source') {
      const results = await searchAllSources({ query, sources });
      return NextResponse.json({ results });
    }

    const items = await searchAggregated({ query, sources });
    return NextResponse.json({ items, total: items.length });
  } catch {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
