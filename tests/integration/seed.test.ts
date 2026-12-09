import { execFileSync } from 'node:child_process';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createPool } from '../../src/shared/db.ts';

const testDbUrl = process.env.TEST_DATABASE_URL!;
const pool = createPool(testDbUrl);

beforeAll(() => {
  execFileSync(process.execPath, ['db/migrate.ts'], {
    env: { ...process.env, DATABASE_URL: testDbUrl },
    stdio: 'pipe',
  });
});

afterAll(async () => {
  await pool.end();
});

describe('db/seed.ts', () => {
  it('puebla las 6 tablas con 10.000 canciones y es reproducible al ejecutarse dos veces', async () => {
    const env = { ...process.env, DATABASE_URL: testDbUrl };

    execFileSync(process.execPath, ['db/seed.ts'], { env, stdio: 'pipe' });
    execFileSync(process.execPath, ['db/seed.ts'], { env, stdio: 'pipe' });

    const [artists, albums, songs, playlists, playlistSongs, history] = await Promise.all([
      pool.query<{ count: string }>('SELECT COUNT(*) AS count FROM artists'),
      pool.query<{ count: string }>('SELECT COUNT(*) AS count FROM albums'),
      pool.query<{ count: string }>('SELECT COUNT(*) AS count FROM songs'),
      pool.query<{ count: string }>('SELECT COUNT(*) AS count FROM playlists'),
      pool.query<{ count: string }>('SELECT COUNT(*) AS count FROM playlist_songs'),
      pool.query<{ count: string }>('SELECT COUNT(*) AS count FROM play_history'),
    ]);

    expect(Number(artists.rows[0]?.count)).toBe(20);
    expect(Number(albums.rows[0]?.count)).toBe(50);
    expect(Number(songs.rows[0]?.count)).toBe(10_000);
    expect(Number(playlists.rows[0]?.count)).toBe(25);
    expect(Number(playlistSongs.rows[0]?.count)).toBe(500);
    expect(Number(history.rows[0]?.count)).toBe(1_000);
  });
});