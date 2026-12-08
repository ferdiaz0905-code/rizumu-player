import request from 'supertest';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../../src/app/create-app.ts';
import { createPool } from '../../src/shared/db.ts';

const pool = createPool(process.env.TEST_DATABASE_URL!);
const app = createApp({ pool });

beforeEach(async () => {
  await pool.query(
    'TRUNCATE TABLE play_history, playlist_songs, playlists, songs, albums, artists RESTART IDENTITY CASCADE',
  );
});

afterAll(async () => {
  await pool.end();
});

describe('API /api/health', () => {
  it('responde status ok con conexión a PostgreSQL', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });
});