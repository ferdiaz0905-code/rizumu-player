import request from 'supertest';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../../src/app/create-app.ts';
import { createPool } from '../../src/shared/db.ts';

const pool = createPool(process.env.TEST_DATABASE_URL!);
const app = createApp({ pool });

async function createArtist(name = ' Soda Stereo ', genre = 'Rock') {
  const res = await pool.query<{ id: number }>(
    'INSERT INTO artists (name, genre) VALUES ($1, $2) RETURNING id',
    [name, genre],
  );
  return res.rows[0]!.id;
}

beforeEach(async () => {
  await pool.query(`
    DO $$
    BEGIN
      IF to_regclass('public.play_history') IS NOT NULL THEN
        TRUNCATE TABLE play_history, playlist_songs, playlists, songs, albums, artists RESTART IDENTITY CASCADE;
      END IF;
    END
    $$;
  `);
});

afterAll(async () => {
  await pool.end();
});

describe('API /api/songs', () => {
  it('crea una canción con POST y la lista con GET', async () => {
    const artistId = await createArtist();

    const created = await request(app)
      .post('/api/songs')
      .send({
        artistId,
        title: 'De Música Ligera',
        durationSeconds: 212,
        audioUrl: '/audio/musica-ligera.mp3',
        genre: 'Rock',
      });

    expect(created.status).toBe(201);
    expect(created.body).toMatchObject({
      artistId,
      title: 'De Música Ligera',
      durationSeconds: 212,
      audioUrl: '/audio/musica-ligera.mp3',
      genre: 'Rock',
      playCount: 0,
    });
    expect(typeof created.body.id).toBe('number');

    const listed = await request(app).get('/api/songs');
    expect(listed.status).toBe(200);
    expect(listed.body).toHaveLength(1);
    expect(listed.body[0]!.id).toBe(created.body.id);
  });

  it('filtra canciones por título o género en GET /api/songs', async () => {
    const artistId = await createArtist();

    await request(app).post('/api/songs').send({
      artistId,
      title: 'Persiana Americana',
      durationSeconds: 292,
      audioUrl: '/audio/persiana.mp3',
      genre: 'Rock',
    });

    await request(app).post('/api/songs').send({
      artistId,
      title: 'Ella Usó Mi Cabeza Como un Revólver',
      durationSeconds: 270,
      audioUrl: '/audio/ella-uso.mp3',
      genre: 'Pop',
    });

    const filtered = await request(app).get('/api/songs').query({ q: 'persiana', genre: 'Rock' });
    expect(filtered.status).toBe(200);
    expect(filtered.body).toHaveLength(1);
    expect(filtered.body[0]!.title).toBe('Persiana Americana');
  });

  it('actualiza una canción existente con PATCH /api/songs/:id y devuelve 404 si no existe', async () => {
    const artistId = await createArtist();

    const created = await request(app)
      .post('/api/songs')
      .send({
        artistId,
        title: 'Prófugos',
        durationSeconds: 315,
        audioUrl: '/audio/profugos.mp3',
        genre: 'Rock',
      });

    const updated = await request(app)
      .patch(`/api/songs/${created.body.id}`)
      .send({ title: 'Prófugos (Remaster)', durationSeconds: 318 });

    expect(updated.status).toBe(200);
    expect(updated.body.title).toBe('Prófugos (Remaster)');
    expect(updated.body.durationSeconds).toBe(318);

    const missing = await request(app).patch('/api/songs/999999').send({ title: 'No existe' });
    expect(missing.status).toBe(404);
  });

  it('elimina una canción existente con DELETE /api/songs/:id y devuelve 404 si no existe', async () => {
    const artistId = await createArtist();

    const created = await request(app)
      .post('/api/songs')
      .send({
        artistId,
        title: 'Signos',
        durationSeconds: 314,
        audioUrl: '/audio/signos.mp3',
      });

    const deleted = await request(app).delete(`/api/songs/${created.body.id}`);
    expect(deleted.status).toBe(204);

    const secondDelete = await request(app).delete(`/api/songs/${created.body.id}`);
    expect(secondDelete.status).toBe(404);
  });

  it('devuelve 400 cuando faltan datos obligatorios o el artista no existe', async () => {
    const invalidBody = await request(app).post('/api/songs').send({ title: '' });
    expect(invalidBody.status).toBe(400);

    const unknownArtist = await request(app).post('/api/songs').send({
      artistId: 999999,
      title: 'Sin artista',
      durationSeconds: 180,
      audioUrl: '/audio/test.mp3',
    });
    expect(unknownArtist.status).toBe(400);
  });
});