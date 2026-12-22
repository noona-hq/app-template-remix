import { createRequire } from 'node:module';

// remix-serve logs every request with its own copy of morgan. Leave out the query string: it holds id_token and OAuth codes.
const require = createRequire(import.meta.url);
const morgan = createRequire(require.resolve('@remix-run/serve/package.json'))('morgan');
morgan.token('url', (req) => (req.originalUrl || req.url).split('?')[0]);
