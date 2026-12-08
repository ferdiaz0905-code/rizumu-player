import type { Pool } from '../shared/db.ts';
import type { CreateSongInput, Song, SongFilters, UpdateSongInput } from './song.model.ts';

interface SongRow {
  id: number;
  artist_id: number;
  album_id: number | null;
  title: string;
  duration_seconds: number;
  audio_url: string;
  genre: string | null;
  play_count: number;
  created_at: Date | string;
}

function mapRowToSong(row: SongRow): Song {
  return {
    id: row.id,
    artistId: row.artist_id,
    albumId: row.album_id,
    title: row.title,
    durationSeconds: row.duration_seconds,
    audioUrl: row.audio_url,
    genre: row.genre,
    playCount: row.play_count,
    createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : String(row.created_at),
  };
}

const SONG_COLUMNS = `
  id,
  artist_id,
  album_id,
  title,
  duration_seconds,
  audio_url,
  genre,
  play_count,
  created_at
`;

export async function listSongs(pool: Pool, filters: SongFilters = {}): Promise<Song[]> {
  const conditions: string[] = [];
  const params: unknown[] = [];

  if (filters.q && filters.q.trim().length > 0) {
    params.push(`%${filters.q.trim()}%`);
    conditions.push(`title ILIKE $${params.length}`);
  }

  if (filters.genre && filters.genre.trim().length > 0) {
    params.push(filters.genre.trim());
    conditions.push(`genre ILIKE $${params.length}`);
  }

  if (typeof filters.artistId === 'number') {
    params.push(filters.artistId);
    conditions.push(`artist_id = $${params.length}`);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const sql = `
    SELECT ${SONG_COLUMNS}
    FROM songs
    ${whereClause}
    ORDER BY id ASC
  `;

  const result = await pool.query<SongRow>(sql, params);
  return result.rows.map(mapRowToSong);
}

export async function createSong(pool: Pool, input: CreateSongInput): Promise<Song> {
  const sql = `
    INSERT INTO songs (artist_id, album_id, title, duration_seconds, audio_url, genre)
    VALUES ($1, $2, $3, $4, $5, $6)
    RETURNING ${SONG_COLUMNS}
  `;
  const params = [
    input.artistId,
    input.albumId ?? null,
    input.title.trim(),
    input.durationSeconds,
    input.audioUrl.trim(),
    input.genre ? input.genre.trim() : null,
  ];

  const result = await pool.query<SongRow>(sql, params);
  return mapRowToSong(result.rows[0]!);
}

export async function updateSong(pool: Pool, id: number, input: UpdateSongInput): Promise<Song | null> {
  const updates: string[] = [];
  const params: unknown[] = [];

  if (input.artistId !== undefined) {
    params.push(input.artistId);
    updates.push(`artist_id = $${params.length}`);
  }
  if (input.albumId !== undefined) {
    params.push(input.albumId);
    updates.push(`album_id = $${params.length}`);
  }
  if (input.title !== undefined) {
    params.push(input.title.trim());
    updates.push(`title = $${params.length}`);
  }
  if (input.durationSeconds !== undefined) {
    params.push(input.durationSeconds);
    updates.push(`duration_seconds = $${params.length}`);
  }
  if (input.audioUrl !== undefined) {
    params.push(input.audioUrl.trim());
    updates.push(`audio_url = $${params.length}`);
  }
  if (input.genre !== undefined) {
    params.push(input.genre ? input.genre.trim() : null);
    updates.push(`genre = $${params.length}`);
  }

  if (updates.length === 0) {
    const existing = await pool.query<SongRow>(`SELECT ${SONG_COLUMNS} FROM songs WHERE id = $1`, [id]);
    return existing.rows[0] ? mapRowToSong(existing.rows[0]) : null;
  }

  params.push(id);
  const sql = `
    UPDATE songs
    SET ${updates.join(', ')}
    WHERE id = $${params.length}
    RETURNING ${SONG_COLUMNS}
  `;

  const result = await pool.query<SongRow>(sql, params);
  return result.rows[0] ? mapRowToSong(result.rows[0]) : null;
}

export async function deleteSong(pool: Pool, id: number): Promise<boolean> {
  const result = await pool.query('DELETE FROM songs WHERE id = $1', [id]);
  return (result.rowCount ?? 0) > 0;
}