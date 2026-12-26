import type { MetadataReference, Plan, Profile, TitleDetail, User } from "@/utils/api/client";

// Static content that lets the screens render without a backend.
// Delete this file once utils/api/client.ts talks to a real one.

export const placeholderUser: User = {
  id: "placeholder-user",
  name: "Demo User",
  email: "demo@example.com",
  role: "admin",
};

export const placeholderProfiles: Profile[] = [
  { id: "placeholder-profile", name: "Demo User", avatar: null, is_kids: false },
];

export const placeholderPlans: Plan[] = [
  { id: 1, code: "basic", name: "Basic", price: 11900, currency: "MXN", quality: "720p", max_streams: 1 },
  { id: 2, code: "standard", name: "Standard", price: 24900, currency: "MXN", quality: "1080p", max_streams: 2 },
  { id: 3, code: "premium", name: "Premium", price: 32900, currency: "MXN", quality: "4K + HDR", max_streams: 4 },
];

export const placeholderGenres: MetadataReference[] = [
  { id: 1, name: "Drama" },
  { id: 2, name: "Horror" },
  { id: 3, name: "Animation" },
];

export const placeholderActors: MetadataReference[] = [
  { id: 1, name: "Placeholder Actor One" },
  { id: 2, name: "Placeholder Actor Two" },
];

const description = "Placeholder description. Real metadata will come from the backend.";

function movie(id: number, title: string, thumbnail: string, genre: string): TitleDetail {
  return {
    id, title_id: id, movie_id: id, title, content_type: "Movie", thumbnail_url: `/home/${thumbnail}`,
    description, year_released: 2025, duration: 120, published: true,
    asset_id: null, genres: [genre], actors: ["Placeholder Actor One"],
  };
}

function series(id: number, title: string, thumbnail: string, genre: string): TitleDetail {
  return {
    id, title_id: id, series_id: id, title, content_type: "TV Show", thumbnail_url: `/home/${thumbnail}`,
    description, year_released: 2025, published: true,
    asset_id: null, genres: [genre], actors: ["Placeholder Actor Two"],
    seasons: [{
      id: id * 10, season_number: 1,
      episodes: [1, 2, 3].map((number) => ({
        id: id * 100 + number, episode_number: number, title: `Episode ${number}`,
        description, duration: 45, asset_id: null,
      })),
    }],
  };
}

export const placeholderTitles: TitleDetail[] = [
  // The one title marked as ready, so the Play buttons and /watch can be reached.
  { ...movie(1, "Frankenstein", "frankenstin.webp", "Horror"), asset_id: "placeholder", asset_status: "ready" },
  movie(2, "KPop Demon Hunters", "kpop.webp", "Animation"),
  movie(3, "Troll 2", "troll2.webp", "Horror"),
  movie(4, "It", "it.webp", "Horror"),
  series(5, "Stranger Things", "stranger_things.webp", "Drama"),
  series(6, "Wednesday", "wednesday.webp", "Drama"),
  series(7, "The Believers", "the_believers.webp", "Drama"),
  series(8, "Mariposa de Barrio", "mariposa_de_barrio.webp", "Drama"),
];
