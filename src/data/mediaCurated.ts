import { withPreview } from '../utils/assetPreview';
import { GameAsset, MusicAsset } from '../utils/mediaSearchApi';

/**
 * Curated ACG Bands / Vocalists / Popular Artists for 「我听」
 * All artwork paths route through our same-origin `/img/itunes/*` proxy (600x600px).
 */
const MUSIC_ASSETS: Omit<MusicAsset, 'previewImage'>[] = [
  {
    id: 6841285882,
    title: 'MyGO!!!!!',
    subtitle: '叶有灯 - Single',
    image:
      '/img/itunes/image/thumb/Music211/v4/09/db/92/09db9235-74da-8d2d-54a7-ec4397edc4d0/823375629009_Cover.jpg/600x600bb.jpg',
  },
  {
    id: 6816841824,
    title: 'Ave Mujica',
    subtitle: '神の名を - EP',
    image:
      '/img/itunes/image/thumb/Music211/v4/37/fb/ef/37fbefa1-aaee-67bc-8213-6809ba539435/823375487760_Cover.jpg/600x600bb.jpg',
  },
  {
    id: 1855824537,
    title: 'トゲナシトゲアリ',
    subtitle: 'GIRLS BAND CRY',
    image:
      '/img/itunes/image/thumb/Music221/v4/8b/1c/77/8b1c776c-c84e-4135-1498-b2da5142e10f/25UM1IM62237.rgb.jpg/600x600bb.jpg',
  },
  {
    id: 1657318546,
    title: '結束バンド',
    subtitle: '孤独摇滚！',
    image:
      '/img/itunes/image/thumb/Music122/v4/51/3b/00/513b003d-5583-4533-168b-f213c245b53f/4534530141828.jpg/600x600bb.jpg',
  },
  {
    id: 6831510043,
    title: 'YOASOBI',
    subtitle: 'KILLA - Single',
    image:
      '/img/itunes/image/thumb/Music221/v4/ee/6d/6e/ee6d6e99-ffc6-d4b6-9b20-58dc7a092072/711641064473.jpg/600x600bb.jpg',
  },
  {
    id: 1648875799,
    title: 'ヨルシカ',
    subtitle: '負け犬にアンコールはいらない',
    image:
      '/img/itunes/image/thumb/Music122/v4/e3/e5/7a/e3e57a00-ed2d-69d6-bf00-347d7c37f3bd/PA00074572_0_90261_jacket.jpg/600x600bb.jpg',
  },
  {
    id: 1481464093,
    title: 'ずっと真夜中でいいのに。',
    subtitle: '潜潜話 / ZUTOMAYO',
    image:
      '/img/itunes/image/thumb/Music113/v4/b7/fe/4c/b7fe4cb4-fb88-578c-d58d-f650043ff298/19UMGIM82675.rgb.jpg/600x600bb.jpg',
  },
  {
    id: 1538265733,
    title: '米津玄師',
    subtitle: 'STRAY SHEEP',
    image:
      '/img/itunes/image/thumb/Music124/v4/6b/0f/0b/6b0f0b3d-e842-5ee1-83a8-1b12142a9dfd/dj.bpfbtyiy.jpg/600x600bb.jpg',
  },
  {
    id: 1718531990,
    title: 'Ado',
    subtitle: "Ado's Utattemita Album",
    image:
      '/img/itunes/image/thumb/Music116/v4/fa/e9/42/fae942a7-dca5-6cc0-9e49-4a4f2da6b81e/23UM1IM45777.rgb.jpg/600x600bb.jpg',
  },
  {
    id: 6797446866,
    title: 'Roselia',
    subtitle: 'BanG Dream!',
    image:
      '/img/itunes/image/thumb/Music211/v4/ed/63/91/ed6391e3-388e-102b-9023-02332d04dde1/823375350149_Cover.jpg/600x600bb.jpg',
  },
  {
    id: 6834209289,
    title: '初音ミク',
    subtitle: 'Vocaloid',
    image:
      '/img/itunes/image/thumb/Music211/v4/41/b1/53/41b1533a-2a16-08da-9d03-af85d825ed1b/4511820-62006.jpg/600x600bb.jpg',
  },
  {
    id: 6840846744,
    title: 'ReoNa',
    subtitle: 'SAO / ACG',
    image:
      '/img/itunes/image/thumb/Music221/v4/fc/1a/be/fc1abe2b-90e4-4a15-67fb-a27a80075012/4547366868654.jpg/600x600bb.jpg',
  },
  {
    id: 6835322385,
    title: 'LiSA',
    subtitle: '鬼灭之刃 / SAO',
    image:
      '/img/itunes/image/thumb/Music221/v4/ba/bb/0e/babb0ea9-4153-ed17-c09f-fe174e59fa90/4547366868548.jpg/600x600bb.jpg',
  },
  {
    id: 1538259424,
    title: 'Aimer',
    subtitle: 'BEST SELECTION "blanc"',
    image:
      '/img/itunes/image/thumb/Music116/v4/ab/ab/9b/abab9b3b-41cd-a0c0-29c0-6a1464501c0b/4547366306514.jpg/600x600bb.jpg',
  },
  {
    id: 1538116458,
    title: 'King Gnu',
    subtitle: 'CEREMONY',
    image:
      '/img/itunes/image/thumb/Music124/v4/c6/09/71/c609710d-85fc-8ed3-8457-ac2377a5eab0/jacket_BVCL01048B00Y_550.jpg/600x600bb.jpg',
  },
  {
    id: 1721453716,
    title: '周杰伦',
    subtitle: '11月的萧邦',
    image:
      '/img/itunes/image/thumb/Music126/v4/69/49/61/694961f3-1414-355e-66e4-9649ba13ec55/23UM1IM57770.rgb.jpg/600x600bb.jpg',
  },
];

