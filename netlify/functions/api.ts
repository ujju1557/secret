import serverless from 'serverless-http';
import { app } from '../../server.ts';
import { flushStore, hydrateStore } from '../../server/store.ts';

const serverlessHandler = serverless(app);

export const handler = async (event: Record<string, unknown>, context: Record<string, unknown>) => {
  // Normalize Netlify redirect path so Express always receives "/api/..."
  const rawPath = typeof event.path === 'string' ? event.path : '';
  const normalizedPath = rawPath.startsWith('/.netlify/functions/api')
    ? `/api${rawPath.slice('/.netlify/functions/api'.length)}`
    : rawPath.startsWith('/api')
      ? rawPath
      : `/api${rawPath.startsWith('/') ? rawPath : `/${rawPath}`}`;

  const normalizedEvent = {
    ...event,
    path: normalizedPath,
  };

  await hydrateStore();
  const response = await serverlessHandler(normalizedEvent as never, context as never);
  await flushStore();
  return response;
};
