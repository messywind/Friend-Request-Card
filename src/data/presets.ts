import {
  FriendCardState,
  InterestModule,
  ModuleKey,
  ThemeId,
} from '../types/card';

export interface ThemeMeta {
  id: ThemeId;
  name: string;
  sub: string;
  inspiration: string;
  accentHex: string;
  previewBg: string;
  badgeText: string;
}

export const THEME_METAS: ThemeMeta[] = [
  {
    id: 'zzz',
    name: '绝区零 · 绳网映像',
    sub: 'NEW ERIDU // INTER-KNOT',
    inspiration: 'zzz.mihoyo.com',
    accentHex: '#D8FA00',
    previewBg: 'linear-gradient(135deg, #14161B 48%, #D8FA00 48%, #D8FA00 76%, #FF5500 76%)',
    badgeText: '复古街头',
  },
  {
    id: 'avemujica',
    name: '颂乐人偶 · 假面哥特',
    sub: 'AVE MUJICA // MASQUERADE',
    inspiration: 'anime.bang-dream.com/avemujica',
    accentHex: '#C9A66B',
    previewBg: 'linear-gradient(135deg, #0A0610 45%, #881337 78%, #C9A66B 100%)',
    badgeText: '哥特剧场',
  },
  {
    id: 'bandori',
    name: '邦邦 · 星光舞台',
    sub: 'BANG DREAM! // GIRLS BAND',
    inspiration: 'bang-dream.com',
    accentHex: '#FF3B7F',
    previewBg: 'linear-gradient(135deg, #FFF7FA 45%, #FF3B7F 75%, #FFB800 100%)',
    badgeText: '闪耀乐队',
  },
  {
    id: 'astral',
    name: '星穹寰宇 · 流光档案',
    sub: 'ASTRAL EXPRESS DOSSIER',
    inspiration: 'sr.mihoyo.com',
    accentHex: '#E5C384',
    previewBg: 'linear-gradient(135deg, #090E1E 50%, #1B2548 80%, #E5C384 100%)',
    badgeText: '深空鎏金',
  },
  {
    id: 'endfield',
    name: '终末地 · 工业机能',
    sub: 'TACTICAL FUI // GRID',
    inspiration: 'endfield.hypergryph.com',
    accentHex: '#FFE600',
    previewBg: 'linear-gradient(135deg, #F3F4F6 55%, #FFE600 55%, #FFE600 75%, #141519 75%)',
    badgeText: '工业高冷',
  },
  {
    id: 'schale',
    name: '蔚蓝学园 · 透光企划',
    sub: 'SCHALE // CLEAR ARCHIVE',
    inspiration: 'bluearchive.jp',
    accentHex: '#10A8FF',
    previewBg: 'linear-gradient(135deg, #EBF8FF 45%, #10A8FF 75%, #FF5E9A 100%)',
    badgeText: '清爽学园',
  },
  {
    id: 'phantom',
    name: '怪盗预告 · 红黑波普',
    sub: 'PERSONA 5 // CALLING CARD',
    inspiration: 'persona5.jp',
    accentHex: '#E60012',
    previewBg: 'linear-gradient(135deg, #0D0D11 48%, #E60012 48%, #E60012 82%, #FFFFFF 82%)',
    badgeText: '红黑漫画',
  },
];

export const INITIAL_MODULES: Record<ModuleKey, InterestModule> = {
  watch: {
    key: 'watch',
    label: '我看',
    enLabel: 'ANIME',
    enabled: true,
    aspect: 'poster',
    items: [],
  },
  listen: {
    key: 'listen',
    label: '我听',
    enLabel: 'DISCOGRAPHY',
    enabled: true,
    aspect: 'square',
    items: [],
  },
  oshi: {
    key: 'oshi',
    label: '我推',
    enLabel: 'MY OSHI',
    enabled: true,
    aspect: 'avatar',
    items: [],
  },
  play: {
    key: 'play',
    label: '我玩',
    enLabel: 'GAMING',
    enabled: true,
    aspect: 'icon',
    items: [],
  },
};

export const THUNDER_QUICK_TAGS: string[] = [
  '拒大众雷',
  '婉拒过激角色黑',
  '拒贴脸开大/KY',
  '拒躺列不互动',
  '慢热但熟了超话痨',
  '婉拒无备注直加',
];

export function createInitialState(): FriendCardState {
  return {
    theme: 'astral',
    layoutMode: 'orbit',
    avatar: '',
    nickname: '',
    gender: '',
    mbti: [null, null, null, null],
    ips: [
      {
        id: 'ip-1',
        regionType: 'domestic',
        province: '',
        city: '',
        country: '',
      },
    ],
    birthDate: '',
    ageDisplayMode: 'age',
    showZodiac: true,
    modules: structuredClone(INITIAL_MODULES),
    moduleOrder: ['watch', 'listen', 'oshi', 'play'],
    photos: [],
    bottomOrder: ['photos', 'thunder', 'supplement', 'contact'],
    thunderPoints: '',
    supplement: '',
    contact: {
      qq: '',
      wechat: '',
      note: '',
      qrCode: '',
    },
  };
}
