import { withPreview } from '../utils/assetPreview';
import { BgmAnimeAsset, BgmCharacterAsset, toProxiedBgmImage } from '../utils/bgmApi';

interface RawCuratedAnime {
  id: number;
  title: string;
  jpTitle: string;
  year: string;
  score: number;
  imagePath: string;
}

interface RawCuratedCharacter {
  id: number;
  name: string;
  jpName: string;
  workTitle: string;
  imagePath: string;
}

const RAW_CURATED_ANIME: RawCuratedAnime[] = [
  {
    "id": 428735,
    "title": "BanG Dream! It's MyGO!!!!!",
    "jpTitle": "BanG Dream! It's MyGO!!!!!",
    "year": "2023",
    "score": 7.9,
    "imagePath": "r/400/pic/cover/l/e7/a7/428735_1v11n.jpg"
  },
  {
    "id": 454684,
    "title": "BanG Dream! Ave Mujica",
    "jpTitle": "BanG Dream! Ave Mujica",
    "year": "2025",
    "score": 4.1,
    "imagePath": "r/400/pic/cover/l/77/c3/454684_ZH5tU.jpg"
  },
  {
    "id": 431767,
    "title": "少女乐队的呐喊",
    "jpTitle": "ガールズバンドクライ",
    "year": "2024",
    "score": 7.6,
    "imagePath": "r/400/pic/cover/l/75/c1/431767_bX7FZ.jpg"
  },
  {
    "id": 328609,
    "title": "孤独摇滚！",
    "jpTitle": "ぼっち・ざ・ろっく！",
    "year": "2022",
    "score": 8.4,
    "imagePath": "r/400/pic/cover/l/e2/e7/328609_2EHLJ.jpg"
  },
  {
    "id": 400602,
    "title": "葬送的芙莉莲",
    "jpTitle": "葬送のフリーレン",
    "year": "2023",
    "score": 8.5,
    "imagePath": "r/400/pic/cover/l/13/c5/400602_ZI8Y9.jpg"
  },
  {
    "id": 364450,
    "title": "莉可丽丝",
    "jpTitle": "リコリス・リコイル",
    "year": "2022",
    "score": 6.3,
    "imagePath": "r/400/pic/cover/l/65/19/364450_xx2zx.jpg"
  },
  {
    "id": 292222,
    "title": "魔王学院的不适任者～史上最强的魔王始祖，转生就读子孙们的学校～",
    "jpTitle": "魔王学院の不適合者 ～史上最強の魔王の始祖、転生して子孫たちの学校へ通う～",
    "year": "2020",
    "score": 6.2,
    "imagePath": "r/400/pic/cover/l/3b/ad/292222_Jgflx.jpg"
  },
  {
    "id": 245665,
    "title": "鬼灭之刃",
    "jpTitle": "鬼滅の刃",
    "year": "2019",
    "score": 7.3,
    "imagePath": "r/400/pic/cover/l/9d/d1/245665_5an54.jpg"
  },
  {
    "id": 265,
    "title": "新世纪福音战士",
    "jpTitle": "新世紀エヴァンゲリオン",
    "year": "1995",
    "score": 8.7,
    "imagePath": "r/400/pic/cover/l/e5/69/265_Z5Uou.jpg"
  },
  {
    "id": 10380,
    "title": "命运石之门",
    "jpTitle": "STEINS;GATE",
    "year": "2011",
    "score": 8.8,
    "imagePath": "r/400/pic/cover/l/a9/79/10380_YwP4R.jpg"
  },
  {
    "id": 9717,
    "title": "魔法少女小圆",
    "jpTitle": "魔法少女まどか☆マギカ",
    "year": "2011",
    "score": 8.6,
    "imagePath": "r/400/pic/cover/l/cb/57/9717_sAVag.jpg"
  },
  {
    "id": 27364,
    "title": "冰菓",
    "jpTitle": "氷菓",
    "year": "2012",
    "score": 8.1,
    "imagePath": "r/400/pic/cover/l/cd/38/27364_1ZFmr.jpg"
  },
  {
    "id": 55770,
    "title": "进击的巨人",
    "jpTitle": "進撃の巨人",
    "year": "2013",
    "score": 8.2,
    "imagePath": "r/400/pic/cover/l/78/c9/55770_HsJfh.jpg"
  },
  {
    "id": 1424,
    "title": "轻音少女",
    "jpTitle": "けいおん！",
    "year": "2009",
    "score": 8.3,
    "imagePath": "r/400/pic/cover/l/48/9d/1424_q8FMQ.jpg"
  },
  {
    "id": 160209,
    "title": "你的名字。",
    "jpTitle": "君の名は。",
    "year": "2016",
    "score": 8.1,
    "imagePath": "r/400/pic/cover/l/20/15/160209_2UzU8.jpg"
  },
  {
    "id": 464376,
    "title": "败犬女主太多了！",
    "jpTitle": "負けヒロインが多すぎる！",
    "year": "2024",
    "score": 8.0,
    "imagePath": "r/400/pic/cover/l/e4/dc/464376_NsZRw.jpg"
  },
  {
    "id": 876,
    "title": "CLANNAD 〜AFTER STORY〜",
    "jpTitle": "CLANNAD 〜AFTER STORY〜",
    "year": "2008",
    "score": 9.2,
    "imagePath": "r/400/pic/cover/l/67/d1/876_dCfrd.jpg"
  },
  {
    "id": 51,
    "title": "CLANNAD",
    "jpTitle": "CLANNAD -クラナド-",
    "year": "2007",
    "score": 8.4,
    "imagePath": "r/400/pic/cover/l/28/38/51_6PN42.jpg"
  },
  {
    "id": 10639,
    "title": "Fate/Zero",
    "jpTitle": "Fate/Zero",
    "year": "2011",
    "score": 8.1,
    "imagePath": "r/400/pic/cover/l/86/1f/10639_w4sHs.jpg"
  },
  {
    "id": 9912,
    "title": "日常",
    "jpTitle": "日常",
    "year": "2011",
    "score": 8.5,
    "imagePath": "r/400/pic/cover/l/0e/14/9912_vHEd6.jpg"
  },
  {
    "id": 277554,
    "title": "无职转生～到了异世界就拿出真本事～",
    "jpTitle": "無職転生 ～異世界行ったら本気だす～",
    "year": "2021",
    "score": 8.0,
    "imagePath": "r/400/pic/cover/l/8b/00/277554_z999u.jpg"
  },
  {
    "id": 909,
    "title": "龙与虎",
    "jpTitle": "とらドラ！",
    "year": "2008",
    "score": 8.0,
    "imagePath": "r/400/pic/cover/l/a4/30/909_e5zhk.jpg"
  },
  {
    "id": 248175,
    "title": "辉夜大小姐想让我告白～天才们的恋爱头脑战～",
    "jpTitle": "かぐや様は告らせたい～天才たちの恋愛頭脳戦～",
    "year": "2019",
    "score": 7.9,
    "imagePath": "r/400/pic/cover/l/2a/f7/248175_2w4zT.jpg"
  },
  {
    "id": 1773,
    "title": "死亡笔记",
    "jpTitle": "DEATH NOTE",
    "year": "2006",
    "score": 8.4,
    "imagePath": "r/400/pic/cover/l/4a/be/1773_rldoC.jpg"
  },
  {
    "id": 29648,
    "title": "中二病也要谈恋爱！",
    "jpTitle": "中二病でも恋がしたい！",
    "year": "2012",
    "score": 7.4,
    "imagePath": "r/400/pic/cover/l/3d/fd/29648_LOcOx.jpg"
  },
  {
    "id": 309311,
    "title": "赛博朋克：边缘行者",
    "jpTitle": "Cyberpunk: Edgerunners",
    "year": "2022",
    "score": 8.3,
    "imagePath": "r/400/pic/cover/l/39/83/309311_dJU58.jpg"
  },
  {
    "id": 79227,
    "title": "游戏人生",
    "jpTitle": "ノーゲーム・ノーライフ",
    "year": "2014",
    "score": 7.8,
    "imagePath": "r/400/pic/cover/l/54/bd/79227_052R3.jpg"
  },
  {
    "id": 10440,
    "title": "我们仍未知道那天所看见的花的名字。",
    "jpTitle": "あの日見た花の名前を僕達はまだ知らない。",
    "year": "2011",
    "score": 7.5,
    "imagePath": "r/400/pic/cover/l/6c/e8/10440_8HP6O.jpg"
  },
  {
    "id": 110467,
    "title": "白箱",
    "jpTitle": "SHIROBAKO",
    "year": "2014",
    "score": 8.7,
    "imagePath": "r/400/pic/cover/l/73/26/110467_Fx9tT.jpg"
  },
  {
    "id": 135275,
    "title": "为美好的世界献上祝福！",
    "jpTitle": "この素晴らしい世界に祝福を！",
    "year": "2016",
    "score": 7.7,
    "imagePath": "r/400/pic/cover/l/56/de/135275_G3liq.jpg"
  },
  {
    "id": 100444,
    "title": "四月是你的谎言",
    "jpTitle": "四月は君の嘘",
    "year": "2014",
    "score": 8.0,
    "imagePath": "r/400/pic/cover/l/ec/c7/100444_yGsJZ.jpg"
  },
  {
    "id": 1428,
    "title": "钢之炼金术师 FULLMETAL ALCHEMIST",
    "jpTitle": "鋼の錬金術師 FULLMETAL ALCHEMIST",
    "year": "2009",
    "score": 8.8,
    "imagePath": "r/400/pic/cover/l/06/63/1428_xwkMI.jpg"
  },
  {
    "id": 240038,
    "title": "青春猪头少年不会梦到兔女郎学姐",
    "jpTitle": "青春ブタ野郎はバニーガール先輩の夢を見ない",
    "year": "2018",
    "score": 7.4,
    "imagePath": "r/400/pic/cover/l/b9/45/240038_b5j7g.jpg"
  },
  {
    "id": 23686,
    "title": "刀剑神域",
    "jpTitle": "ソードアート・オンライン",
    "year": "2012",
    "score": 7.4,
    "imagePath": "r/400/pic/cover/l/2e/c8/23686_e36x9.jpg"
  },
  {
    "id": 54433,
    "title": "我的青春恋爱物语果然有问题",
    "jpTitle": "やはり俺の青春ラブコメはまちがっている。",
    "year": "2013",
    "score": 7.5,
    "imagePath": "r/400/pic/cover/l/1e/f1/54433_JZ99l.jpg"
  },
  {
    "id": 140001,
    "title": "Re：从零开始的异世界生活",
    "jpTitle": "Re:ゼロから始める異世界生活",
    "year": "2016",
    "score": 7.5,
    "imagePath": "r/400/pic/cover/l/cb/78/140001_Ew1mo.jpg"
  },
  {
    "id": 1671,
    "title": "化物语",
    "jpTitle": "化物語",
    "year": "2009",
    "score": 8.4,
    "imagePath": "r/400/pic/cover/l/64/7c/1671_vQ2W9.jpg"
  },
  {
    "id": 3774,
    "title": "轻音少女 第二季",
    "jpTitle": "けいおん！！",
    "year": "2010",
    "score": 8.4,
    "imagePath": "r/400/pic/cover/l/73/f1/3774_hs9Fr.jpg"
  },
  {
    "id": 311,
    "title": "千与千寻",
    "jpTitle": "千と千尋の神隠し",
    "year": "2001",
    "score": 8.6,
    "imagePath": "r/400/pic/cover/l/9d/fc/311_GAg3x.jpg"
  },
  {
    "id": 183878,
    "title": "紫罗兰永恒花园",
    "jpTitle": "ヴァイオレット・エヴァーガーデン",
    "year": "2018",
    "score": 7.6,
    "imagePath": "r/400/pic/cover/l/1e/e2/183878_Fef1o.jpg"
  },
  {
    "id": 329906,
    "title": "间谍过家家",
    "jpTitle": "SPY×FAMILY",
    "year": "2022",
    "score": 7.2,
    "imagePath": "r/400/pic/cover/l/de/4a/329906_hmtVD.jpg"
  },
  {
    "id": 325585,
    "title": "无职转生～到了异世界就拿出真本事～ 第2部分",
    "jpTitle": "無職転生 ～異世界行ったら本気だす～ 第2クール",
    "year": "2021",
    "score": 8.3,
    "imagePath": "r/400/pic/cover/l/60/4d/325585_tfU01.jpg"
  },
  {
    "id": 293049,
    "title": "辉夜大小姐想让我告白?～天才们的恋爱头脑战～",
    "jpTitle": "かぐや様は告らせたい?～天才たちの恋愛頭脳戦～",
    "year": "2020",
    "score": 7.9,
    "imagePath": "r/400/pic/cover/l/36/16/293049_0e0re.jpg"
  },
  {
    "id": 2585,
    "title": "某科学的超电磁炮",
    "jpTitle": "とある科学の超電磁砲",
    "year": "2009",
    "score": 7.5,
    "imagePath": "r/400/pic/cover/l/36/e7/2585_pn2eP.jpg"
  },
  {
    "id": 179949,
    "title": "小林家的龙女仆",
    "jpTitle": "小林さんちのメイドラゴン",
    "year": "2017",
    "score": 7.4,
    "imagePath": "r/400/pic/cover/l/e9/15/179949_c2j50.jpg"
  },
  {
    "id": 3375,
    "title": "凉宫春日的消失",
    "jpTitle": "涼宮ハルヒの消失",
    "year": "2010",
    "score": 8.7,
    "imagePath": "r/400/pic/cover/l/9b/9b/3375_33BCV.jpg"
  },
  {
    "id": 317613,
    "title": "辉夜大小姐想让我告白-超级浪漫-",
    "jpTitle": "かぐや様は告らせたい-ウルトラロマンティック-",
    "year": "2022",
    "score": 8.3,
    "imagePath": "r/400/pic/cover/l/cf/9c/317613_bpGX4.jpg"
  },
  {
    "id": 326895,
    "title": "夏日重现",
    "jpTitle": "サマータイムレンダ",
    "year": "2022",
    "score": 7.5,
    "imagePath": "r/400/pic/cover/l/d9/f5/326895_j1S2n.jpg"
  }
];

