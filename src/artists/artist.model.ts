export interface Artist {
  id: number;
  name: string;
  genre?: string | null;
  country?: string | null;
  createdAt?: string;
}

export interface CreateArtistInput {
  name: string;
  genre?: string | null;
  country?: string | null;
}

export interface UpdateArtistInput {
  name?: string;
  genre?: string | null;
  country?: string | null;
}