// Base dédiée aux tests e2e, pour ne jamais toucher à dev.db.
process.env.DATABASE_URL = 'file:./test.db';
