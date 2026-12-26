import {
  placeholderActors,
  placeholderGenres,
  placeholderPlans,
  placeholderProfiles,
  placeholderTitles,
  placeholderUser,
} from "@/utils/placeholder-data";

// No backend is connected: nothing in this file touches the network.
// Reads return placeholder data and writes reject. To connect a backend,
// reimplement the functions below; every screen goes through them.

export type User = {
  id: string;
  name: string;
  email: string;
  role: "user" | "admin";
};

export type CatalogItem = {
  id: number;
  title_id?: number;
  movie_id?: number;
  series_id?: number;
  asset_id?: string | null;
  title?: string;
  content_type: string;
  thumbnail_url: string;
  description?: string;
  year_released?: number;
  asset_status?: "pending" | "processing" | "ready" | "failed";
  published?: boolean;
  progress_kind?: ProgressKind;
  progress_id?: number;
  current_time_seconds?: number;
};

export type HomeRow = {
  id: number | string;
  title: string;
  items: CatalogItem[];
};

export type Episode = {
  id?: number;
  episode_id?: number;
  episode_number?: number;
  episode?: number;
  title: string;
  description: string;
  duration?: number | string;
  thumbnail_url?: string;
  asset_id?: string | null;
  asset_status?: "pending" | "processing" | "ready" | "failed";
};

export type Season = {
  id?: number;
  season_id?: number;
  season_number?: number;
  number?: number;
  episodes: Episode[];
};

export type TitleDetail = CatalogItem & {
  genres?: string[];
  categories?: string[];
  actors?: string[];
  cast?: string[];
  director?: string;
  duration?: number | string;
  seasons?: Season[];
};

export type Profile = {
  id: string;
  name: string;
  avatar: string | null;
  is_kids: boolean;
};

export type ProgressKind = "movie" | "episode";

export type WatchProgress = {
  current_time_seconds: number;
  updated_at?: string;
};

export type AdminTitleInput = {
  title: string;
  description: string;
  director: string;
  year_released: number;
  duration?: number;
  number_of_seasons?: number;
  genre_ids?: number[];
  actor_ids?: number[];
  category_ids?: number[];
};

export type CreatedTitle = {
  id: number;
  title_id: number;
  genre_ids?: number[];
  actor_ids?: number[];
  category_ids?: number[];
};

export type MetadataReference = {
  id: number;
  name: string;
};

export type Plan = {
  id: number;
  code: string;
  name: string;
  price: number;
  currency: string;
  quality: string;
  max_streams: number;
};

export type DiscountPreview = {
  valid: boolean;
  subtotal: number;
  discount_amount: number;
  total: number;
  currency: string;
  reason?: string;
};

export type Payment = {
  id: string;
  plan_id: number;
  method: "card" | "oxxo";
  status: "pending" | "paid" | "expired" | "failed";
  subtotal: number;
  discount_amount: number;
  total: number;
  amount: number;
  currency: string;
  reference?: string;
  card_last4?: string;
  card_brand?: string;
  expires_at?: string;
  paid_at?: string;
  simulated: boolean;
  created_at: string;
};

export type CardPaymentInput = {
  plan_id: number;
  code?: string;
  card: { number: string; exp: string; cvv: string; name: string };
};

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function notConnected(): Promise<never> {
  throw new ApiError("No backend is connected yet.", 501);
}

const isMovie = (item: CatalogItem) => item.content_type === "Movie";

async function findTitle(id: number): Promise<TitleDetail> {
  const title = placeholderTitles.find((item) => titleId(item) === id);
  if (!title) throw new ApiError("Title not found.", 404);
  return title;
}

/* eslint-disable @typescript-eslint/no-unused-vars -- the parameters document what each call will need */

export const authApi = {
  // Accepts anything: there are no accounts to check against.
  login: async (email: string, password: string): Promise<User> => ({ ...placeholderUser, email }),
  signup: async (name: string, email: string, password: string): Promise<User> => ({ ...placeholderUser, name, email }),
  logout: async (): Promise<void> => undefined,
};

export const catalogApi = {
  home: async (): Promise<HomeRow[]> => [
    { id: "movies", title: "Movies", items: placeholderTitles.filter(isMovie) },
    { id: "series", title: "Series", items: placeholderTitles.filter((item) => !isMovie(item)) },
  ],
  titles: async (): Promise<CatalogItem[]> => placeholderTitles,
  search: async (name: string): Promise<CatalogItem[]> =>
    placeholderTitles.filter((item) => item.title?.toLowerCase().includes(name.toLowerCase())),
  genres: async (): Promise<MetadataReference[]> => placeholderGenres,
  actors: async (): Promise<MetadataReference[]> => placeholderActors,
  detail: async (item: CatalogItem): Promise<TitleDetail> => findTitle(titleId(item)),
};

export type FavoriteItem = {
  title_id: number;
  title: string;
  content_type: string;
  thumbnail_url: string;
};

export type ContinueItem = {
  kind: ProgressKind;
  content_id: number;
  title_id: number;
  title: string;
  thumbnail_url: string;
  current_time_seconds: number;
  duration_seconds: number;
};

