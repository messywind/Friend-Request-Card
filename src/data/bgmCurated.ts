import { withPreview } from '../utils/assetPreview';
import { BgmAnimeAsset, BgmCharacterAsset } from '../utils/bgmApi';

/**
 * Curated popular Anime (Bilibili top play/follow + Guochuang + classics)
 * and Characters (Genshin / HSR / Band Girls / Blue Archive / Top Anime).
 * All assets are pre-converted to local static WebP under `public/curated/`
 * with semantic kebab-case filenames for 0ms upstream latency and 100% same-origin PNG export.
 */

const RAW_CURATED_ANIME: Array<Omit<BgmAnimeAsset, 'previewImage'>> = [
  {
    "id": 428735,
    "title": "BanG Dream! It's MyGO!!!!!",
    "jpTitle": "BanG Dream! It's MyGO!!!!!",
    "year": "2023",
    "score": 7.9,
    "aliases": [
      "mygo",
      "迷子",
      "邦邦"
    ],
    "image": "/curated/anime/bang-dream-mygo.webp"
  },
  {
    "id": 454684,
    "title": "BanG Dream! Ave Mujica",
    "jpTitle": "BanG Dream! Ave Mujica",
    "year": "2025",
    "score": 7.5,
    "aliases": [
      "mujica",
      "母鸡卡",
      "颂乐人偶"
    ],
    "image": "/curated/anime/bang-dream-ave-mujica.webp"
  },
  {
    "id": 431767,
    "title": "少女乐队的呐喊",
    "jpTitle": "ガールズバンドクライ",
    "year": "2024",
    "score": 7.8,
    "aliases": [
      "gbc"
    ],
    "image": "/curated/anime/girls-band-cry.webp"
  },
  {
    "id": 328609,
    "title": "孤独摇滚！",
    "jpTitle": "ぼっち・ざ・ろっく！",
    "year": "2022",
    "score": 8.4,
    "aliases": [
      "波奇",
      "bocchi"
    ],
    "image": "/curated/anime/bocchi-the-rock.webp"
  },
  {
    "id": 400602,
    "title": "葬送的芙莉莲",
    "jpTitle": "葬送のフリーレン",
    "year": "2023",
    "score": 8.7,
    "aliases": [
      "芙莉莲",
      "frieren"
    ],
    "image": "/curated/anime/frieren.webp"
  },
  {
    "id": 245665,
    "title": "鬼灭之刃",
    "jpTitle": "鬼滅の刃",
    "year": "2019",
    "score": 7.5,
    "aliases": [
      "鬼灭"
    ],
    "image": "/curated/anime/demon-slayer.webp"
  },
  {
    "id": 294993,
    "title": "咒术回战",
    "jpTitle": "呪術廻戦",
    "year": "2020",
    "score": 7.6,
    "aliases": [
      "咒回",
      "jjk"
    ],
    "image": "/curated/anime/jujutsu-kaisen.webp"
  },
  {
    "id": 329906,
    "title": "间谍过家家",
    "jpTitle": "SPY×FAMILY",
    "year": "2022",
    "score": 7.4,
    "aliases": [
      "阿尼亚",
      "间谍"
    ],
    "image": "/curated/anime/spy-x-family.webp"
  },
  {
    "id": 386809,
    "title": "我推的孩子",
    "jpTitle": "【推しの子】",
    "year": "2023",
    "score": 7.6,
    "aliases": [
      "我推"
    ],
    "image": "/curated/anime/oshi-no-ko.webp"
  },
  {
    "id": 464376,
    "title": "败犬女主太多了！",
    "jpTitle": "負けヒロインが多すぎる！",
    "year": "2024",
    "score": 8,
    "aliases": [
      "败犬女主",
      "老八"
    ],
    "image": "/curated/anime/makeine.webp"
  },
  {
    "id": 467461,
    "title": "胆大党",
    "jpTitle": "ダンダダン",
    "year": "2024",
    "score": 8.1,
    "aliases": [
      "当哒当",
      "dandadan"
    ],
    "image": "/curated/anime/dandadan.webp"
  },
  {
    "id": 395495,
    "title": "迷宫饭",
    "jpTitle": "ダンジョン飯",
    "year": "2024",
    "score": 8.3,
    "aliases": [
      "迷宫饭"
    ],
    "image": "/curated/anime/dungeon-meshi.webp"
  },
  {
    "id": 420628,
    "title": "药屋少女的呢喃",
    "jpTitle": "薬屋のひとりごと",
    "year": "2023",
    "score": 8.2,
    "aliases": [
      "药屋",
      "猫猫"
    ],
    "image": "/curated/anime/apothecary-diaries.webp"
  },
  {
    "id": 321885,
    "title": "链锯人",
    "jpTitle": "チェンソーマン",
    "year": "2022",
    "score": 7.8,
    "aliases": [
      "电锯人",
      "csm"
    ],
    "image": "/curated/anime/chainsaw-man.webp"
  },
  {
    "id": 55770,
    "title": "进击的巨人",
    "jpTitle": "進撃の巨人",
    "year": "2013",
    "score": 8.4,
    "aliases": [
      "巨人",
      "aot"
    ],
    "image": "/curated/anime/attack-on-titan.webp"
  },
  {
    "id": 265,
    "title": "新世纪福音战士",
    "jpTitle": "新世紀エヴァンゲリオン",
    "year": "1995",
    "score": 8.7,
    "aliases": [
      "eva"
    ],
    "image": "/curated/anime/neon-genesis-evangelion.webp"
  },
  {
    "id": 10380,
    "title": "命运石之门",
    "jpTitle": "STEINS;GATE",
    "year": "2011",
    "score": 8.8,
    "aliases": [
      "石头门"
    ],
    "image": "/curated/anime/steins-gate.webp"
  },
  {
    "id": 9717,
    "title": "魔法少女小圆",
    "jpTitle": "魔法少女まどか☆マギカ",
    "year": "2011",
    "score": 8.6,
    "aliases": [
      "小圆"
    ],
    "image": "/curated/anime/madoka-magica.webp"
  },
  {
    "id": 364450,
    "title": "莉可丽丝",
    "jpTitle": "リコリス・リコイル",
    "year": "2022",
    "score": 6.8,
    "aliases": [
      "蒜",
      "千束"
    ],
    "image": "/curated/anime/lycoris-recoil.webp"
  },
  {
    "id": 1424,
    "title": "轻音少女",
    "jpTitle": "けいおん！",
    "year": "2009",
    "score": 8.3,
    "aliases": [
      "轻音",
      "kon"
    ],
    "image": "/curated/anime/k-on.webp"
  },
  {
    "id": 27364,
    "title": "冰菓",
    "jpTitle": "氷菓",
    "year": "2012",
    "score": 8.1,
    "aliases": [
      "冰果"
    ],
    "image": "/curated/anime/hyouka.webp"
  },
  {
    "id": 160209,
    "title": "你的名字。",
    "jpTitle": "君の名は。",
    "year": "2016",
    "score": 8.1,
    "aliases": [
      "君名"
    ],
    "image": "/curated/anime/your-name.webp"
  },
  {
    "id": 362577,
    "title": "铃芽之旅",
    "jpTitle": "すずめの戸締まり",
    "year": "2022",
    "score": 7.4,
    "aliases": [
      "铃芽"
    ],
    "image": "/curated/anime/suzume.webp"
  },
  {
    "id": 311,
    "title": "千与千寻",
    "jpTitle": "千と千尋の神隠し",
    "year": "2001",
    "score": 8.6,
    "aliases": [
      "宫崎骏"
    ],
    "image": "/curated/anime/spirited-away.webp"
  },
  {
    "id": 876,
    "title": "CLANNAD 〜AFTER STORY〜",
    "jpTitle": "CLANNAD 〜AFTER STORY〜",
    "year": "2008",
    "score": 9.2,
    "aliases": [
      "clannad",
      "团子大家族"
    ],
    "image": "/curated/anime/clannad-after-story.webp"
  },
  {
    "id": 10639,
    "title": "Fate/Zero",
    "jpTitle": "Fate/Zero",
    "year": "2011",
    "score": 8.1,
    "aliases": [
      "fz",
      "fate"
    ],
    "image": "/curated/anime/fate-zero.webp"
  },
  {
    "id": 9912,
    "title": "日常",
    "jpTitle": "日常",
    "year": "2011",
    "score": 8.5,
    "aliases": [
      "京阿尼"
    ],
    "image": "/curated/anime/nichijou.webp"
  },
  {
    "id": 277554,
    "title": "无职转生",
    "jpTitle": "無職転生",
    "year": "2021",
    "score": 8,
    "aliases": [
      "无职"
    ],
    "image": "/curated/anime/mushoku-tensei.webp"
  },
  {
    "id": 248175,
    "title": "辉夜大小姐想让我告白",
    "jpTitle": "かぐや様は告らせたい",
    "year": "2019",
    "score": 8,
    "aliases": [
      "辉夜"
    ],
    "image": "/curated/anime/kaguya-sama.webp"
  },
  {
    "id": 1773,
    "title": "死亡笔记",
    "jpTitle": "DEATH NOTE",
    "year": "2006",
    "score": 8.4,
    "aliases": [
      "小本本"
    ],
    "image": "/curated/anime/death-note.webp"
  },
  {
    "id": 8028747,
    "title": "凡人修仙传",
    "jpTitle": "77.8亿次播放",
    "year": "",
    "score": 9.7,
    "aliases": [
      "国创",
      "国漫"
    ],
    "image": "/curated/anime/fanren-xiuxian-zhuan.webp"
  },
  {
    "id": 8045969,
    "title": "牧神记",
    "jpTitle": "23.2亿次播放",
    "year": "",
    "score": 9.6,
    "aliases": [
      "国创",
      "国漫"
    ],
    "image": "/curated/anime/mushenji.webp"
  },
  {
    "id": 8002543,
    "title": "狐妖小红娘",
    "jpTitle": "10.7亿次播放",
    "year": "",
    "score": 9.5,
    "aliases": [
      "国创",
      "国漫"
    ],
    "image": "/curated/anime/fox-spirit-matchmaker.webp"
  },
  {
    "id": 8022088,
    "title": "灵笼 第一季",
    "jpTitle": "7.9亿次播放",
    "year": "",
    "score": 9.6,
    "aliases": [
      "国创",
      "国漫"
    ],
    "image": "/curated/anime/ling-cage-s1.webp"
  },
  {
    "id": 7148001,
    "title": "剧场版 咒术回战 0",
    "jpTitle": "1341.8万追番",
    "year": "",
    "score": 8.8,
    "aliases": [
      "b站热门",
      "番剧"
    ],
    "image": "/curated/anime/jujutsu-kaisen-0.webp"
  },
  {
    "id": 7121542,
    "title": "紫罗兰永恒花园",
    "jpTitle": "985.3万追番",
    "year": "",
    "score": 9.8,
    "aliases": [
      "b站热门",
      "番剧"
    ],
    "image": "/curated/anime/violet-evergarden.webp"
  },
  {
    "id": 7136198,
    "title": "堀与宫村",
    "jpTitle": "898.7万追番",
    "year": "",
    "score": 9.8,
    "aliases": [
      "b站热门",
      "番剧"
    ],
    "image": "/curated/anime/horimiya.webp"
  },
  {
    "id": 7138939,
    "title": "工作细胞：细胞大作战",
    "jpTitle": "897.1万追剧",
    "year": "",
    "score": 9.2,
    "aliases": [
      "b站热门",
      "番剧"
    ],
    "image": "/curated/anime/cells-at-work.webp"
  },
  {
    "id": 7139462,
    "title": "国王排名",
    "jpTitle": "882.8万追番",
    "year": "",
    "score": 7,
    "aliases": [
      "b站热门",
      "番剧"
    ],
    "image": "/curated/anime/ranking-of-kings.webp"
  },
  {
    "id": 7105800,
    "title": "小林家的龙女仆",
    "jpTitle": "868.8万追番",
    "year": "",
    "score": 9.7,
    "aliases": [
      "b站热门",
      "番剧"
    ],
    "image": "/curated/anime/miss-kobayashi-dragon-maid.webp"
  },
  {
    "id": 7125733,
    "title": "青春猪头少年不会梦到兔女郎学姐",
    "jpTitle": "863.1万追番",
    "year": "",
    "score": 9.8,
    "aliases": [
      "b站热门",
      "番剧"
    ],
    "image": "/curated/anime/rascal-bunny-girl-senpai.webp"
  },
  {
    "id": 7138221,
    "title": "关于我转生变成史莱姆这档事 转生史莱姆日记",
    "jpTitle": "836.9万追番",
    "year": "",
    "score": 9.7,
    "aliases": [
      "b站热门",
      "番剧"
    ],
    "image": "/curated/anime/tensura-slime-diaries.webp"
  },
  {
    "id": 7139431,
    "title": "JOJO的奇妙冒险 石之海",
    "jpTitle": "831.8万追番",
    "year": "",
    "score": 9.8,
    "aliases": [
      "b站热门",
      "番剧"
    ],
    "image": "/curated/anime/jojo-stone-ocean.webp"
  },
  {
    "id": 7145208,
    "title": "刀剑神域进击篇：无星之夜",
    "jpTitle": "809.8万追剧",
    "year": "",
    "score": 9.6,
    "aliases": [
      "b站热门",
      "番剧"
    ],
    "image": "/curated/anime/sword-art-online-progressive.webp"
  },
  {
    "id": 7105997,
    "title": "埃罗芒阿老师",
    "jpTitle": "771.6万追番",
    "year": "",
    "score": 9.3,
    "aliases": [
      "b站热门",
      "番剧"
    ],
    "image": "/curated/anime/eromanga-sensei.webp"
  },
  {
    "id": 7106339,
    "title": "欢迎来到实力至上主义的教室",
    "jpTitle": "762.3万追番",
    "year": "",
    "score": 8.9,
    "aliases": [
      "b站热门",
      "番剧"
    ],
    "image": "/curated/anime/classroom-of-the-elite.webp"
  },
  {
    "id": 7101699,
    "title": "四月是你的谎言",
    "jpTitle": "724.7万追番",
    "year": "",
    "score": 9.8,
    "aliases": [
      "b站热门",
      "番剧"
    ],
    "image": "/curated/anime/your-lie-in-april.webp"
  },
  {
    "id": 7148811,
    "title": "夏目友人帐 第七季",
    "jpTitle": "715.6万追番",
    "year": "",
    "score": 9.9,
    "aliases": [
      "b站热门",
      "番剧"
    ],
    "image": "/curated/anime/natsume-book-of-friends.webp"
  },
  {
    "id": 7129590,
    "title": "Re：从零开始的异世界生活 新编集版",
    "jpTitle": "710.1万追番",
    "year": "",
    "score": 9.6,
    "aliases": [
      "b站热门",
      "番剧"
    ],
    "image": "/curated/anime/re-zero.webp"
  },
  {
    "id": 7102576,
    "title": "OVERLORD",
    "jpTitle": "696.8万追番",
    "year": "",
    "score": 9.6,
    "aliases": [
      "b站热门",
      "番剧"
    ],
    "image": "/curated/anime/overlord.webp"
  },
  {
    "id": 7129358,
    "title": "因为太怕痛就全点防御力了",
    "jpTitle": "691.5万追番",
    "year": "",
    "score": 9,
    "aliases": [
      "b站热门",
      "番剧"
    ],
    "image": "/curated/anime/bofuri.webp"
  },
  {
    "id": 7104340,
    "title": "中二病也要谈恋爱！",
    "jpTitle": "687.3万追番",
    "year": "",
    "score": 9.8,
    "aliases": [
      "b站热门",
      "番剧"
    ],
    "image": "/curated/anime/chuunibyou.webp"
  },
  {
    "id": 7129325,
    "title": "某科学的超电磁炮T",
    "jpTitle": "683.6万追番",
    "year": "",
    "score": 9.8,
    "aliases": [
      "b站热门",
      "番剧"
    ],
    "image": "/curated/anime/railgun-t.webp"
  },
  {
    "id": 7102572,
    "title": "Charlotte",
    "jpTitle": "657.2万追番",
    "year": "",
    "score": 9.5,
    "aliases": [
      "b站热门",
      "番剧"
    ],
    "image": "/curated/anime/charlotte.webp"
  },
  {
    "id": 7147265,
    "title": "名侦探柯南：零的执行人",
    "jpTitle": "639万追剧",
    "year": "",
    "score": 7.6,
    "aliases": [
      "b站热门",
      "番剧"
    ],
    "image": "/curated/anime/detective-conan-zero.webp"
  },
  {
    "id": 7103450,
    "title": "在下坂本，有何贵干？",
    "jpTitle": "634.8万追番",
    "year": "",
    "score": 9.4,
    "aliases": [
      "b站热门",
      "番剧"
    ],
    "image": "/curated/anime/sakamoto-desu-ga.webp"
  },
  {
    "id": 7106312,
    "title": "徒然喜欢你",
    "jpTitle": "631.5万追番",
    "year": "",
    "score": 9.7,
    "aliases": [
      "b站热门",
      "番剧"
    ],
    "image": "/curated/anime/tsurezure-children.webp"
  },
  {
    "id": 7136167,
    "title": "转生成蜘蛛又怎样！",
    "jpTitle": "629万追番",
    "year": "",
    "score": 7.9,
    "aliases": [
      "b站热门",
      "番剧"
    ],
    "image": "/curated/anime/so-im-a-spider.webp"
  },
  {
    "id": 7134230,
    "title": "总之就是非常可爱",
    "jpTitle": "610.3万追番",
    "year": "",
    "score": 9.5,
    "aliases": [
      "b站热门",
      "番剧"
    ],
    "image": "/curated/anime/tonikawa.webp"
  },
  {
    "id": 7132998,
    "title": "我的青春恋爱物语果然有问题。完",
    "jpTitle": "608.6万追番",
    "year": "",
    "score": 8.9,
    "aliases": [
      "b站热门",
      "番剧"
    ],
    "image": "/curated/anime/oregairu-climax.webp"
  },
  {
    "id": 7124625,
    "title": "Angels of Death",
    "jpTitle": "589.8万追番",
    "year": "",
    "score": 9.6,
    "aliases": [
      "b站热门",
      "番剧"
    ],
    "image": "/curated/anime/angels-of-death.webp"
  },
  {
    "id": 7124581,
    "title": "碧蓝之海",
    "jpTitle": "574.5万追番",
    "year": "",
    "score": 9.9,
    "aliases": [
      "b站热门",
      "番剧"
    ],
    "image": "/curated/anime/grand-blue.webp"
  },
  {
    "id": 7129366,
    "title": "虚构推理",
    "jpTitle": "569万追番",
    "year": "",
    "score": 9.2,
    "aliases": [
      "b站热门",
      "番剧"
    ],
    "image": "/curated/anime/in-spectre.webp"
  },
  {
    "id": 7102580,
    "title": "干物妹！小埋",
    "jpTitle": "563.4万追番",
    "year": "",
    "score": 9.4,
    "aliases": [
      "b站热门",
      "番剧"
    ],
    "image": "/curated/anime/umaru-chan.webp"
  },
  {
    "id": 7100835,
    "title": "我们仍未知道那天所看见的花的名字。",
    "jpTitle": "554万追番",
    "year": "",
    "score": 9.6,
    "aliases": [
      "b站热门",
      "番剧"
    ],
    "image": "/curated/anime/anohana.webp"
  },
  {
    "id": 7144909,
    "title": "命运-冠位指定 -神圣圆桌领域卡美洛- 前篇 漂泊的银之臂",
    "jpTitle": "545.2万追番",
    "year": "",
    "score": 3.9,
    "aliases": [
      "b站热门",
      "番剧"
    ],
    "image": "/curated/anime/fgo-camelot.webp"
  },
  {
    "id": 7141417,
    "title": "夏日重现",
    "jpTitle": "545.1万追番",
    "year": "",
    "score": 9.8,
    "aliases": [
      "b站热门",
      "番剧"
    ],
    "image": "/curated/anime/summertime-render.webp"
  },
  {
    "id": 7139481,
    "title": "世界顶尖的暗杀者,转生为异世界贵族",
    "jpTitle": "531.2万追番",
    "year": "",
    "score": 9.2,
    "aliases": [
      "b站热门",
      "番剧"
    ],
    "image": "/curated/anime/worlds-finest-assassin.webp"
  },
  {
    "id": 7128625,
    "title": "这个勇者明明超强却过分慎重",
    "jpTitle": "531.2万追番",
    "year": "",
    "score": 9.7,
    "aliases": [
      "b站热门",
      "番剧"
    ],
    "image": "/curated/anime/cautious-hero.webp"
  },
  {
    "id": 7100184,
    "title": "NO GAME NO LIFE 游戏人生",
    "jpTitle": "528.9万追番",
    "year": "",
    "score": 9.8,
    "aliases": [
      "b站热门",
      "番剧"
    ],
    "image": "/curated/anime/no-game-no-life.webp"
  },
  {
    "id": 7129310,
    "title": "异度侵入 ID:INVADED",
    "jpTitle": "520.8万追番",
    "year": "",
    "score": 9.8,
    "aliases": [
      "b站热门",
      "番剧"
    ],
    "image": "/curated/anime/id-invaded.webp"
  },
  {
    "id": 7126284,
    "title": "盾之勇者成名录",
    "jpTitle": "519.8万追番",
    "year": "",
    "score": 7.4,
    "aliases": [
      "b站热门",
      "番剧"
    ],
    "image": "/curated/anime/shield-hero.webp"
  },
  {
    "id": 7138157,
    "title": "银魂",
    "jpTitle": "519.3万追番",
    "year": "",
    "score": 9.9,
    "aliases": [
      "b站热门",
      "番剧"
    ],
    "image": "/curated/anime/gintama.webp"
  },
  {
    "id": 7128324,
    "title": "犬夜叉",
    "jpTitle": "5.8亿次播放",
    "year": "",
    "score": 9.8,
    "aliases": [
      "b站热门",
      "番剧"
    ],
    "image": "/curated/anime/inuyasha.webp"
  },
  {
    "id": 7106422,
    "title": "黑色四叶草",
    "jpTitle": "5.1亿次播放",
    "year": "",
    "score": 9.5,
    "aliases": [
      "b站热门",
      "番剧"
    ],
    "image": "/curated/anime/black-clover.webp"
  },
  {
    "id": 7105070,
    "title": "齐木楠雄的灾难（日播&精选版）",
    "jpTitle": "4.1亿次播放",
    "year": "",
    "score": 9.6,
    "aliases": [
      "b站热门",
      "番剧"
    ],
    "image": "/curated/anime/saiki-k.webp"
  },
  {
    "id": 7101376,
    "title": "家庭教师HITMAN REBORN!",
    "jpTitle": "3.2亿次播放",
    "year": "",
    "score": 9.9,
    "aliases": [
      "b站热门",
      "番剧"
    ],
    "image": "/curated/anime/katekyo-hitman-reborn.webp"
  },
  {
    "id": 8148315,
    "title": "伍六七之记忆碎片",
    "jpTitle": "1398.9万追番",
    "year": "",
    "score": 7.8,
    "aliases": [
      "国创",
      "国漫",
      "b站"
    ],
    "image": "/curated/anime/scissor-seven.webp"
  },
  {
    "id": 8458611,
    "title": "灵笼:落子无悔",
    "jpTitle": "1171.4万追番",
    "year": "",
    "score": 9.2,
    "aliases": [
      "国创",
      "国漫",
      "b站"
    ],
    "image": "/curated/anime/ling-cage-luozi.webp"
  },
  {
    "id": 8458615,
    "title": "仙王的日常生活 第六季",
    "jpTitle": "1123.7万追番",
    "year": "",
    "score": 9.2,
    "aliases": [
      "国创",
      "国漫",
      "b站"
    ],
    "image": "/curated/anime/daily-life-of-immortal-king.webp"
  },
  {
    "id": 8135220,
    "title": "时光代理人",
    "jpTitle": "1037万追番",
    "year": "",
    "score": 9.8,
    "aliases": [
      "国创",
      "国漫",
      "b站"
    ],
    "image": "/curated/anime/link-click.webp"
  },
  {
    "id": 8133323,
    "title": "雾山五行",
    "jpTitle": "937.2万追番",
    "year": "",
    "score": 9.9,
    "aliases": [
      "国创",
      "国漫",
      "b站"
    ],
    "image": "/curated/anime/fog-hill-of-five-elements.webp"
  },
  {
    "id": 8128763,
    "title": "天官赐福",
    "jpTitle": "928.1万追番",
    "year": "",
    "score": 8.9,
    "aliases": [
      "国创",
      "国漫",
      "b站"
    ],
    "image": "/curated/anime/heaven-officials-blessing.webp"
  },
  {
    "id": 8101733,
    "title": "罗小黑战记",
    "jpTitle": "919.2万追番",
    "year": "",
    "score": 9.9,
    "aliases": [
      "国创",
      "国漫",
      "b站"
    ],
    "image": "/curated/anime/legend-of-luoxiaohei.webp"
  },
  {
    "id": 8173941,
    "title": "百妖谱·洛阳篇",
    "jpTitle": "765.4万追番",
    "year": "",
    "score": 9.7,
    "aliases": [
      "国创",
      "国漫",
      "b站"
    ],
    "image": "/curated/anime/bai-yao-pu.webp"
  },
  {
    "id": 8126257,
    "title": "三体",
    "jpTitle": "688.8万追番",
    "year": "",
    "score": 8.2,
    "aliases": [
      "国创",
      "国漫",
      "b站"
    ],
    "image": "/curated/anime/three-body-problem.webp"
  }
];

