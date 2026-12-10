import { withPreview } from './assetPreview';
import { cachedSearch } from './searchCache';
/**
 * Bangumi (bgm.tv) Asset Library API client routed through our same-origin reverse proxy:
 *   - /api/bgm/*  -> https://api.bgm.tv/*
 *   - /img/bgm/*  -> https://lain.bgm.tv/*
 *
 * Same-origin proxying guarantees reliable Canvas/PNG export via modern-screenshot
 * without CORS tainting or Referer hotlink issues.
 */

export interface BgmAnimeAsset {
  id: number;
  title: string;
  jpTitle: string;
  year: string;
  score: number;
  aliases?: string[];
  previewImage: string;
  image: string; // Local static /curated/... or proxied same-origin URL
}

export interface BgmCharacterAsset {
  id: number;
  name: string;
  jpName: string;
  workTitle: string;
  relation?: string; // e.g., 主角 / 配角
  aliases?: string[];
  previewImage: string;
  image: string; // Local static /curated/... or proxied same-origin URL
}

interface BgmImages {
  small?: string;
  grid?: string;
  large?: string;
  medium?: string;
  common?: string;
}

interface BgmInfoboxItem {
  key?: string;
  value?: unknown;
}

interface BgmSubjectRaw {
  id: number;
  name?: string;
  name_cn?: string;
  date?: string;
  images?: BgmImages;
  rating?: { score?: number };
}

interface BgmCharacterRaw {
  id: number;
  name?: string;
  relation?: string;
  images?: BgmImages;
  infobox?: BgmInfoboxItem[];
}

const API_BASE = '/api/bgm';
const IMG_BASE = '/img/bgm';

/**
 * Normalize any Bangumi image URL or relative path into a fast, same-origin
 * proxied `/img/bgm/r/400/...` URL suitable for both UI thumbnails and @2x PNG export.
 */
export function toProxiedBgmImage(urlOrPath?: string): string {
  if (!urlOrPath) return '';
  if (urlOrPath.startsWith(`${IMG_BASE}/`)) return urlOrPath;

  let path = urlOrPath.trim();
  const hostMatch = path.match(/^https?:\/\/lain\.bgm\.tv\/(.+)$/i);
  if (hostMatch) {
    path = hostMatch[1];
  } else if (/^https?:\/\//i.test(path)) {
    return '';
  }

  path = path.replace(/^\/+/, '').split('?')[0];
  if (!path) return '';

  // Ensure resized /r/400/ path for crisp @2x tiles and fast load
  if (!path.startsWith('r/')) {
    path = `r/400/${path}`;
  }
  return `${IMG_BASE}/${path}`;
}

function pickBestImage(images?: BgmImages): string {
  if (!images) return '';
  const candidate = images.common || images.medium || images.large || images.small || '';
  return toProxiedBgmImage(candidate);
}

function extractChineseName(raw: BgmCharacterRaw): string {
  if (Array.isArray(raw.infobox)) {
    for (const item of raw.infobox) {
      if (item?.key === '简体中文名' && typeof item.value === 'string' && item.value.trim()) {
        return item.value.trim();
      }
    }
  }
  return (raw.name || '').trim();
}

async function searchBgmAnimeRaw(
  keyword: string,
  options?: { limit?: number; offset?: number; signal?: AbortSignal }
): Promise<{ items: BgmAnimeAsset[]; total: number; nextOffset: number }> {
  const limit = options?.limit ?? 24;
  const offset = options?.offset ?? 0;
  const trimmed = keyword.trim();

  const res = await fetch(
    `${API_BASE}/v0/search/subjects?limit=${limit}&offset=${offset}`,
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
          type: [2], // 2 = Anime
        },
      }),
      signal: options?.signal,
    }
  );

  if (!res.ok) {
    throw new Error(`Bangumi 番剧接口请求失败 (HTTP ${res.status})`);
  }

  const json = (await res.json()) as { data?: BgmSubjectRaw[]; total?: number };
  const items: BgmAnimeAsset[] = [];

  for (const subj of json.data || []) {
    const image = pickBestImage(subj.images);
    if (!image) continue;
    const jpTitle = (subj.name || '').trim();
    const cnTitle = (subj.name_cn || '').trim();
    items.push(withPreview({
      id: subj.id,
      title: cnTitle || jpTitle || `#${subj.id}`,
      jpTitle,
      year: (subj.date || '').slice(0, 4),
      score: subj.rating?.score ? Number(subj.rating.score.toFixed(1)) : 0,
      image,
    }));
  }

  return {
    items,
    nextOffset: json.data?.length ? offset + json.data.length : 0,
    total: typeof json.total === 'number' ? json.total : items.length,
  };
}

