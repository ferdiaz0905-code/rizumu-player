// Datos de prueba (historia H10.3). Ejecuta: npm run seed
//
// Puebla las 6 tablas de Rizumu Player de forma reproducible (idempotente)
// e inserta 10.000 canciones con generate_series para validar rendimiento.
import pg from 'pg';

const url = process.env.DATABASE_URL;
if (!url) {
  console.error('Falta DATABASE_URL. Copia .env.example a .env.');
  process.exit(1);
}

const TOTAL_ARTISTS = 20;
const TOTAL_ALBUMS = 50;
const TOTAL_SONGS = 10_000;
const TOTAL_PLAYLISTS = 25;
const SONGS_PER_PLAYLIST = 20;
const TOTAL_HISTORY = 1_000;

const client = new pg.Client({ connectionString: url });
await client.connect();

try {
  await client.query('BEGIN');

  await client.query(
    'TRUNCATE TABLE play_history, playlist_songs, playlists, songs, albums, artists RESTART IDENTITY CASCADE',
  );

  // 1. Artistas
  await client.query(
    `INSERT INTO artists (name, genre, country, created_at)
     SELECT
       'Artista Rizumu ' || n,
       (ARRAY['Synthwave', 'Lo-Fi', 'Indie Rock', 'Jazz', 'Electrónica', 'Pop'])[1 + (n % 6)],
       (ARRAY['Venezuela', 'Japón', 'México', 'España', 'Argentina', 'Colombia'])[1 + (n % 6)],
       now() - (n || ' days')::interval
     FROM generate_series(1, $1::int) AS n`,
    [TOTAL_ARTISTS],
  );

  // 2. Álbumes
  await client.query(
    `INSERT INTO albums (artist_id, title, release_year, cover_url, created_at)
     SELECT
       1 + ((n - 1) % $2::int),
       'Álbum Volumen ' || n,
       2000 + (n % 26),
       'https://picsum.photos/seed/rizumu-album-' || n || '/400/400',
       now() - (n || ' hours')::interval
     FROM generate_series(1, $1::int) AS n`,
    [TOTAL_ALBUMS, TOTAL_ARTISTS],
  );

  // 3. Canciones (10.000 registros para pruebas de carga y catálogo)
  await client.query(
    `INSERT INTO songs (artist_id, album_id, title, duration_seconds, audio_url, genre, play_count, created_at)
     SELECT
       1 + ((n - 1) % $2::int),
       CASE WHEN n % 10 = 0 THEN NULL ELSE 1 + ((n - 1) % $3::int) END,
       'Pista #' || n || ' · Ritmo ' || (1 + (n % 12)),
       120 + (n % 240),
       'https://example.com/audio/track-' || n || '.mp3',
       (ARRAY['Synthwave', 'Lo-Fi', 'Indie Rock', 'Jazz', 'Electrónica', 'Pop'])[1 + (n % 6)],
       (n * 7) % 5000,
       now() - (n || ' minutes')::interval
     FROM generate_series(1, $1::int) AS n`,
    [TOTAL_SONGS, TOTAL_ARTISTS, TOTAL_ALBUMS],
  );

  // 4. Listas de reproducción
  await client.query(
    `INSERT INTO playlists (name, description, is_public, created_at)
     SELECT
       'Mix Rizumu #' || n,
       'Lista de reproducción curada número ' || n || ' para sesiones de enfoque y música.',
       n % 4 <> 0,
       now() - (n || ' hours')::interval
     FROM generate_series(1, $1::int) AS n`,
    [TOTAL_PLAYLISTS],
  );

  // 5. Relación N:M playlist_songs (sin repetir song_id ni position dentro de cada playlist)
  await client.query(
    `INSERT INTO playlist_songs (playlist_id, song_id, position, added_at)
     SELECT
       p.n AS playlist_id,
       1 + (((p.n * 37) + s.pos) % $3::int) AS song_id,
       s.pos AS position,
       now() - (s.pos || ' minutes')::interval
     FROM generate_series(1, $1::int) AS p(n)
     CROSS JOIN generate_series(0, $2::int - 1) AS s(pos)`,
    [TOTAL_PLAYLISTS, SONGS_PER_PLAYLIST, TOTAL_SONGS],
  );

  // 6. Historial de reproducción
  await client.query(
    `INSERT INTO play_history (song_id, played_at)
     SELECT
       1 + ((n * 13) % $2::int),
       now() - (n || ' minutes')::interval
     FROM generate_series(1, $1::int) AS n`,
    [TOTAL_HISTORY, TOTAL_SONGS],
  );

  await client.query('COMMIT');
  console.log(
    `Seed completado: ${TOTAL_ARTISTS} artistas, ${TOTAL_ALBUMS} álbumes, ${TOTAL_SONGS.toLocaleString('es-VE')} canciones, ${TOTAL_PLAYLISTS} playlists.`,
  );
} catch (error) {
  await client.query('ROLLBACK');
  console.error('No se pudieron cargar los datos de prueba:', (error as Error).message);
  process.exitCode = 1;
} finally {
  await client.end();
}