const RAW_CURATED_CHARACTERS: Array<Omit<BgmCharacterAsset, 'previewImage'>> = [
  {
    "id": 627691,
    "name": "五条悟",
    "jpName": "五条悟",
    "workTitle": "咒术回战",
    "aliases": [
      "5t5"
    ],
    "image": "/curated/characters/jjk-gojo-satoru.webp"
  },
  {
    "id": 545627,
    "name": "利威尔",
    "jpName": "リヴァイ",
    "workTitle": "进击的巨人",
    "aliases": [
      "兵长"
    ],
    "image": "/curated/characters/aot-levi.webp"
  },
  {
    "id": 500027,
    "name": "奇犽",
    "jpName": "キルア=ゾルディック",
    "workTitle": "全职猎人",
    "aliases": [
      "奇犽"
    ],
    "image": "/curated/characters/hxh-killua.webp"
  },
  {
    "id": 540882,
    "name": "艾伦·耶格尔",
    "jpName": "エレン・イェーガー",
    "workTitle": "进击的巨人",
    "aliases": [
      "艾伦"
    ],
    "image": "/curated/characters/aot-eren-yeager.webp"
  },
  {
    "id": 500417,
    "name": "鲁路修",
    "jpName": "ルルーシュ・ランペルージ",
    "workTitle": "反叛的鲁路修",
    "aliases": [
      "zero"
    ],
    "image": "/curated/characters/geass-lelouch.webp"
  },
  {
    "id": 500071,
    "name": "L",
    "jpName": "エル・ローライト",
    "workTitle": "死亡笔记",
    "aliases": [
      "龙崎"
    ],
    "image": "/curated/characters/deathnote-l.webp"
  },
  {
    "id": 587275,
    "name": "金木研",
    "jpName": "金木研",
    "workTitle": "东京喰种",
    "aliases": [
      "金木"
    ],
    "image": "/curated/characters/tg-kaneki-ken.webp"
  },
  {
    "id": 540881,
    "name": "三笠·阿克曼",
    "jpName": "ミカサ・アッカーマン",
    "workTitle": "进击的巨人",
    "aliases": [
      "三笠"
    ],
    "image": "/curated/characters/aot-mikasa.webp"
  },
  {
    "id": 500422,
    "name": "格斯",
    "jpName": "ガッツ",
    "workTitle": "剑风传奇",
    "aliases": [
      "嘎子"
    ],
    "image": "/curated/characters/berserk-guts.webp"
  },
  {
    "id": 626824,
    "name": "猫猫",
    "jpName": "猫猫",
    "workTitle": "药屋少女的呢喃",
    "aliases": [
      "药屋"
    ],
    "image": "/curated/characters/apothecary-maomao.webp"
  },
  {
    "id": 676754,
    "name": "芙莉莲",
    "jpName": "フリーレン",
    "workTitle": "葬送的芙莉莲",
    "aliases": [
      "老太婆"
    ],
    "image": "/curated/characters/frieren-frieren.webp"
  },
  {
    "id": 534470,
    "name": "牧濑红莉栖",
    "jpName": "牧瀬紅莉栖",
    "workTitle": "命运石之门",
    "aliases": [
      "助手"
    ],
    "image": "/curated/characters/sg-makise-kurisu.webp"
  },
  {
    "id": 637080,
    "name": "玛奇玛",
    "jpName": "マキマ",
    "workTitle": "链锯人",
    "aliases": [
      "坏女人"
    ],
    "image": "/curated/characters/csm-makima.webp"
  },
  {
    "id": 500014,
    "name": "宇智波鼬",
    "jpName": "うちはイタチ",
    "workTitle": "火影忍者",
    "aliases": [
      "鼬神"
    ],
    "image": "/curated/characters/naruto-itachi.webp"
  },
  {
    "id": 500085,
    "name": "旗木卡卡西",
    "jpName": "はたけカカシ",
    "workTitle": "火影忍者",
    "aliases": [
      "卡卡西"
    ],
    "image": "/curated/characters/naruto-kakashi.webp"
  },
  {
    "id": 535252,
    "name": "冈部伦太郎",
    "jpName": "岡部倫太郎",
    "workTitle": "命运石之门",
    "aliases": [
      "凤凰院凶真"
    ],
    "image": "/curated/characters/sg-okabe-rintaro.webp"
  },
  {
    "id": 627212,
    "name": "虎杖悠仁",
    "jpName": "虎杖悠仁",
    "workTitle": "咒术回战",
    "aliases": [
      "虎杖"
    ],
    "image": "/curated/characters/jjk-itadori-yuji.webp"
  },
  {
    "id": 627222,
    "name": "樱岛麻衣",
    "jpName": "桜島麻衣",
    "workTitle": "青春猪头少年",
    "aliases": [
      "麻衣学姐"
    ],
    "image": "/curated/characters/aobuta-sakurajima-mai.webp"
  },
  {
    "id": 630102,
    "name": "电次",
    "jpName": "デンジ",
    "workTitle": "链锯人",
    "aliases": [
      "电锯人"
    ],
    "image": "/curated/characters/csm-denji.webp"
  },
  {
    "id": 500080,
    "name": "夜神月",
    "jpName": "夜神月",
    "workTitle": "死亡笔记",
    "aliases": [
      "基拉"
    ],
    "image": "/curated/characters/deathnote-yagami-light.webp"
  },
  {
    "id": 637079,
    "name": "帕瓦",
    "jpName": "パワー",
    "workTitle": "链锯人",
    "aliases": [
      "血魔"
    ],
    "image": "/curated/characters/csm-power.webp"
  },
  {
    "id": 590169,
    "name": "薇尔莉特",
    "jpName": "ヴァイオレット・エヴァーガーデン",
    "workTitle": "紫罗兰永恒花园",
    "aliases": [
      "紫罗兰"
    ],
    "image": "/curated/characters/violet-evergarden.webp"
  },
  {
    "id": 620649,
    "name": "四宫辉夜",
    "jpName": "四宮かぐや",
    "workTitle": "辉夜大小姐",
    "aliases": [
      "辉夜"
    ],
    "image": "/curated/characters/kaguya-shinomiya.webp"
  },
  {
    "id": 500011,
    "name": "爱德华·艾尔利克",
    "jpName": "エドワード・エルリック",
    "workTitle": "钢之炼金术师",
    "aliases": [
      "豆丁"
    ],
    "image": "/curated/characters/fma-edward-elric.webp"
  },
  {
    "id": 500017,
    "name": "漩涡鸣人",
    "jpName": "うずまきナルト",
    "workTitle": "火影忍者",
    "aliases": [
      "鸣人"
    ],
    "image": "/curated/characters/naruto-uzumaki.webp"
  },
  {
    "id": 626071,
    "name": "灶门炭治郎",
    "jpName": "竈門炭治郎",
    "workTitle": "鬼灭之刃",
    "aliases": [
      "炭治郎"
    ],
    "image": "/curated/characters/kny-kamado-tanjiro.webp"
  },
  {
    "id": 626635,
    "name": "伏黑惠",
    "jpName": "伏黒恵",
    "workTitle": "咒术回战",
    "aliases": [
      "惠惠"
    ],
    "image": "/curated/characters/jjk-fushiguro-megumi.webp"
  },
  {
    "id": 633676,
    "name": "喜多川海梦",
    "jpName": "喜多川海夢",
    "workTitle": "更衣人偶坠入爱河",
    "aliases": [
      "海梦"
    ],
    "image": "/curated/characters/bisque-kitagawa-marin.webp"
  },
  {
    "id": 589361,
    "name": "惠惠",
    "jpName": "めぐみん",
    "workTitle": "为美好的世界献上祝福！",
    "aliases": [
      "爆裂魔法"
    ],
    "image": "/curated/characters/konosuba-megumin.webp"
  },
  {
    "id": 588575,
    "name": "雷姆",
    "jpName": "レム",
    "workTitle": "Re：从零开始",
    "aliases": [
      "蕾姆"
    ],
    "image": "/curated/characters/rezero-rem.webp"
  },
  {
    "id": 500672,
    "name": "坂田银时",
    "jpName": "坂田銀時",
    "workTitle": "银魂",
    "aliases": [
      "银桑"
    ],
    "image": "/curated/characters/gintama-sakata-gintoki.webp"
  },
  {
    "id": 507156,
    "name": "初音未来",
    "jpName": "初音ミク",
    "workTitle": "Vocaloid / 世界计划",
    "aliases": [
      "miku"
    ],
    "image": "/curated/characters/vocaloid-hatsune-miku.webp"
  },
  {
    "id": 802094,
    "name": "千早爱音",
    "jpName": "千早愛音",
    "workTitle": "BanG Dream! It's MyGO!!!!!",
    "aliases": [
      "爱音",
      "圣爱音"
    ],
    "image": "/curated/characters/mygo-chihaya-anon.webp"
  },
  {
    "id": 802093,
    "name": "长崎爽世",
    "jpName": "長崎そよ",
    "workTitle": "BanG Dream! It's MyGO!!!!!",
    "aliases": [
      "soyo",
      "素世"
    ],
    "image": "/curated/characters/mygo-nagasaki-soyo.webp"
  },
  {
    "id": 802095,
    "name": "高松灯",
    "jpName": "高松燈",
    "workTitle": "BanG Dream! It's MyGO!!!!!",
    "aliases": [
      "灯皇"
    ],
    "image": "/curated/characters/mygo-takamatsu-tomori.webp"
  },
  {
    "id": 812796,
    "name": "丰川祥子",
    "jpName": "豊川祥子",
    "workTitle": "BanG Dream! Ave Mujica",
    "aliases": [
      "祥子",
      "大祥老师"
    ],
    "image": "/curated/characters/mujica-togawa-sakiko.webp"
  },
  {
    "id": 812798,
    "name": "若叶睦",
    "jpName": "若葉睦",
    "workTitle": "BanG Dream! Ave Mujica",
    "aliases": [
      "睦头人"
    ],
    "image": "/curated/characters/mujica-wakaba-mutsumi.webp"
  },
  {
    "id": 806614,
    "name": "井芹仁菜",
    "jpName": "井芹仁菜",
    "workTitle": "少女乐队的呐喊",
    "aliases": [
      "nina",
      "27"
    ],
    "image": "/curated/characters/gbc-iseri-nina.webp"
  },
  {
    "id": 761674,
    "name": "伊地知虹夏",
    "jpName": "伊地知虹夏",
    "workTitle": "孤独摇滚！",
    "aliases": [
      "虹夏"
    ],
    "image": "/curated/characters/bocchi-ijichi-nijika.webp"
  },
  {
    "id": 766041,
    "name": "喜多郁代",
    "jpName": "喜多郁代",
    "workTitle": "孤独摇滚！",
    "aliases": [
      "喜多"
    ],
    "image": "/curated/characters/bocchi-kita-ikuyo.webp"
  },
  {
    "id": 764529,
    "name": "山田凉",
    "jpName": "山田リョウ",
    "workTitle": "孤独摇滚！",
    "aliases": [
      "凉"
    ],
    "image": "/curated/characters/bocchi-yamada-ryo.webp"
  },
  {
    "id": 730873,
    "name": "八奈见杏菜",
    "jpName": "八奈見杏菜",
    "workTitle": "败犬女主太多了！",
    "aliases": [
      "老八",
      "4k"
    ],
    "image": "/curated/characters/makeine-yanami-anna.webp"
  },
  {
    "id": 745672,
    "name": "砂狼白子",
    "jpName": "砂狼シロコ",
    "workTitle": "蔚蓝档案",
    "aliases": [
      "白子"
    ],
    "image": "/curated/characters/ba-sunaookami-shiroko.webp"
  },
  {
    "id": 764236,
    "name": "空崎日奈",
    "jpName": "空崎ヒナ",
    "workTitle": "蔚蓝档案",
    "aliases": [
      "日奈"
    ],
    "image": "/curated/characters/ba-sorasaki-hina.webp"
  },
  {
    "id": 764242,
    "name": "小鸟游星野",
    "jpName": "小鳥遊ホシノ",
    "workTitle": "蔚蓝档案",
    "aliases": [
      "星野"
    ],
    "image": "/curated/characters/ba-takanashi-hoshino.webp"
  },
  {
    "id": 760329,
    "name": "锦木千束",
    "jpName": "錦木千束",
    "workTitle": "莉可丽丝",
    "aliases": [
      "千束"
    ],
    "image": "/curated/characters/lycoris-nishikigi-chisato.webp"
  },
  {
    "id": 672759,
    "name": "星野爱",
    "jpName": "星野アイ",
    "workTitle": "我推的孩子",
    "aliases": [
      "小爱"
    ],
    "image": "/curated/characters/onk-hoshino-ai.webp"
  },
  {
    "id": 683965,
    "name": "菲伦",
    "jpName": "フェルン",
    "workTitle": "葬送的芙莉莲",
    "aliases": [
      "肥伦"
    ],
    "image": "/curated/characters/frieren-fern.webp"
  },
  {
    "id": 513701,
    "name": "御坂美琴",
    "jpName": "御坂美琴",
    "workTitle": "某科学的超电磁炮",
    "aliases": [
      "炮姐"
    ],
    "image": "/curated/characters/railgun-misaka-mikoto.webp"
  },
  {
    "id": 500094,
    "name": "明日香",
    "jpName": "惣流・アスカ・ラングレー",
    "workTitle": "新世纪福音战士",
    "aliases": [
      "香香"
    ],
    "image": "/curated/characters/eva-asuka.webp"
  },
  {
    "id": 500086,
    "name": "绫波丽",
    "jpName": "綾波レイ",
    "workTitle": "新世纪福音战士",
    "aliases": [
      "绫波零"
    ],
    "image": "/curated/characters/eva-ayanami-rei.webp"
  },
  {
    "id": 519565,
    "name": "平泽唯",
    "jpName": "平沢唯",
    "workTitle": "轻音少女",
    "aliases": [
      "呆唯"
    ],
    "image": "/curated/characters/kon-hirasawa-yui.webp"
  },
  {
    "id": 519566,
    "name": "秋山澪",
    "jpName": "秋山澪",
    "workTitle": "轻音少女",
    "aliases": [
      "mio"
    ],
    "image": "/curated/characters/kon-akiyama-mio.webp"
  },
  {
    "id": 555133,
    "name": "千反田爱瑠",
    "jpName": "千反田える",
    "workTitle": "冰菓",
    "aliases": [
      "千反田"
    ],
    "image": "/curated/characters/hyouka-chitanda-eru.webp"
  },
  {
    "id": 501743,
    "name": "灰原哀",
    "jpName": "灰原哀",
    "workTitle": "名侦探柯南",
    "aliases": [
      "小哀"
    ],
    "image": "/curated/characters/conan-haibara-ai.webp"
  },
  {
    "id": 900101,
    "name": "芙宁娜",
    "jpName": "フリーナ",
    "workTitle": "原神",
    "aliases": [
      "芙芙",
      "水神"
    ],
    "image": "/curated/characters/genshin-furina.webp"
  },
  {
    "id": 900102,
    "name": "胡桃",
    "jpName": "胡桃",
    "workTitle": "原神",
    "aliases": [
      "堂主"
    ],
    "image": "/curated/characters/genshin-hutao.webp"
  },
  {
    "id": 900103,
    "name": "雷电将军",
    "jpName": "雷電将軍",
    "workTitle": "原神",
    "aliases": [
      "雷神",
      "影",
      "巴尔泽布"
    ],
    "image": "/curated/characters/genshin-raiden-shogun.webp"
  },
  {
    "id": 900104,
    "name": "钟离",
    "jpName": "鍾離",
    "workTitle": "原神",
    "aliases": [
      "岩王帝君",
      "帝君"
    ],
    "image": "/curated/characters/genshin-zhongli.webp"
  },
  {
    "id": 900105,
    "name": "纳西妲",
    "jpName": "ナヒーダ",
    "workTitle": "原神",
    "aliases": [
      "草神",
      "小草神"
    ],
    "image": "/curated/characters/genshin-nahida.webp"
  },
  {
    "id": 900106,
    "name": "枫原万叶",
    "jpName": "楓原万葉",
    "workTitle": "原神",
    "aliases": [
      "万叶"
    ],
    "image": "/curated/characters/genshin-kazuha.webp"
  },
  {
    "id": 900107,
    "name": "魈",
    "jpName": "魈",
    "workTitle": "原神",
    "aliases": [
      "降魔大圣"
    ],
    "image": "/curated/characters/genshin-xiao.webp"
  },
  {
    "id": 900108,
    "name": "流浪者",
    "jpName": "放浪者",
    "workTitle": "原神",
    "aliases": [
      "散兵",
      "阿帽"
    ],
    "image": "/curated/characters/genshin-wanderer.webp"
  },
  {
    "id": 900109,
    "name": "神里绫华",
    "jpName": "神里綾華",
    "workTitle": "原神",
    "aliases": [
      "绫华"
    ],
    "image": "/curated/characters/genshin-ayaka.webp"
  },
  {
    "id": 900110,
    "name": "甘雨",
    "jpName": "甘雨",
    "workTitle": "原神",
    "aliases": [
      "椰羊"
    ],
    "image": "/curated/characters/genshin-ganyu.webp"
  },
  {
    "id": 900111,
    "name": "八重神子",
    "jpName": "八重神子",
    "workTitle": "原神",
    "aliases": [
      "神子",
      "屑狐狸"
    ],
    "image": "/curated/characters/genshin-yae-miko.webp"
  },
  {
    "id": 900112,
    "name": "那维莱特",
    "jpName": "ヌヴィレット",
    "workTitle": "原神",
    "aliases": [
      "水龙王",
      "龙王"
    ],
    "image": "/curated/characters/genshin-neuvillette.webp"
  },
  {
    "id": 900113,
    "name": "阿蕾奇诺",
    "jpName": "アルレッキーノ",
    "workTitle": "原神",
    "aliases": [
      "仆人"
    ],
    "image": "/curated/characters/genshin-arlecchino.webp"
  },
  {
    "id": 900114,
    "name": "夜兰",
    "jpName": "夜蘭",
    "workTitle": "原神",
    "aliases": [
      "夜天后"
    ],
    "image": "/curated/characters/genshin-yelan.webp"
  },
  {
    "id": 900115,
    "name": "温迪",
    "jpName": "ウェンティ",
    "workTitle": "原神",
    "aliases": [
      "风神",
      "巴巴托斯"
    ],
    "image": "/curated/characters/genshin-venti.webp"
  },
  {
    "id": 900116,
    "name": "达达利亚",
    "jpName": "タルタリヤ",
    "workTitle": "原神",
    "aliases": [
      "公子"
    ],
    "image": "/curated/characters/genshin-tartaglia.webp"
  },
  {
    "id": 900117,
    "name": "妮露",
    "jpName": "ニィロウ",
    "workTitle": "原神",
    "aliases": [
      "妮露"
    ],
    "image": "/curated/characters/genshin-nilou.webp"
  },
  {
    "id": 900118,
    "name": "克洛琳德",
    "jpName": "クロリンデ",
    "workTitle": "原神",
    "aliases": [
      "克洛琳德"
    ],
    "image": "/curated/characters/genshin-clorinde.webp"
  },
  {
    "id": 900119,
    "name": "希诺宁",
    "jpName": "シロネン",
    "workTitle": "原神",
    "aliases": [
      "希诺宁"
    ],
    "image": "/curated/characters/genshin-xilonen.webp"
  },
  {
    "id": 900120,
    "name": "玛薇卡",
    "jpName": "マーヴィカ",
    "workTitle": "原神",
    "aliases": [
      "火神"
    ],
    "image": "/curated/characters/genshin-mavuika.webp"
  },
  {
    "id": 900121,
    "name": "茜特菈莉",
    "jpName": "シトラリ",
    "workTitle": "原神",
    "aliases": [
      "黑曜石奶奶"
    ],
    "image": "/curated/characters/genshin-citlali.webp"
  },
  {
    "id": 900201,
    "name": "流萤",
    "jpName": "ホタル",
    "workTitle": "崩坏：星穹铁道",
    "aliases": [
      "萨姆",
      "firefly"
    ],
    "image": "/curated/characters/hsr-firefly.webp"
  },
  {
    "id": 900202,
    "name": "知更鸟",
    "jpName": "ロビン",
    "workTitle": "崩坏：星穹铁道",
    "aliases": [
      "robin"
    ],
    "image": "/curated/characters/hsr-robin.webp"
  },
  {
    "id": 900203,
    "name": "花火",
    "jpName": "花火",
    "workTitle": "崩坏：星穹铁道",
    "aliases": [
      "sparkle"
    ],
    "image": "/curated/characters/hsr-sparkle.webp"
  },
  {
    "id": 900204,
    "name": "砂金",
    "jpName": "アベンチュリン",
    "workTitle": "崩坏：星穹铁道",
    "aliases": [
      "小孔雀",
      "aventurine"
    ],
    "image": "/curated/characters/hsr-aventurine.webp"
  },
  {
    "id": 900205,
    "name": "黄泉",
    "jpName": "黄泉",
    "workTitle": "崩坏：星穹铁道",
    "aliases": [
      "acheron"
    ],
    "image": "/curated/characters/hsr-acheron.webp"
  },
  {
    "id": 900206,
    "name": "卡芙卡",
    "jpName": "カフカ",
    "workTitle": "崩坏：星穹铁道",
    "aliases": [
      "妈",
      "kafka"
    ],
    "image": "/curated/characters/hsr-kafka.webp"
  },
  {
    "id": 900207,
    "name": "银狼",
    "jpName": "銀狼",
    "workTitle": "崩坏：星穹铁道",
    "aliases": [
      "silverwolf"
    ],
    "image": "/curated/characters/hsr-silver-wolf.webp"
  },
  {
    "id": 900208,
    "name": "三月七",
    "jpName": "三月なのか",
    "workTitle": "崩坏：星穹铁道",
    "aliases": [
      "小三月"
    ],
    "image": "/curated/characters/hsr-march-7th.webp"
  },
  {
    "id": 900209,
    "name": "丹恒·饮月",
    "jpName": "丹恒・飲月",
    "workTitle": "崩坏：星穹铁道",
    "aliases": [
      "饮月君",
      "丹恒"
    ],
    "image": "/curated/characters/hsr-danheng-imbibitor-lunae.webp"
  },
  {
    "id": 900210,
    "name": "景元",
    "jpName": "景元",
    "workTitle": "崩坏：星穹铁道",
    "aliases": [
      "将军"
    ],
    "image": "/curated/characters/hsr-jing-yuan.webp"
  },
  {
    "id": 900211,
    "name": "镜流",
    "jpName": "鏡流",
    "workTitle": "崩坏：星穹铁道",
    "aliases": [
      "师祖"
    ],
    "image": "/curated/characters/hsr-jingliu.webp"
  },
  {
    "id": 900212,
    "name": "阮·梅",
    "jpName": "ルアン・メェイ",
    "workTitle": "崩坏：星穹铁道",
    "aliases": [
      "阮梅"
    ],
    "image": "/curated/characters/hsr-ruan-mei.webp"
  },
  {
    "id": 900213,
    "name": "星期日",
    "jpName": "サンデー",
    "workTitle": "崩坏：星穹铁道",
    "aliases": [
      "周日哥",
      "sunday"
    ],
    "image": "/curated/characters/hsr-sunday.webp"
  },
  {
    "id": 900214,
    "name": "飞霄",
    "jpName": "飛霄",
    "workTitle": "崩坏：星穹铁道",
    "aliases": [
      "大捷将军"
    ],
    "image": "/curated/characters/hsr-feixiao.webp"
  },
  {
    "id": 900215,
    "name": "符玄",
    "jpName": "符玄",
    "workTitle": "崩坏：星穹铁道",
    "aliases": [
      "太卜"
    ],
    "image": "/curated/characters/hsr-fu-xuan.webp"
  },
  {
    "id": 900216,
    "name": "大黑塔",
    "jpName": "マダム・ヘルタ",
    "workTitle": "崩坏：星穹铁道",
    "aliases": [
      "黑塔",
      "herta"
    ],
    "image": "/curated/characters/hsr-the-herta.webp"
  },
  {
    "id": 900217,
    "name": "遐蝶",
    "jpName": "キャストリス",
    "workTitle": "崩坏：星穹铁道",
    "aliases": [
      "castorice"
    ],
    "image": "/curated/characters/hsr-castorice.webp"
  },
  {
    "id": 900218,
    "name": "布洛妮娅",
    "jpName": "ブローニャ",
    "workTitle": "崩坏：星穹铁道",
    "aliases": [
      "鸭鸭",
      "大鸭鸭"
    ],
    "image": "/curated/characters/hsr-bronya.webp"
  },
  {
    "id": 900219,
    "name": "希儿",
    "jpName": "ゼーレ",
    "workTitle": "崩坏：星穹铁道",
    "aliases": [
      "seele"
    ],
    "image": "/curated/characters/hsr-seele.webp"
  }
];

export const CURATED_BGM_ANIME: BgmAnimeAsset[] = RAW_CURATED_ANIME.map(withPreview);

export const CURATED_BGM_CHARACTERS: BgmCharacterAsset[] = RAW_CURATED_CHARACTERS.map(withPreview);
