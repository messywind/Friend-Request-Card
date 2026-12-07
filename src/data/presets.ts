import {
  FriendCardState,
  InterestModule,
  ModuleKey,
  PhotoShowcaseItem,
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
    enLabel: 'ANIME & ESPORTS',
    enabled: true,
    aspect: 'poster',
    items: [
      { id: 'w-mygo', title: "It's MyGO!!!!!", image: '/presets/watch/mygo.jpg', enabled: true, fit: 'cover' },
      { id: 'w-mujica', title: 'Ave Mujica', image: '/presets/watch/avemujica.jpg', enabled: true, fit: 'cover' },
      { id: 'w-gbc', title: 'GIRLS BAND CRY', image: '/presets/watch/gbc.jpg', enabled: true, fit: 'cover' },
      { id: 'w-jjk', title: '咒术回战', image: '/presets/watch/jjk.jpg', enabled: true, fit: 'cover' },
      { id: 'w-kimetsu', title: '鬼灭之刃', image: '/presets/watch/kimetsu.jpg', enabled: true, fit: 'cover' },
      { id: 'w-naruto', title: '火影忍者', image: '/presets/watch/naruto.jpg', enabled: true, fit: 'cover' },
      { id: 'w-lols', title: 'LOL 全球总决赛', image: '/presets/watch/lol-worlds.png', enabled: true, fit: 'contain' },
    ],
  },
  listen: {
    key: 'listen',
    label: '我听',
    enLabel: 'DISCOGRAPHY',
    enabled: true,
    aspect: 'square',
    items: [
      { id: 'l-mygo', title: '迷星叫 / MyGO!!!!!', image: '/presets/listen/mygo-ost.jpg', enabled: true, fit: 'cover' },
      { id: 'l-mujica', title: 'Ave Mujica', image: '/presets/listen/avemujica-ost.jpg', enabled: true, fit: 'cover' },
      { id: 'l-gbc', title: '刺梨 Togenashi', image: '/presets/listen/gbc-ost.jpg', enabled: true, fit: 'cover' },
      { id: 'l-yoru', title: 'ヨルシカ Yorushika', image: '/presets/listen/yorushika.png', enabled: true, fit: 'cover' },
      { id: 'l-wuwa', title: '鸣潮先约电台', image: '/presets/listen/wuwa-radio.jpg', enabled: true, fit: 'cover' },
    ],
  },
  oshi: {
    key: 'oshi',
    label: '我推',
    enLabel: 'MY OSHI',
    enabled: true,
    aspect: 'avatar',
    items: [
      { id: 'o-486', title: '安和昴 (486)', image: '/presets/oshi/subaru-486.png', enabled: true, fit: 'cover' },
      { id: 'o-taki', title: '椎名立希', image: '/presets/oshi/taki.png', enabled: true, fit: 'cover' },
      { id: 'o-chisaki', title: '千咲', image: '/presets/oshi/chisaki.png', enabled: true, fit: 'cover' },
      { id: 'o-shinku', title: '真红', image: '/presets/oshi/shinku.png', enabled: true, fit: 'cover' },
      { id: 'o-green', title: '森灵少女', image: '/presets/oshi/green-girl.png', enabled: true, fit: 'cover' },
    ],
  },
  play: {
    key: 'play',
    label: '我玩',
    enLabel: 'GAMING',
    enabled: true,
    aspect: 'icon',
    items: [
      { id: 'p-wuwa', title: '鸣潮', image: '/presets/play/wuwa.png', enabled: true, fit: 'cover' },
      { id: 'p-nte', title: '异环', image: '/presets/play/nte.png', enabled: true, fit: 'cover' },
      { id: 'p-lol', title: '英雄联盟', image: '/presets/play/lol.svg', enabled: true, fit: 'contain' },
      { id: 'p-steam', title: 'Steam', image: '/presets/play/steam.svg', enabled: true, fit: 'cover' },
      { id: 'p-ournotes', title: 'OurNotes', image: '/presets/play/ournotes.png', enabled: true, fit: 'cover' },
    ],
  },
};

export const DEMO_PHOTOS: PhotoShowcaseItem[] = [
  {
    id: 'demo-photo-1',
    image: '/presets/cos/cos-sample-1.jpg',
    caption: '漫展场照 · 01',
    ratio: 1.5,
  },
  {
    id: 'demo-photo-2',
    image: '/presets/cos/cos-sample-3.jpg',
    caption: 'COS 返图 · 02',
    ratio: 1.5,
  },
  {
    id: 'demo-photo-3',
    image: '/presets/cos/cos-sample-2.jpg',
    caption: '日常记录 · 03',
    ratio: 1.5,
  },
];

export const THUNDER_QUICK_TAGS: string[] = [
  '拒大众雷',
  '婉拒过激角色黑',
  '拒贴脸开大/KY',
  '拒躺列不互动',
  '慢热但熟了超话痨',
  '婉拒无备注直加',
];

export const QUICK_SAMPLE_AVATARS = [
  { label: '立希头像', url: '/presets/oshi/taki.png' },
  { label: '486头像', url: '/presets/oshi/subaru-486.png' },
  { label: '千咲头像', url: '/presets/oshi/chisaki.png' },
  { label: '真红头像', url: '/presets/oshi/shinku.png' },
  { label: 'COS场照①', url: '/presets/cos/cos-sample-1.jpg' },
  { label: 'COS场照②', url: '/presets/cos/cos-sample-2.jpg' },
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
      platform: 'QQ',
      account: '',
      secondAccount: '',
      qrCode: '',
      qrLabel: '扫码扩列 // ADD FRIEND',
    },
  };
}

export function createDemoState(currentTheme?: ThemeId): FriendCardState {
  return {
    theme: currentTheme || 'zzz',
    layoutMode: 'orbit',
    avatar: '/presets/oshi/taki.png',
    nickname: '星海漫游者',
    gender: '男',
    mbti: ['I', 'N', 'T', 'J'],
    ips: [
      {
        id: 'ip-1',
        regionType: 'domestic',
        province: '上海市',
        city: '徐汇区',
        country: '',
      },
      {
        id: 'ip-2',
        regionType: 'overseas',
        province: '',
        city: '东京',
        country: '日本',
      },
    ],
    birthDate: '2001-05-20',
    ageDisplayMode: 'age',
    showZodiac: true,
    modules: structuredClone(INITIAL_MODULES),
    moduleOrder: ['watch', 'listen', 'oshi', 'play'],
    photos: structuredClone(DEMO_PHOTOS),
    bottomOrder: ['photos', 'thunder', 'supplement', 'contact'],
    thunderPoints: '拒大众雷、拒角色无脑黑与贴脸KY；慢热型选手，熟了能连麦打游戏聊新番到天亮，婉拒加了零互动躺列！',
    supplement: '三次元偶尔跑漫展出COS / 练电吉他翻弹少女乐队曲目 / Steam全成就党 & 鸣潮满星玩家，欢迎同好扩列连麦开黑！',
    contact: {
      platform: 'QQ',
      account: '1049283756',
      secondAccount: 'WX: StarRail_2077',
      qrCode: '',
      qrLabel: '备注圈名秒通过',
    },
  };
}
