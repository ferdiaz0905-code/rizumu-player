export interface Album {
    id: number;
    title: string;
    releaseYear?: number | null;
    artistId: number;
}