async function searchBgmCharactersRaw(
  keyword: string,
  options?: { limit?: number; offset?: number; signal?: AbortSignal }
): Promise<{ items: BgmCharacterAsset[]; total: number; nextOffset: number }> {
  const limit = options?.limit ?? 24;
  const offset = options?.offset ?? 0;
  const trimmed = keyword.trim();

  if (!trimmed) {
    return { items: [], total: 0, nextOffset: 0 };
  }

  const res = await fetch(
    `${API_BASE}/v0/search/characters?limit=${limit}&offset=${offset}`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        keyword: trimmed,
      }),
      signal: options?.signal,
    }
  );

  if (!res.ok) {
    throw new Error(`Bangumi 角色接口请求失败 (HTTP ${res.status})`);
  }

  const json = (await res.json()) as { data?: BgmCharacterRaw[]; total?: number };
  const items: BgmCharacterAsset[] = [];

  for (const ch of json.data || []) {
    const image = pickBestImage(ch.images);
    if (!image) continue;
    const jpName = (ch.name || '').trim();
    const cnName = extractChineseName(ch);
    items.push(withPreview({
      id: ch.id,
      name: cnName || jpName || `#${ch.id}`,
      jpName,
      workTitle: '',
      image,
    }));
  }

  return {
    items,
    nextOffset: json.data?.length ? offset + json.data.length : 0,
    total: typeof json.total === 'number' ? json.total : items.length,
  };
}

const RELATION_WEIGHT: Record<string, number> = {
  主角: 0,
  配角: 1,
  客串: 2,
};

async function fetchBgmSubjectCharactersRaw(
  subjectId: number,
  workTitle: string,
  signal?: AbortSignal
): Promise<BgmCharacterAsset[]> {
  const res = await fetch(`${API_BASE}/v0/subjects/${subjectId}/characters`, {
    headers: {
      Accept: 'application/json',
    },
    signal,
  });

  if (!res.ok) {
    throw new Error(`获取番剧角色列表失败 (HTTP ${res.status})`);
  }

  const list = (await res.json()) as BgmCharacterRaw[];
  const seen = new Set<number>();
  const items: BgmCharacterAsset[] = [];

  for (const ch of list || []) {
    if (seen.has(ch.id)) continue;
    // Filter out generic unnamed mob/extra characters
    if (ch.relation === '闲角') continue;
    const image = pickBestImage(ch.images);
    if (!image) continue;
    seen.add(ch.id);

    const jpName = (ch.name || '').trim();
    items.push(withPreview({
      id: ch.id,
      name: jpName || `#${ch.id}`,
      jpName,
      workTitle,
      relation: ch.relation || '',
      image,
    }));
  }

  items.sort((a, b) => {
    const wa = RELATION_WEIGHT[a.relation || ''] ?? 3;
    const wb = RELATION_WEIGHT[b.relation || ''] ?? 3;
    return wa - wb;
  });

  return items;
}

export const searchBgmAnime = cachedSearch('searchBgmAnime', searchBgmAnimeRaw);

export const searchBgmCharacters = cachedSearch('searchBgmCharacters', searchBgmCharactersRaw);

const castSearch = cachedSearch('cast', (id: string, options?: { workTitle: string; signal?: AbortSignal }) =>
  fetchBgmSubjectCharactersRaw(Number(id), options?.workTitle ?? '', options?.signal));

export function fetchBgmSubjectCharacters(id: number, workTitle: string, signal?: AbortSignal) {
  return castSearch(String(id), { workTitle, signal });
}
