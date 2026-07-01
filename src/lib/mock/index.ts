import { MockSupabaseClient } from './db';

export function isMockMode(): boolean {
  if (typeof window !== 'undefined') {
    const isLocal =
      window.location.hostname === 'localhost' ||
      window.location.hostname === '127.0.0.1' ||
      window.location.hostname.startsWith('192.168.');
    if (!isLocal) return false;
  }
  return (
    process.env.NEXT_PUBLIC_USE_MOCK === 'true' ||
    process.env.NEXT_PUBLIC_USE_MOCK === '1'
  );
}

let mockClient: MockSupabaseClient | null = null;

export function getMockClient(): MockSupabaseClient {
  if (!mockClient) mockClient = new MockSupabaseClient();
  return mockClient;
}

let serverMockClient: MockSupabaseClient | null = null;

export function getMockServerClient(): MockSupabaseClient {
  if (!serverMockClient) serverMockClient = new MockSupabaseClient();
  return serverMockClient;
}

export { MockSupabaseClient } from './db';
export * from './data';
