export interface Song {
  id: number;
  artistId: number;
  albumId?: number | null;
  title: string;
  durationSeconds: number;
  audioUrl: string;
  genre?: string | null;
  playCount: number;
  createdAt?: string;
}

export interface SongFilters {
  q?: string;
  genre?: string;
  artistId?: number;
}

export interface CreateSongInput {
  artistId: number;
  albumId?: number | null;
  title: string;
  durationSeconds: number;
  audioUrl: string;
  genre?: string | null;
}

export interface UpdateSongInput {
  artistId?: number;
  albumId?: number | null;
  title?: string;
  durationSeconds?: number;
  audioUrl?: string;
  genre?: string | null;
}