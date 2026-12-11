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
  desc: string;
  accentHex: string;
  previewBg: string;
  badgeText: string;
}

export const THEME_METAS: ThemeMeta[] = [
  {
    id: 'genshin',
    name: '原神',
    sub: 'TEYVAT // TRAVELER ARCHIVE',
    desc: '明亮温和的米白金配色，清爽耐看',
    accentHex: '#C8A563',
    previewBg: 'linear-gradient(135deg, #E8F4FD 36%, #FAF5E8 36%, #FAF5E8 66%, #3B4255 66%, #D3BC8E 100%)',
    badgeText: '米白鎏金',
  },
  {
    id: 'arknights',
    name: '明日方舟',
    sub: 'RHODES ISLAND // PRTS TERMINAL',
    desc: '黑灰机能底配天蓝点缀，干净利落',
    accentHex: '#00B2FF',
    previewBg: 'linear-gradient(135deg, #101318 52%, #00B2FF 52%, #00B2FF 78%, #F4F6F9 78%)',
    badgeText: '机能黑蓝',
  },
  {
    id: 'zzz',
    name: '绝区零',
    sub: 'NEW ERIDU // INTER-KNOT',
    desc: '黑底撞荧光黄，街头潮流感拉满',
    accentHex: '#D8FA00',
    previewBg: 'linear-gradient(135deg, #14161B 48%, #D8FA00 48%, #D8FA00 76%, #FF5500 76%)',
    badgeText: '复古街头',
  },
  {
    id: 'astral',
    name: '星穹铁道',
    sub: 'ASTRAL EXPRESS DOSSIER',
    desc: '深蓝夜空配香槟金，沉稳通透的星空感',
    accentHex: '#E5C384',
    previewBg: 'linear-gradient(135deg, #090E1E 50%, #1B2548 80%, #E5C384 100%)',
    badgeText: '深空鎏金',
  },
  {
    id: 'honor',
    name: '王者荣耀',
    sub: 'KINGS CANYON // GLORY CREST',
    desc: '深邃暗蓝配流光金，华丽大气的竞技风',
    accentHex: '#E5BC6E',
    previewBg: 'linear-gradient(135deg, #0D162A 46%, #1B2A4A 72%, #E5BC6E 100%)',
    badgeText: '暗蓝流金',
  },
  {
    id: 'valorant',
    name: '无畏契约',
    sub: 'VALORANT // PROTOCOL ARCHIVE',
    desc: '经典深蓝底撞电光红，利落硬朗的电竞风',
    accentHex: '#FF4655',
    previewBg: 'linear-gradient(135deg, #0F1923 48%, #FF4655 48%, #FF4655 78%, #ECE8E1 78%)',
    badgeText: '热血电竞',
  },
  {
    id: 'delta',
    name: '三角洲行动',
    sub: 'G.T.I. // TACTICAL OPERATOR',
    desc: '暗色战术网格配荧光绿，硬核特战终端风',
    accentHex: '#00F59B',
    previewBg: 'linear-gradient(135deg, #0B110F 50%, #172822 76%, #00F59B 76%)',
    badgeText: '战术特战',
  },
  {
    id: 'endfield',
    name: '终末地',
    sub: 'TACTICAL FUI // GRID',
    desc: '浅灰白底配亮黄方块，极简清爽的工业风',
    accentHex: '#FFE600',
    previewBg: 'linear-gradient(135deg, #F3F4F6 55%, #FFE600 55%, #FFE600 75%, #141519 75%)',
    badgeText: '极简工业',
  },
  {
    id: 'avemujica',
    name: '颂乐人偶',
    sub: 'AVE MUJICA // MASQUERADE',
    desc: '暗夜酒红配复古金，神秘华丽的哥特风',
    accentHex: '#C9A66B',
    previewBg: 'linear-gradient(135deg, #0A0610 45%, #881337 78%, #C9A66B 100%)',
    badgeText: '哥特剧场',
  },
  {
    id: 'bandori',
    name: '邦邦',
    sub: 'BANG DREAM! // GIRLS BAND',
    desc: '粉白亮色搭五线谱，活泼轻快的乐队风',
    accentHex: '#FF3B7F',
    previewBg: 'linear-gradient(135deg, #FFF7FA 45%, #FF3B7F 75%, #FFB800 100%)',
    badgeText: '闪耀乐队',
  },
  {
    id: 'schale',
    name: '蔚蓝档案',
    sub: 'SCHALE // CLEAR ARCHIVE',
    desc: '通透干净的天蓝白底，清爽明亮的学园风',
    accentHex: '#10A8FF',
    previewBg: 'linear-gradient(135deg, #EBF8FF 45%, #10A8FF 75%, #FF5E9A 100%)',
    badgeText: '清爽学园',
  },
  {
    id: 'phantom',
    name: '女神异闻录5',
    sub: 'PERSONA 5 // CALLING CARD',
    desc: '高对比红黑撞色漫画风，视觉冲击力很强',
    accentHex: '#E60012',
    previewBg: 'linear-gradient(135deg, #0D0D11 48%, #E60012 48%, #E60012 82%, #FFFFFF 82%)',
    badgeText: '红黑漫画',
  },
  {
    id: 'nte',
    name: '异环',
    sub: 'HETHEREAU // ANOMALY HUNTER',
    desc: '海特洛霓虹紫粉撞薄荷青，潮酷超自然都市风',
    accentHex: '#2EF2C9',
    previewBg: 'linear-gradient(135deg, #0E0B1C 42%, #8B5CF6 42%, #8B5CF6 66%, #FF4DA6 66%, #FF4DA6 84%, #2EF2C9 84%)',
    badgeText: '超自然都市',
  },
  {
    id: 'wuwa',
    name: '鸣潮',
    sub: 'SOLARIS-3 // RESONATOR TERMINAL',
    desc: '曜石暗灰配声痕鎏金与星声青，冷冽科幻共鸣风',
    accentHex: '#E2C57E',
    previewBg: 'linear-gradient(135deg, #0D1016 46%, #1E2430 68%, #E2C57E 68%, #E2C57E 85%, #72E6E8 85%)',
    badgeText: '声痕共鸣',
  },
  {
    id: 'dota2',
    name: 'DOTA2',
    sub: 'DEFENSE OF THE ANCIENTS // HERO',
    desc: '暗岩黑曜配熔岩绯红与神盾古金，厚重史诗竞技风',
    accentHex: '#EF5A42',
    previewBg: 'linear-gradient(135deg, #110F11 44%, #C23C2A 44%, #C23C2A 72%, #D4AD6A 72%)',
    badgeText: '遗迹史诗',
  },
  {
    id: 'transpride',
    name: '蓝粉白 🍥',
    sub: 'PRIDE // BLUE · PINK · WHITE',
    desc: '经典蓝粉白柔光云境，温柔通透的糖系风',
    accentHex: '#5BCEFA',
    previewBg: 'linear-gradient(180deg, #5BCEFA 0%, #5BCEFA 20%, #F5A9B8 20%, #F5A9B8 40%, #FFFFFF 40%, #FFFFFF 60%, #F5A9B8 60%, #F5A9B8 80%, #5BCEFA 80%, #5BCEFA 100%)',
    badgeText: '蓝粉白',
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
    showCnPrefix: false,
    gender: '男',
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
