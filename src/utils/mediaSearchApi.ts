import { withPreview } from './assetPreview';
import { cachedSearch } from './searchCache';
/**
 * Unified online asset search APIs for:
 *   - 「我听」 Music: Apple iTunes Search API (/api/itunes/* + /img/itunes/*)
 *   - 「我玩」 Games: Bangumi Games (/api/bgm/* + /img/bgm/*),
 *                    iTunes App Store Mobile Game Icons (/api/itunes/* + /img/itunes/*),
 *                    Steam Store Search (/api/steam/* + /img/steam/*)
 *
 * All external images are normalized to same-origin proxied paths so
 * modern-screenshot (domToPng) exports with zero CORS canvas tainting.
 */

import { toProxiedBgmImage } from './bgmApi';

export interface MusicAsset {
  id: number;
  title: string; // Artist or Album title
  subtitle: string; // Album name or artist info
  year?: string;
  aliases?: string[];
  previewImage: string;
  image: string; // Local static /curated/... or proxied same-origin URL
}

export type GameSource = 'bgm-game' | 'itunes-game' | 'steam';

export interface GameAsset {
  id: number;
  title: string;
  subtitle: string;
  source: GameSource;
  year?: string;
  score?: number;
  aliases?: string[];
  previewImage: string;
  image: string; // Local static /curated/... or proxied same-origin URL
}

export function toProxiedItunesImage(rawUrl?: string, size = 600): string {
  if (!rawUrl) return '';
  if (rawUrl.startsWith('/img/itunes/')) return rawUrl;
  const matched = rawUrl
    .trim()
    .match(/^https?:\/\/is\d+(?:-ssl)?\.mzstatic\.com\/(.+)$/i);
  if (!matched) return '';
  const path = matched[1].replace(/\d+x\d+bb\.jpg$/i, `${size}x${size}bb.jpg`);
  return `/img/itunes/${path}`;
}

export function toProxiedSteamImage(appId: number, rawUrl?: string): string {
  if (rawUrl) {
    const matched = rawUrl
      .trim()
      .match(/^https?:\/\/[^/]+\.steamstatic\.com\/(.+)$/i);
    if (matched) {
      return `/img/steam/${matched[1].split('?')[0]}`;
    }
  }
  return `/img/steam/store_item_assets/steam/apps/${appId}/header.jpg`;
}

interface ItunesResultRaw {
  collectionId?: number;
  trackId?: number;
  artistName?: string;
  collectionName?: string;
  trackName?: string;
  sellerName?: string;
  primaryGenreName?: string;
  releaseDate?: string;
  artworkUrl100?: string;
  artworkUrl512?: string;
}

/**
 * Search music via Apple iTunes Search API (free, no API key).
 * Searches albums first for crisp 600x600 discography art; falls back to songs if sparse.
 */
async function searchItunesMusicRaw(
  keyword: string,
  options?: { country?: 'jp' | 'cn'; limit?: number; signal?: AbortSignal }
): Promise<MusicAsset[]> {
  const trimmed = keyword.trim();
  if (!trimmed) return [];

  const country = options?.country ?? 'jp';
  const limit = options?.limit ?? 24;

  const fetchEntity = async (entity: 'album' | 'song'): Promise<ItunesResultRaw[]> => {
    const params = new URLSearchParams({
      term: trimmed,
      entity,
      country,
      lang: 'zh_cn',
      limit: String(limit),
    });
    const res = await fetch(`/api/itunes/search?${params.toString()}`, {
      headers: { Accept: 'application/json' },
      signal: options?.signal,
    });
    if (!res.ok) {
      throw new Error(`音乐检索失败 (HTTP ${res.status})`);
    }
    const json = (await res.json()) as { results?: ItunesResultRaw[] };
    return json.results || [];
  };

  const [albums, songs] = await Promise.all([fetchEntity('album'), fetchEntity('song')]);
  const rawList = [...albums, ...songs];

  const seenImg = new Set<string>();
  const items: MusicAsset[] = [];

  for (const row of rawList) {
    const image = toProxiedItunesImage(row.artworkUrl100, 600);
    if (!image || seenImg.has(image)) continue;
    seenImg.add(image);

    const artist = (row.artistName || '').trim();
    const album = (row.collectionName || row.trackName || '').trim();
    const id = row.collectionId || row.trackId || items.length + 1;

    items.push(withPreview({
      id,
      title: album || artist || `#${id}`,
      subtitle: artist && album && artist !== album ? artist : row.primaryGenreName || '',
      year: (row.releaseDate || '').slice(0, 4),
      image,
    }));
  }

  return items.slice(0, limit);
}

interface BgmSubjectRaw {
  id: number;
  name?: string;
  name_cn?: string;
  date?: string;
  images?: {
    small?: string;
    grid?: string;
    large?: string;
    medium?: string;
    common?: string;
  };
  rating?: { score?: number };
}

/**
 * Search games on Bangumi (Subject Type 4 = Game).
 * Covers ACG gacha games, JRPGs, Galgames, Nintendo/Console & classic PC games in Chinese.
 */
