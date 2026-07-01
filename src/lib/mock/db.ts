import { MOCK_USERS, MOCK_HOTSPOTS, MOCK_CONTENT, MOCK_SAVED_LOCATIONS, MOCK_MODERATION_QUEUE, MOCK_HOTSPOT_CONTENT } from './data';

const TABLES: Record<string, any[]> = {
  users: MOCK_USERS as any,
  hotspots: MOCK_HOTSPOTS as any,
  content_items: MOCK_CONTENT as any,
  saved_locations: MOCK_SAVED_LOCATIONS as any,
  moderation_queue: MOCK_MODERATION_QUEUE as any,
  hotspot_content: MOCK_HOTSPOT_CONTENT as any,
};

function clone<T>(x: T): T { return JSON.parse(JSON.stringify(x)); }

function makeQuery(table: string, rows: any[]): any {
  let filtered = [...rows];
  let singleMode = false;
  let rangeFrom = 0;
  let rangeTo = Infinity;
  let orderCol: string | null = null;
  let orderAsc = true;

  function exec() {
    if (orderCol) {
      filtered.sort((a, b) => {
        const va = a[orderCol!], vb = b[orderCol!];
        if (va == null) return 1; if (vb == null) return -1;
        return orderAsc ? (va > vb ? 1 : -1) : (va < vb ? 1 : -1);
      });
    }
    let result = filtered.slice(rangeFrom, rangeTo + 1);

    if (singleMode) {
      return { data: clone(result[0] ?? null), error: null };
    }

    if (table === 'hotspot_content') {
      result = result.map((r: any) => {
        const item = TABLES.content_items.find((c: any) => c.id === r.content_id);
        return { content_items: item ? clone(item) : null };
      });
    }

    return { data: clone(result), error: null };
  }

  const ops: any = {
    select: () => ops,
    eq(col: string, val: unknown) {
      filtered = filtered.filter((r) => r[col] === val);
      return ops;
    },
    order(col: string, opts?: { ascending?: boolean }) {
      orderCol = col; orderAsc = opts?.ascending ?? true;
      return ops;
    },
    limit(n: number) { filtered = filtered.slice(0, n); return ops; },
    range(from: number, to: number) { rangeFrom = from; rangeTo = to; return ops; },
    gt(col: string, val: unknown) { filtered = filtered.filter((r) => r[col] > val); return ops; },
    textSearch(col: string, q: string) {
      const lower = q.toLowerCase();
      filtered = filtered.filter((r) => {
        const val = r[col];
        if (!val) return false;
        if (Array.isArray(val)) return val.some((v: string) => v.toLowerCase().includes(lower));
        return String(val).toLowerCase().includes(lower);
      });
      return ops;
    },
    single() { singleMode = true; return ops; },
    then(resolve: (val: { data: any; error: null }) => any) {
      return Promise.resolve(exec()).then(resolve);
    },
  };
  return ops;
}

export class MockSupabaseClient {
  private authListeners: Array<(event: string, session: any) => void> = [];
  private _session: any = null;

  auth = {
    getSession: async () => {
      return { data: { session: this._session }, error: null };
    },
    setSession: async ({ access_token }: { access_token: string; refresh_token?: string }) => {
      const prefix = 'mock-token-';
      const uid = access_token.startsWith(prefix) ? access_token.slice(prefix.length) : access_token;
      const user = MOCK_USERS.find((u) => u.id === uid);
      if (user) {
        this._session = { user: { id: user.id, email: user.email }, access_token, refresh_token: 'mock-refresh' };
        this.notify('SIGNED_IN', this._session);
      }
      return { data: { session: this._session }, error: null };
    },
    signInWithPassword: async ({ email, password }: { email: string; password: string }) => {
      await new Promise((r) => setTimeout(r, 200));
      const user = MOCK_USERS.find((u) => u.email === email);
      if (!user) return { data: { user: null, session: null }, error: { message: 'Invalid login credentials', status: 400 } as any };
      this._session = { user: { id: user.id, email: user.email }, access_token: `mock-token-${user.id}`, refresh_token: 'mock-refresh' };
      this.notify('SIGNED_IN', this._session);
      return { data: { user: this._session.user, session: this._session }, error: null };
    },
    signUp: async ({ email, password }: { email: string; password: string }) => {
      await new Promise((r) => setTimeout(r, 200));
      const id = `mock-user-${Date.now()}`;
      return { data: { user: { id, email, aud: 'authenticated' }, session: null }, error: null };
    },
    signOut: async () => {
      this._session = null;
      this.notify('SIGNED_OUT', null);
      return { error: null };
    },
    signInWithOAuth: async () => {
      const user = MOCK_USERS[0];
      this._session = { user: { id: user.id, email: user.email }, access_token: `mock-token-${user.id}`, refresh_token: 'mock-refresh' };
      this.notify('SIGNED_IN', this._session);
      return { data: { url: 'http://localhost:3000/auth/callback?code=mock' }, error: null };
    },
    exchangeCodeForSession: async () => {
      const user = MOCK_USERS[0];
      this._session = { user: { id: user.id, email: user.email }, access_token: `mock-token-${user.id}`, refresh_token: 'mock-refresh' };
      this.notify('SIGNED_IN', this._session);
      return { data: { session: this._session }, error: null };
    },
    onAuthStateChange: (cb: (event: string, session: any) => void) => {
      this.authListeners.push(cb);
      if (this._session) cb('SIGNED_IN', this._session);
      return { data: { subscription: { unsubscribe: () => { this.authListeners = []; } } } };
    },
  };

  from(table: string) {
    return makeQuery(table, TABLES[table] || []);
  }

  rpc(fn: string, params: Record<string, unknown>) {
    if (fn === 'nearby_hotspots') {
      const lat = params.lat as number;
      const lng = params.lng as number;
      const radius = (params.radius_meters as number) || 5000;
      let result = TABLES.hotspots
        .filter((h: any) => {
          const dlat = h.geo_center.lat - lat;
          const dlng = h.geo_center.lng - lng;
          const dist = Math.sqrt(dlat * dlat + dlng * dlng) * 111320;
          return dist <= radius;
        })
        .sort((a: any, b: any) => b.activity_score - a.activity_score)
        .slice(0, 20);
      if (result.length === 0) {
        result = [...TABLES.hotspots].sort((a: any, b: any) => b.activity_score - a.activity_score).slice(0, 20);
      }
      return { data: clone(result), error: null };
    }
    return { data: null, error: { message: `Unknown RPC: ${fn}` } };
  }

  private notify(event: string, session: any) {
    this.authListeners.forEach((cb) => cb(event, session));
  }
}
