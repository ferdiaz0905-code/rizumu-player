export interface PlaylistSongItem {
  playlistId: number;
  songId: number;
  position: number;
  addedAt?: string;
}

export interface Playlist {
  id: number;
  name: string;
  description?: string | null;
  isPublic: boolean;
  createdAt?: string;
  songIds?: number[];
}

export interface CreatePlaylistInput {
  name: string;
  description?: string | null;
  isPublic?: boolean;
}

export interface UpdatePlaylistInput {
  name?: string;
  description?: string | null;
  isPublic?: boolean;
}