/**
 * Curated ACG Mobile Games & Popular PC/Console Games for 「我玩」
 * Routes through `/img/itunes/*` (512x512 official app icons) and `/img/steam/*`.
 */
const GAME_ASSETS: Omit<GameAsset, 'previewImage'>[] = [
  {
    id: 1467190251,
    title: '原神',
    subtitle: '热门二游',
    source: 'itunes-game',
    image:
      '/img/itunes/image/thumb/Purple211/v4/bf/ab/ae/bfabaee8-79c9-c80e-8cea-0aeb5a8f898d/AppIcon-0-0-1x_U007epad-0-1-85-220.png/512x512bb.jpg',
  },
  {
    id: 1523037824,
    title: '崩坏：星穹铁道',
    subtitle: '热门二游',
    source: 'itunes-game',
    image:
      '/img/itunes/image/thumb/Purple211/v4/79/96/83/7996837b-22e5-4eec-f395-150b8cfc3ca1/AppIcon-0-0-1x_U007emarketing-0-8-0-85-220.png/512x512bb.jpg',
  },
  {
    id: 1606359076,
    title: '绝区零',
    subtitle: '热门二游',
    source: 'itunes-game',
    image:
      '/img/itunes/image/thumb/Purple221/v4/2f/b2/87/2fb287df-bba8-7b18-c8f3-5e81cdccd70d/AppIcon-0-0-1x_U007emarketing-0-8-0-85-220.png/512x512bb.jpg',
  },
  {
    id: 1454663939,
    title: '明日方舟',
    subtitle: '热门二游',
    source: 'itunes-game',
    image:
      '/img/itunes/image/thumb/Purple211/v4/c7/05/61/c705618e-f3b5-ccfc-9373-80d2bdf9a48b/AppIcon-0-0-1x_U007emarketing-0-8-0-85-220.png/512x512bb.jpg',
  },
  {
    id: 6447541184,
    title: '蔚蓝档案',
    subtitle: '热门二游',
    source: 'itunes-game',
    image:
      '/img/itunes/image/thumb/Purple211/v4/7c/4f/1a/7c4f1a51-59e5-977c-42e2-6c980485044a/AppIcon-0-0-1x_U007emarketing-0-8-0-85-220.png/512x512bb.jpg',
  },
  {
    id: 6450693428,
    title: '鸣潮',
    subtitle: '热门二游',
    source: 'itunes-game',
    image:
      '/img/itunes/image/thumb/Purple211/v4/21/b5/e7/21b5e794-b277-cbaa-406e-f93535bec0de/AppIcon-0-0-1x_U007emarketing-0-8-0-85-220.png/512x512bb.jpg',
  },
  {
    id: 1611712418,
    title: '重返未来：1999',
    subtitle: '热门二游',
    source: 'itunes-game',
    image:
      '/img/itunes/image/thumb/Purple221/v4/6d/46/d7/6d46d7b1-191c-edec-99a7-90de95ea11ca/AppIcon-0-0-1x_U007emarketing-0-8-0-85-220.png/512x512bb.jpg',
  },
  {
    id: 1554443522,
    title: '世界计划 缤纷舞台',
    subtitle: '音乐手游',
    source: 'itunes-game',
    image:
      '/img/itunes/image/thumb/Purple221/v4/d7/be/e0/d7bee06c-a891-4ae6-caab-f546a93a3a3f/AppIcon-0-0-1x_U007emarketing-0-8-0-85-220.png/512x512bb.jpg',
  },
  {
    id: 1300107673,
    title: 'BanG Dream!',
    subtitle: '音乐手游',
    source: 'itunes-game',
    image:
      '/img/itunes/image/thumb/Purple221/v4/cb/ae/11/cbae1132-58ee-8b5c-3016-dfd2f5e91e51/AppIcon-0-0-1x_U007emarketing-0-8-0-85-220.png/512x512bb.jpg',
  },
  {
    id: 989673964,
    title: '王者荣耀',
    subtitle: 'MOBA 手游',
    source: 'itunes-game',
    image:
      '/img/itunes/image/thumb/Purple221/v4/a5/d8/d4/a5d8d4ce-fc8d-bb69-4e8c-e5d9567d4591/AppIcon-0-0-1x_U007emarketing-0-8-0-85-220.png/512x512bb.jpg',
  },
  {
    id: 6535673811,
    title: '无畏契约',
    subtitle: '战术射击',
    source: 'itunes-game',
    image:
      '/img/itunes/image/thumb/Purple221/v4/62/6f/40/626f4024-cd25-60b4-4bb2-490d02aea07b/AppIcon-1x_U007emarketing-0-8-0-85-220-0.png/512x512bb.jpg',
  },
  {
    id: 1642894547,
    title: '三角洲行动',
    subtitle: '战术射击',
    source: 'itunes-game',
    image:
      '/img/itunes/image/thumb/Purple211/v4/62/1d/af/621dafcb-fc87-4c2a-0f78-e2a89843e08d/AppIcon-1x_U007emarketing-0-8-0-85-220-0.png/512x512bb.jpg',
  },
  {
    id: 1455054000,
    title: '英雄联盟手游',
    subtitle: 'MOBA 手游',
    source: 'itunes-game',
    image:
      '/img/itunes/image/thumb/Purple211/v4/03/f3/0d/03f30d12-99a7-e415-f4fc-525be8942231/AppIcon-0-0-1x_U007emarketing-0-8-0-85-220.png/512x512bb.jpg',
  },
  {
    id: 1478101301,
    title: '金铲铲之战',
    subtitle: '自走棋手游',
    source: 'itunes-game',
    image:
      '/img/itunes/image/thumb/Purple221/v4/0f/ad/db/0faddb2e-ef4b-6998-4c43-7ddf2c0db755/AppIcon-0-0-1x_U007emarketing-0-8-0-85-220.png/512x512bb.jpg',
  },
  {
    id: 1330863325,
    title: '第五人格',
    subtitle: '非对称竞技手游',
    source: 'itunes-game',
    image:
      '/img/itunes/image/thumb/Purple221/v4/e2/be/8d/e2be8d9a-ca27-65f6-fbf1-041a5ff89568/AppIcon-0-0-1x_U007emarketing-0-8-0-85-220.png/512x512bb.jpg',
  },
  {
    id: 2358720,
    title: '黑神话：悟空',
    subtitle: '动作角色扮演',
    source: 'steam',
    image: '/img/steam/store_item_assets/steam/apps/2358720/header.jpg',
  },
  {
    id: 1245620,
    title: '艾尔登法环',
    subtitle: '魂系动作 RPG',
    source: 'steam',
    image: '/img/steam/store_item_assets/steam/apps/1245620/header.jpg',
  },
  {
    id: 1687950,
    title: '女神异闻录5 皇家版',
    subtitle: '日式角色扮演',
    source: 'steam',
    image: '/img/steam/store_item_assets/steam/apps/1687950/header.jpg',
  },
  {
    id: 1091500,
    title: '赛博朋克 2077',
    subtitle: '开放世界 RPG',
    source: 'steam',
    image: '/img/steam/store_item_assets/steam/apps/1091500/header.jpg',
  },
];

export const CURATED_MUSIC_ASSETS = MUSIC_ASSETS.map(withPreview);

export const CURATED_GAME_ASSETS = GAME_ASSETS.map(withPreview);
