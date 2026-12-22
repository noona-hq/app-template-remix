import morgan from 'morgan';

// remix-serve logs every request with morgan. Leave out the query string: it holds id_token and OAuth codes.
morgan.token('url', (req) => (req.originalUrl || req.url).split('?')[0]);
