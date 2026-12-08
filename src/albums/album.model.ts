export interface Album {
  id: number;
  artistId: number;
  title: string;
  releaseYear?: number | null;
  coverUrl?: string | null;
  createdAt?: string;
}

export interface CreateAlbumInput {
  artistId: number;
  title: string;
  releaseYear?: number | null;
  coverUrl?: string | null;
}

export interface UpdateAlbumInput {
  artistId?: number;
  title?: string;
  releaseYear?: number | null;
  coverUrl?: string | null;
}