// Kept in memory only, so both reset on reload.
const favoriteIds = new Set<number>();
const watchProgress = new Map<string, number>();

export const userApi = {
  favorites: async (): Promise<FavoriteItem[]> =>
    placeholderTitles
      .filter((item) => favoriteIds.has(titleId(item)))
      .map((item) => ({
        title_id: titleId(item),
        title: item.title ?? "",
        content_type: item.content_type,
        thumbnail_url: item.thumbnail_url,
      })),
  addFavorite: async (id: number): Promise<void> => { favoriteIds.add(id); },
  removeFavorite: async (id: number): Promise<void> => { favoriteIds.delete(id); },
  continueWatching: async (): Promise<ContinueItem[]> => [],
  profiles: async (): Promise<Profile[]> => placeholderProfiles,
  progress: async (kind: ProgressKind, id: number): Promise<WatchProgress> => ({
    current_time_seconds: watchProgress.get(`${kind}:${id}`) ?? 0,
  }),
  updateProgress: async (kind: ProgressKind, id: number, currentTimeSeconds: number): Promise<void> => {
    watchProgress.set(`${kind}:${id}`, Math.max(0, Math.floor(currentTimeSeconds)));
  },
};

export const paymentApi = {
  plans: async (): Promise<Plan[]> => placeholderPlans,
  previewDiscount: (planId: number, code: string): Promise<DiscountPreview> => notConnected(),
  payByCard: (input: CardPaymentInput): Promise<Payment> => notConnected(),
  createOxxo: (planId: number, code?: string): Promise<Payment> => notConnected(),
  simulateOxxo: (reference: string): Promise<Payment> => notConnected(),
};

export type AdminTitleKind = "movies" | "series";
export type UploadTarget = { owner: "title" | "movie" | "episode"; id: number; media: "thumbnail" | "video" };

export const adminApi = {
  titles: catalogApi.titles,
  title: async (kind: AdminTitleKind, id: number): Promise<TitleDetail> => {
    const title = await findTitle(id);
    if (isMovie(title) !== (kind === "movies")) throw new ApiError("Title not found.", 404);
    return title;
  },
  createTitle: (kind: AdminTitleKind, input: AdminTitleInput): Promise<CreatedTitle> => notConnected(),
  updateTitle: (kind: AdminTitleKind, id: number, input: AdminTitleInput): Promise<CreatedTitle> => notConnected(),
  publish: (id: number, published: boolean): Promise<void> => notConnected(),
  deleteTitle: (kind: AdminTitleKind, entityId: number): Promise<void> => notConnected(),
  deleteSeason: (seasonId: number): Promise<void> => notConnected(),
  deleteEpisode: (episodeId: number): Promise<void> => notConnected(),
  createSeason: (seriesId: number, seasonNumber: number): Promise<void> => notConnected(),
  createEpisode: (seasonId: number, episodeNumber: number, title: string): Promise<void> => notConnected(),
  upload: (target: UploadTarget, file: File): Promise<void> => notConnected(),
};

/* eslint-enable @typescript-eslint/no-unused-vars */

/** Resolves a thumbnail path to a URL. Local artwork is already a valid one. */
export function artworkUrl(path: string): string {
  return path;
}

export function titleId(item: CatalogItem): number {
  return item.title_id ?? item.id;
}

export function isPlayable(item: PlayableLike): boolean {
  return Boolean(item.asset_id) && (!item.asset_status || item.asset_status === "ready");
}

type PlayableLike = { asset_id?: string | null; asset_status?: CatalogItem["asset_status"] };

/**
 * `missing` is the state a fresh clone starts in: seed media is not committed,
 * so a published title carries artwork and metadata but no video until an
 * administrator uploads one.
 */
export type PlaybackState = "ready" | "processing" | "failed" | "missing";

export function playbackState(item: PlayableLike): PlaybackState {
  if (isPlayable(item)) return "ready";
  if (item.asset_status === "failed") return "failed";
  if (item.asset_status === "pending" || item.asset_status === "processing") return "processing";
  return "missing";
}

const playbackLabels: Record<PlaybackState, string> = {
  ready: "Play",
  processing: "Processing",
  failed: "Unavailable",
  missing: "No video yet",
};

export function playbackLabel(state: PlaybackState): string {
  return playbackLabels[state];
}

const playbackHints: Record<PlaybackState, string> = {
  ready: "Play this title",
  processing: "The video is still being transcoded. This page updates on its own.",
  failed: "Transcoding failed for this title. An administrator can upload the video again.",
  missing: "No video has been uploaded for this title yet. An administrator can add one from the admin panel.",
};

export function playbackHint(state: PlaybackState): string {
  return playbackHints[state];
}

export function watchHref(
  assetId: string,
  options: { kind?: ProgressKind; id?: number; title?: string } = {},
): string {
  const params = new URLSearchParams();
  if (options.kind && options.id) {
    params.set("kind", options.kind);
    params.set("id", String(options.id));
  }
  if (options.title) params.set("title", options.title);
  const query = params.toString();
  return `/watch/${encodeURIComponent(assetId)}${query ? `?${query}` : ""}`;
}
