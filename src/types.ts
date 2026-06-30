export interface Movie {
  id: string;
  title: string;
  posterPath: string;
  year: number;
  genre: string[];
}

export type CollectionState = 'owned' | 'wanted' | 'none';

export interface MovieState {
  movieId: string;
  state: CollectionState;
}