const RAW_CURATED_CHARACTERS: RawCuratedCharacter[] = [
  {
    "id": 10452,
    "name": "初音未来",
    "jpName": "初音ミク",
    "workTitle": "世界计划 缤纷舞台！ feat. 初音未来",
    "imagePath": "r/400/pic/crt/l/00/71/10452_crt_UusO7.jpg"
  },
  {
    "id": 12393,
    "name": "牧濑红莉栖",
    "jpName": "牧瀬紅莉栖",
    "workTitle": "命运石之门",
    "imagePath": "r/400/pic/crt/l/f7/2a/12393_crt_HlWt6.jpg"
  },
  {
    "id": 2010,
    "name": "皮卡丘",
    "jpName": "サトシのピカチュウ",
    "workTitle": "宝可梦",
    "imagePath": "r/400/pic/crt/l/02/94/2010_crt_7rr33.jpg"
  },
  {
    "id": 87968,
    "name": "后藤一里",
    "jpName": "後藤ひとり",
    "workTitle": "孤独摇滚！",
    "imagePath": "r/400/pic/crt/l/b1/9c/87968_crt_z9LaF.jpg"
  },
  {
    "id": 304,
    "name": "惣流·明日香·兰格雷",
    "jpName": "惣流・アスカ・ラングレー",
    "workTitle": "新世纪福音战士",
    "imagePath": "r/400/pic/crt/l/d5/f7/304_crt_9b9fj.jpg"
  },
  {
    "id": 2162,
    "name": "漩涡鸣人",
    "jpName": "うずまきナルト",
    "workTitle": "火影忍者",
    "imagePath": "r/400/pic/crt/l/91/f5/2162_crt_sSWfn.jpg"
  },
  {
    "id": 12392,
    "name": "冈部伦太郎",
    "jpName": "岡部倫太郎",
    "workTitle": "命运石之门",
    "imagePath": "r/400/pic/crt/l/af/40/12392_crt_X8YKA.jpg"
  },
  {
    "id": 87973,
    "name": "伊地知虹夏",
    "jpName": "伊地知虹夏",
    "workTitle": "孤独摇滚！",
    "imagePath": "r/400/pic/crt/l/6c/af/87973_crt_3iKWh.jpg"
  },
  {
    "id": 19546,
    "name": "利威尔",
    "jpName": "リヴァイ",
    "workTitle": "进击的巨人",
    "imagePath": "r/400/pic/crt/l/e5/b3/19546_crt_UP2v0.jpg"
  },
  {
    "id": 464,
    "name": "马力欧",
    "jpName": "マリオ",
    "workTitle": "超级马力欧兄弟",
    "imagePath": "r/400/pic/crt/l/f7/38/464_crt_99y4R.jpg"
  },
  {
    "id": 6154,
    "name": "小智",
    "jpName": "サトシ",
    "workTitle": "宝可梦",
    "imagePath": "r/400/pic/crt/l/a5/b5/6154_crt_HWSVh.jpg"
  },
  {
    "id": 87975,
    "name": "喜多郁代",
    "jpName": "喜多郁代",
    "workTitle": "孤独摇滚！",
    "imagePath": "r/400/pic/crt/l/d4/f4/87975_crt_ADa0q.jpg"
  },
  {
    "id": 6500,
    "name": "宇智波佐助",
    "jpName": "うちはサスケ",
    "workTitle": "火影忍者",
    "imagePath": "r/400/pic/crt/l/e8/a3/6500_crt_ZP88c.jpg"
  },
  {
    "id": 3345,
    "name": "孙悟空",
    "jpName": "孫悟空",
    "workTitle": "龙珠",
    "imagePath": "r/400/pic/crt/l/38/a7/3345_crt_anidb.jpg"
  },
  {
    "id": 18101,
    "name": "艾伦·耶格尔",
    "jpName": "エレン・イェーガー",
    "workTitle": "进击的巨人",
    "imagePath": "r/400/pic/crt/l/e3/2f/18101_crt_343At.jpg"
  },
  {
    "id": 86246,
    "name": "芙莉莲",
    "jpName": "フリーレン",
    "workTitle": "葬送的芙莉莲",
    "imagePath": "r/400/pic/crt/l/b5/b6/86246_crt_L0Zmt.jpg"
  },
  {
    "id": 10440,
    "name": "晓美焰",
    "jpName": "暁美ほむら",
    "workTitle": "魔法少女小圆",
    "imagePath": "r/400/pic/crt/l/b6/ba/10440_crt_2J4ir.jpg"
  },
  {
    "id": 273,
    "name": "阿尔托莉雅·潘德拉贡",
    "jpName": "アルトリア・ペンドラゴン",
    "workTitle": "Fate/stay night",
    "imagePath": "r/400/pic/crt/l/7d/58/273_crt_ZD8t5.jpg"
  },
  {
    "id": 14823,
    "name": "千反田爱瑠",
    "jpName": "千反田える",
    "workTitle": "冰菓",
    "imagePath": "r/400/pic/crt/l/f7/73/14823_crt_vdV4A.jpg"
  },
  {
    "id": 303,
    "name": "绫波零",
    "jpName": "綾波レイ",
    "workTitle": "新世纪福音战士",
    "imagePath": "r/400/pic/crt/l/c6/36/303_crt_9USuE.jpg"
  },
  {
    "id": 18102,
    "name": "三笠·阿克曼",
    "jpName": "ミカサ・アッカーマン",
    "workTitle": "进击的巨人",
    "imagePath": "r/400/pic/crt/l/21/40/18102_crt_nVMeD.jpg"
  },
  {
    "id": 87974,
    "name": "山田凉",
    "jpName": "山田リョウ",
    "workTitle": "孤独摇滚！",
    "imagePath": "r/400/pic/crt/l/63/6b/87974_crt_WflM9.jpg"
  },
  {
    "id": 6827,
    "name": "春野樱",
    "jpName": "春野サクラ",
    "workTitle": "火影忍者",
    "imagePath": "r/400/pic/crt/l/a9/8f/6827_crt_AJJiL.jpg"
  },
  {
    "id": 10439,
    "name": "鹿目圆",
    "jpName": "鹿目まどか",
    "workTitle": "魔法少女小圆",
    "imagePath": "r/400/pic/crt/l/2f/95/10439_crt_gwR7m.jpg"
  },
  {
    "id": 46465,
    "name": "洛琪希·米格路迪亚·格雷拉特",
    "jpName": "ロキシー・ミグルディア・グレイラット",
    "workTitle": "无职转生～到了异世界就拿出真本事～",
    "imagePath": "r/400/pic/crt/l/fe/d5/46465_crt_EByBv.jpg"
  },
  {
    "id": 111328,
    "name": "八奈见杏菜",
    "jpName": "八奈見杏菜",
    "workTitle": "败犬女主太多了！",
    "imagePath": "r/400/pic/crt/l/87/fc/111328_crt_mW5Z8.jpg"
  },
  {
    "id": 14822,
    "name": "折木奉太郎",
    "jpName": "折木奉太郎",
    "workTitle": "冰菓",
    "imagePath": "r/400/pic/crt/l/44/2b/14822_crt_T1Sti.jpg"
  },
  {
    "id": 467,
    "name": "秋山澪",
    "jpName": "秋山澪",
    "workTitle": "轻音少女",
    "imagePath": "r/400/pic/crt/l/2c/b7/467_crt_xTYj0.jpg"
  },
  {
    "id": 12381,
    "name": "椎名真由理",
    "jpName": "椎名まゆり",
    "workTitle": "命运石之门",
    "imagePath": "r/400/pic/crt/l/b1/87/12381_crt_x2enE.jpg"
  },
  {
    "id": 302,
    "name": "碇真嗣",
    "jpName": "碇シンジ",
    "workTitle": "新世纪福音战士",
    "imagePath": "r/400/pic/crt/l/e1/af/302_crt_ce4yO.jpg"
  },
  {
    "id": 6536,
    "name": "旗木卡卡西",
    "jpName": "はたけカカシ",
    "workTitle": "火影忍者",
    "imagePath": "r/400/pic/crt/l/93/79/6536_crt_anidb.jpg"
  },
  {
    "id": 706,
    "name": "战场原黑仪",
    "jpName": "戦場ヶ原ひたぎ",
    "workTitle": "化物语",
    "imagePath": "r/400/pic/crt/l/7d/34/706_crt_4P0VL.jpg"
  },
  {
    "id": 466,
    "name": "平泽唯",
    "jpName": "平沢唯",
    "workTitle": "轻音少女",
    "imagePath": "r/400/pic/crt/l/17/ad/466_crt_yeyF2.jpg"
  },
  {
    "id": 3575,
    "name": "御坂美琴",
    "jpName": "御坂美琴",
    "workTitle": "魔法禁书目录",
    "imagePath": "r/400/pic/crt/l/c8/f1/3575_crt_F99OI.jpg"
  },
  {
    "id": 2215,
    "name": "夜神月",
    "jpName": "夜神月",
    "workTitle": "死亡笔记",
    "imagePath": "r/400/pic/crt/l/bd/36/2215_crt_nWAZZ.jpg"
  },
  {
    "id": 604,
    "name": "中野梓",
    "jpName": "中野梓",
    "workTitle": "轻音少女",
    "imagePath": "r/400/pic/crt/l/49/89/604_crt_PB055.jpg"
  },
  {
    "id": 12394,
    "name": "阿万音铃羽",
    "jpName": "阿万音鈴羽",
    "workTitle": "命运石之门",
    "imagePath": "r/400/pic/crt/l/ef/dd/12394_crt_P8QAo.jpg"
  },
  {
    "id": 127791,
    "name": "千早爱音",
    "jpName": "千早愛音",
    "workTitle": "BanG Dream! It's MyGO!!!!!",
    "imagePath": "r/400/pic/crt/l/87/3b/127791_crt_lLVav.jpg"
  },
  {
    "id": 4,
    "name": "古河渚",
    "jpName": "古河渚",
    "workTitle": "CLANNAD",
    "imagePath": "r/400/pic/crt/l/e9/cf/4_crt_ZeUZW.jpg"
  },
  {
    "id": 10446,
    "name": "丘比",
    "jpName": "キュゥべえ",
    "workTitle": "魔法少女小圆",
    "imagePath": "r/400/pic/crt/l/f9/83/10446_crt_GU53h.jpg"
  },
  {
    "id": 86247,
    "name": "菲伦",
    "jpName": "フェルン",
    "workTitle": "葬送的芙莉莲",
    "imagePath": "r/400/pic/crt/l/38/6d/86247_crt_K4gRr.jpg"
  },
  {
    "id": 12814,
    "name": "小霞",
    "jpName": "カスミ",
    "workTitle": "宝可梦",
    "imagePath": "r/400/pic/crt/l/e7/29/12814_crt_4mbSb.jpg"
  },
  {
    "id": 11715,
    "name": "碧姬",
    "jpName": "ピーチ",
    "workTitle": "超级马力欧兄弟",
    "imagePath": "r/400/pic/crt/l/e3/25/11715_crt_aR2Bj.jpg"
  },
  {
    "id": 46464,
    "name": "艾莉丝·格雷拉特",
    "jpName": "エリス・グレイラット",
    "workTitle": "无职转生～到了异世界就拿出真本事～",
    "imagePath": "r/400/pic/crt/l/38/47/46464_crt_3AIdW.jpg"
  },
  {
    "id": 127792,
    "name": "要乐奈",
    "jpName": "要楽奈",
    "workTitle": "",
    "imagePath": "r/400/pic/crt/l/c2/a9/127792_crt_9G2va.jpg"
  },
  {
    "id": 127793,
    "name": "长崎爽世",
    "jpName": "長崎そよ",
    "workTitle": "",
    "imagePath": "r/400/pic/crt/l/32/2d/127793_crt_Rx0F0.jpg"
  },
  {
    "id": 127794,
    "name": "椎名立希",
    "jpName": "椎名立希",
    "workTitle": "",
    "imagePath": "r/400/pic/crt/l/9e/e9/127794_crt_BGACG.jpg"
  },
  {
    "id": 127795,
    "name": "シャルロット",
    "jpName": "シャルロット",
    "workTitle": "",
    "imagePath": "r/400/pic/crt/l/80/57/127795_crt_MNTOo.jpg"
  }
];

export const CURATED_BGM_ANIME: BgmAnimeAsset[] = RAW_CURATED_ANIME.map((item) => withPreview({
  id: item.id,
  title: item.title,
  jpTitle: item.jpTitle,
  year: item.year,
  score: item.score,
  image: toProxiedBgmImage(item.imagePath),
}));

export const CURATED_BGM_CHARACTERS: BgmCharacterAsset[] = RAW_CURATED_CHARACTERS.map((item) => withPreview({
  id: item.id,
  name: item.name,
  jpName: item.jpName,
  workTitle: item.workTitle,
  image: toProxiedBgmImage(item.imagePath),
}));