async function searchBgmGamesRaw(
  keyword: string,
  options?: { limit?: number; offset?: number; signal?: AbortSignal }
): Promise<{ items: GameAsset[]; total: number }> {
  const trimmed = keyword.trim();
  const limit = options?.limit ?? 24;
  const offset = options?.offset ?? 0;

  const res = await fetch(
    `/api/bgm/v0/search/subjects?limit=${limit}&offset=${offset}`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        keyword: trimmed,
        sort: trimmed ? 'match' : 'heat',
        filter: {
          type: [4], // 4 = Game
        },
      }),
      signal: options?.signal,
    }
  );

  if (!res.ok) {
    throw new Error(`Bangumi 游戏接口请求失败 (HTTP ${res.status})`);
  }

  const json = (await res.json()) as { data?: BgmSubjectRaw[]; total?: number };
  const items: GameAsset[] = [];

  for (const subj of json.data || []) {
    const imgs = subj.images;
    const rawImg = imgs?.common || imgs?.medium || imgs?.large || imgs?.small || '';
    const image = toProxiedBgmImage(rawImg);
    if (!image) continue;

    const jpTitle = (subj.name || '').trim();
    const cnTitle = (subj.name_cn || '').trim();
    items.push(withPreview({
      id: subj.id,
      title: cnTitle || jpTitle || `#${subj.id}`,
      subtitle: cnTitle && jpTitle && cnTitle !== jpTitle ? jpTitle : 'Bangumi 游戏',
      source: 'bgm-game',
      year: (subj.date || '').slice(0, 4),
      score: subj.rating?.score ? Number(subj.rating.score.toFixed(1)) : 0,
      image,
    }));
  }

  return {
    items,
    total: typeof json.total === 'number' ? json.total : items.length,
  };
}

/**
 * Search official 512x512 square mobile game app icons via iTunes App Store Search API.
 */
async function searchItunesMobileGamesRaw(
  keyword: string,
  options?: { limit?: number; signal?: AbortSignal }
): Promise<GameAsset[]> {
  const trimmed = keyword.trim();
  if (!trimmed) return [];

  const params = new URLSearchParams({
    term: trimmed,
    entity: 'software',
    country: 'cn',
    lang: 'zh_cn',
    limit: String(options?.limit ?? 24),
  });

  const res = await fetch(`/api/itunes/search?${params.toString()}`, {
    headers: { Accept: 'application/json' },
    signal: options?.signal,
  });

  if (!res.ok) {
    throw new Error(`手游图标检索失败 (HTTP ${res.status})`);
  }

  const json = (await res.json()) as { results?: ItunesResultRaw[] };
  const items: GameAsset[] = [];
  const seen = new Set<number>();

  for (const row of json.results || []) {
    const id = row.trackId || 0;
    if (!id || seen.has(id)) continue;
    const rawImg = row.artworkUrl512 || row.artworkUrl100;
    const image = toProxiedItunesImage(rawImg, 512);
    if (!image) continue;
    seen.add(id);

    const rawName = (row.trackName || '').trim();
    // Clean common App Store marketing suffixes after '-' or '：' when overly long
    const cleanTitle =
      rawName.length > 16 ? rawName.split(/[-—–|:：]/)[0].trim() || rawName : rawName;

    items.push(withPreview({
      id,
      title: cleanTitle || `#${id}`,
      subtitle: row.primaryGenreName || row.sellerName || '手游图标',
      source: 'itunes-game',
      year: (row.releaseDate || '').slice(0, 4),
      image,
    }));
  }

  return items;
}

interface SteamSearchItemRaw {
  id: number;
  name?: string;
  tiny_image?: string;
}

/**
 * Search PC / Steam games in Simplified Chinese via Steam Store Search API (no key).
 */
async function searchSteamGamesRaw(
  keyword: string,
  options?: { signal?: AbortSignal }
): Promise<GameAsset[]> {
  const trimmed = keyword.trim();
  if (!trimmed) return [];

  const params = new URLSearchParams({
    term: trimmed,
    l: 'schinese',
    cc: 'CN',
  });

  const res = await fetch(`/api/steam/api/storesearch/?${params.toString()}`, {
    headers: { Accept: 'application/json' },
    signal: options?.signal,
  });

  if (!res.ok) {
    throw new Error(`Steam 游戏检索失败 (HTTP ${res.status})`);
  }

  const json = (await res.json()) as { items?: SteamSearchItemRaw[] };
  const items: GameAsset[] = [];

  for (const row of json.items || []) {
    if (!row.id) continue;
    items.push(withPreview({
      id: row.id,
      title: (row.name || `#${row.id}`).trim(),
      subtitle: `Steam · AppID ${row.id}`,
      source: 'steam',
      image: toProxiedSteamImage(row.id),
    }));
  }

  return items;
}

export const searchItunesMusic = cachedSearch('searchItunesMusic', searchItunesMusicRaw);

const searchBgmGames = cachedSearch('searchBgmGames', searchBgmGamesRaw);
const searchItunesMobileGames = cachedSearch('searchItunesMobileGames', searchItunesMobileGamesRaw);
const searchSteamGames = cachedSearch('searchSteamGames', searchSteamGamesRaw);

const BGM_GAME_OPTIONS = { limit: 24, offset: 0 };
const ITUNES_GAME_OPTIONS = { limit: 24 };

export function hasCachedGameSearch(keyword: string) {
  return searchBgmGames.has(keyword, BGM_GAME_OPTIONS) ||
    searchItunesMobileGames.has(keyword, ITUNES_GAME_OPTIONS) ||
    searchSteamGames.has(keyword);
}

export async function searchGames(
  keyword: string,
  signal: AbortSignal,
  onResults: (items: GameAsset[]) => void,
) {
  const sources = [
    searchItunesMobileGames(keyword, { ...ITUNES_GAME_OPTIONS, signal }),
    searchSteamGames(keyword, { signal }),
    searchBgmGames(keyword, { ...BGM_GAME_OPTIONS, signal }).then(({ items }) => items),
  ];
  const settled = await Promise.allSettled(sources.map(async (source) => {
    const items = await source;
    if (!signal.aborted && items.length) onResults(items);
  }));
  signal.throwIfAborted();
  return settled.filter((source) => source.status === 'rejected').length;
}
