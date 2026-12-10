import { withPreview } from '../utils/assetPreview';
import { GameAsset, MusicAsset } from '../utils/mediaSearchApi';

/**
 * Curated popular Music Artists (ACG bands, JP top, Mandopop, Western)
 * and Games (2025-2026 top DAU gacha/mobile games + Steam PC/3A/indie hits).
 * All assets are pre-converted to local static WebP under `public/curated/`
 * with semantic kebab-case filenames for 0ms upstream latency and 100% same-origin PNG export.
 */

const MUSIC_ASSETS: Array<Omit<MusicAsset, 'previewImage'>> = [
  {
    "id": 6841285882,
    "title": "MyGO!!!!!",
    "subtitle": "BanG Dream! 乐队",
    "aliases": [
      "mygo",
      "迷子",
      "邦邦"
    ],
    "image": "/curated/music/mygo.webp"
  },
  {
    "id": 6816841824,
    "title": "Ave Mujica",
    "subtitle": "BanG Dream! 哥特金属",
    "aliases": [
      "mujica",
      "颂乐人偶",
      "母鸡卡"
    ],
    "image": "/curated/music/ave-mujica.webp"
  },
  {
    "id": 1855824537,
    "title": "トゲナシトゲアリ",
    "subtitle": "GIRLS BAND CRY",
    "aliases": [
      "gbc",
      "无刺有刺",
      "少女乐队的呐喊"
    ],
    "image": "/curated/music/togenashi-togeari.webp"
  },
  {
    "id": 1657318546,
    "title": "結束バンド",
    "subtitle": "孤独摇滚！",
    "aliases": [
      "团结乐队",
      "孤独摇滚",
      "波奇"
    ],
    "image": "/curated/music/kessoku-band.webp"
  },
  {
    "id": 6831510043,
    "title": "YOASOBI",
    "subtitle": "J-Pop / ACG 顶流",
    "aliases": [
      "夜游",
      "ikura",
      "ayase"
    ],
    "image": "/curated/music/yoasobi.webp"
  },
  {
    "id": 1648875799,
    "title": "ヨルシカ",
    "subtitle": "Yorushika / 日系摇滚",
    "aliases": [
      "夜鹿",
      "yorushika",
      "nbuna"
    ],
    "image": "/curated/music/yorushika.webp"
  },
  {
    "id": 1481464093,
    "title": "ずっと真夜中でいいのに。",
    "subtitle": "ZUTOMAYO",
    "aliases": [
      "真夜中",
      "zutomayo",
      "aca"
    ],
    "image": "/curated/music/zutomayo.webp"
  },
  {
    "id": 1538265733,
    "title": "米津玄師",
    "subtitle": "J-Pop / 八爷",
    "aliases": [
      "八爷",
      "米津玄师",
      "kenshi"
    ],
    "image": "/curated/music/yonezu-kenshi.webp"
  },
  {
    "id": 1718531990,
    "title": "Ado",
    "subtitle": "新生代歌姬",
    "aliases": [
      "ado"
    ],
    "image": "/curated/music/ado.webp"
  },
  {
    "id": 6797446866,
    "title": "Roselia",
    "subtitle": "BanG Dream!",
    "aliases": [
      "r组",
      "邦邦"
    ],
    "image": "/curated/music/roselia.webp"
  },
  {
    "id": 6834209289,
    "title": "初音ミク",
    "subtitle": "Vocaloid / V家",
    "aliases": [
      "初音未来",
      "miku",
      "v家"
    ],
    "image": "/curated/music/hatsune-miku.webp"
  },
  {
    "id": 6840846744,
    "title": "ReoNa",
    "subtitle": "SAO / 绝望系歌姬",
    "aliases": [
      "reona"
    ],
    "image": "/curated/music/reona.webp"
  },
  {
    "id": 6835322385,
    "title": "LiSA",
    "subtitle": "鬼灭之刃 / 燃曲歌姬",
    "aliases": [
      "lisa"
    ],
    "image": "/curated/music/lisa.webp"
  },
  {
    "id": 1538259424,
    "title": "Aimer",
    "subtitle": "Fate / 鬼灭之刃",
    "aliases": [
      "aimer"
    ],
    "image": "/curated/music/aimer.webp"
  },
  {
    "id": 1538116458,
    "title": "King Gnu",
    "subtitle": "咒术回战 / 新锐摇滚",
    "aliases": [
      "牛王"
    ],
    "image": "/curated/music/king-gnu.webp"
  },
  {
    "id": 6834199101,
    "title": "Official髭男dism",
    "subtitle": "间谍过家家 / J-Pop",
    "aliases": [
      "胡子男",
      "higedan"
    ],
    "image": "/curated/music/official-hige-dandism.webp"
  },
  {
    "id": 6823148837,
    "title": "宇多田光",
    "subtitle": "EVA / J-Pop 天后",
    "aliases": [
      "utada"
    ],
    "image": "/curated/music/utada-hikaru.webp"
  },
  {
    "id": 1721453716,
    "title": "周杰伦",
    "subtitle": "华语流行天王",
    "aliases": [
      "jay",
      "杰伦"
    ],
    "image": "/curated/music/jay-chou.webp"
  },
  {
    "id": 1714599649,
    "title": "Vaundy",
    "subtitle": "新生代全能创作人",
    "aliases": [
      "vaundy"
    ],
    "image": "/curated/music/vaundy.webp"
  },
  {
    "id": 6808172946,
    "title": "Mrs. GREEN APPLE",
    "subtitle": "日本顶流乐队",
    "aliases": [
      "青苹果",
      "mga"
    ],
    "image": "/curated/music/mrs-green-apple.webp"
  },
  {
    "id": 1852929105,
    "title": "RADWIMPS",
    "subtitle": "新海诚御用乐队",
    "aliases": [
      "你的名字",
      "rad"
    ],
    "image": "/curated/music/radwimps.webp"
  },
  {
    "id": 1819419299,
    "title": "藤井風 (Fujii Kaze)",
    "subtitle": "日系 R&B / 流行",
    "aliases": [
      "藤井风"
    ],
    "image": "/curated/music/fujii-kaze.webp"
  },
  {
    "id": 1793489135,
    "title": "Creepy Nuts",
    "subtitle": "胆大党 / 物理魔法使",
    "aliases": [
      "bling bang",
      "胆大党"
    ],
    "image": "/curated/music/creepy-nuts.webp"
  },
  {
    "id": 1312575491,
    "title": "Eve",
    "subtitle": "咒术回战 / 唱见创作人",
    "aliases": [
      "eve",
      "廻廻奇谭"
    ],
    "image": "/curated/music/eve.webp"
  },
  {
    "id": 1868919838,
    "title": "澤野弘之",
    "subtitle": "燃系配乐大师",
    "aliases": [
      "泽野弘之"
    ],
    "image": "/curated/music/sawano-hiroyuki.webp"
  },
  {
    "id": 1440933849,
    "title": "Taylor Swift",
    "subtitle": "欧美流行天后",
    "aliases": [
      "霉霉",
      "泰勒"
    ],
    "image": "/curated/music/taylor-swift.webp"
  },
  {
    "id": 1440858094,
    "title": "The Weeknd",
    "subtitle": "欧美 R&B / Synthpop",
    "aliases": [
      "盆栽"
    ],
    "image": "/curated/music/the-weeknd.webp"
  },
  {
    "id": 1739659134,
    "title": "Billie Eilish",
    "subtitle": "另类流行",
    "aliases": [
      "碧梨"
    ],
    "image": "/curated/music/billie-eilish.webp"
  },
  {
    "id": 590431776,
    "title": "Linkin Park",
    "subtitle": "摇滚传奇乐队",
    "aliases": [
      "林肯公园"
    ],
    "image": "/curated/music/linkin-park.webp"
  },
  {
    "id": 6810715108,
    "title": "HOYO-MiX",
    "subtitle": "原神 / 星穹铁道 OST",
    "aliases": [
      "米哈游音乐",
      "原神音乐",
      "星铁音乐"
    ],
    "image": "/curated/music/hoyo-mix.webp"
  },
  {
    "id": 1742535680,
    "title": "塞壬唱片-MSR",
    "subtitle": "明日方舟音乐厂牌",
    "aliases": [
      "明日方舟音乐",
      "塞壬唱片",
      "msr"
    ],
    "image": "/curated/music/monster-siren-records.webp"
  },
  {
    "id": 1874801991,
    "title": "林俊杰",
    "subtitle": "华语流行",
    "aliases": [
      "jj",
      "林俊杰"
    ],
    "image": "/curated/music/jj-lin.webp"
  },
  {
    "id": 1431690016,
    "title": "陈奕迅",
    "subtitle": "粤语 / 华语流行",
    "aliases": [
      "eason",
      "陈奕迅"
    ],
    "image": "/curated/music/eason-chan.webp"
  },
  {
    "id": 6775748908,
    "title": "邓紫棋",
    "subtitle": "华语实力女声",
    "aliases": [
      "gem",
      "邓紫棋"
    ],
    "image": "/curated/music/gem-deng-ziqi.webp"
  },
  {
    "id": 1416149926,
    "title": "陶喆",
    "subtitle": "华语 R&B 教父",
    "aliases": [
      "陶喆"
    ],
    "image": "/curated/music/david-tao.webp"
  },
  {
    "id": 1158763922,
    "title": "五月天",
    "subtitle": "华语摇滚天团",
    "aliases": [
      "mayday",
      "五月天"
    ],
    "image": "/curated/music/mayday.webp"
  },
  {
    "id": 1546062804,
    "title": "告五人",
    "subtitle": "独立流行乐团",
    "aliases": [
      "告五人"
    ],
    "image": "/curated/music/accusefive.webp"
  },
  {
    "id": 1679883738,
    "title": "草东没有派对",
    "subtitle": "华语独立摇滚",
    "aliases": [
      "草东"
    ],
    "image": "/curated/music/no-party-for-cao-dong.webp"
  },
  {
    "id": 1538548871,
    "title": "万能青年旅店",
    "subtitle": "华语摇滚经典",
    "aliases": [
      "万青"
    ],
    "image": "/curated/music/omnipotent-youth-society.webp"
  },
  {
    "id": 1486866307,
    "title": "周深",
    "subtitle": "国漫 OST / 天籁人声",
    "aliases": [
      "周深",
      "卡布"
    ],
    "image": "/curated/music/zhou-shen.webp"
  },
  {
    "id": 1363418961,
    "title": "孙燕姿",
    "subtitle": "华语流行天后",
    "aliases": [
      "孙燕姿"
    ],
    "image": "/curated/music/stefanie-sun.webp"
  },
  {
    "id": 862312371,
    "title": "方大同",
    "subtitle": "华语灵魂 R&B",
    "aliases": [
      "方大同"
    ],
    "image": "/curated/music/khalil-fong.webp"
  },
  {
    "id": 1126284385,
    "title": "许嵩",
    "subtitle": "国风 / 原创流行",
    "aliases": [
      "许嵩",
      "vae"
    ],
    "image": "/curated/music/vae-xu.webp"
  }
];

const GAME_ASSETS: Array<Omit<GameAsset, 'previewImage'>> = [
  {
    "id": 1467190251,
    "title": "原神",
    "subtitle": "热门二游",
    "source": "itunes-game",
    "aliases": [
      "genshin",
      "ys"
    ],
    "image": "/curated/games/genshin-impact.webp"
  },
  {
    "id": 1523037824,
    "title": "崩坏：星穹铁道",
    "subtitle": "热门二游",
    "source": "itunes-game",
    "aliases": [
      "星铁",
      "hsr",
      "崩铁"
    ],
    "image": "/curated/games/honkai-star-rail.webp"
  },
  {
    "id": 1606359076,
    "title": "绝区零",
    "subtitle": "热门二游",
    "source": "itunes-game",
    "aliases": [
      "zzz"
    ],
    "image": "/curated/games/zenless-zone-zero.webp"
  },
  {
    "id": 6450693428,
    "title": "鸣潮",
    "subtitle": "热门二游",
    "source": "itunes-game",
    "aliases": [
      "wuwa",
      "库洛"
    ],
    "image": "/curated/games/wuthering-waves.webp"
  },
  {
    "id": 1618911882,
    "title": "恋与深空",
    "subtitle": "3D恋爱二游",
    "source": "itunes-game",
    "aliases": [
      "深空",
      "叠纸"
    ],
    "image": "/curated/games/love-and-deepspace.webp"
  },
  {
    "id": 1454663939,
    "title": "明日方舟",
    "subtitle": "热门二游",
    "source": "itunes-game",
    "aliases": [
      "方舟",
      "arknights",
      "粥"
    ],
    "image": "/curated/games/arknights.webp"
  },
  {
    "id": 6753859465,
    "title": "明日方舟：终末地",
    "subtitle": "热门二游",
    "source": "itunes-game",
    "aliases": [
      "终末地",
      "endfield"
    ],
    "image": "/curated/games/arknights-endfield.webp"
  },
  {
    "id": 6447541184,
    "title": "蔚蓝档案",
    "subtitle": "热门二游",
    "source": "itunes-game",
    "aliases": [
      "ba",
      "blue archive"
    ],
    "image": "/curated/games/blue-archive.webp"
  },
  {
    "id": 1611712418,
    "title": "重返未来：1999",
    "subtitle": "热门二游",
    "source": "itunes-game",
    "aliases": [
      "1999",
      "重返未来"
    ],
    "image": "/curated/games/reverse-1999.webp"
  },
  {
    "id": 1554443522,
    "title": "世界计划 缤纷舞台",
    "subtitle": "音乐手游",
    "source": "itunes-game",
    "aliases": [
      "pjsk",
      "啤酒烧烤",
      "初音"
    ],
    "image": "/curated/games/project-sekai.webp"
  },
  {
    "id": 1300107673,
    "title": "BanG Dream!",
    "subtitle": "音乐手游",
    "source": "itunes-game",
    "aliases": [
      "邦邦",
      "bangdream",
      "mygo"
    ],
    "image": "/curated/games/bang-dream-gbp.webp"
  },
  {
    "id": 1143402987,
    "title": "崩坏3",
    "subtitle": "热门二游",
    "source": "itunes-game",
    "aliases": [
      "崩三",
      "bh3"
    ],
    "image": "/curated/games/honkai-impact-3rd.webp"
  },
  {
    "id": 1461695441,
    "title": "战双帕弥什",
    "subtitle": "动作二游",
    "source": "itunes-game",
    "aliases": [
      "战双",
      "pgr"
    ],
    "image": "/curated/games/punishing-gray-raven.webp"
  },
  {
    "id": 1170457573,
    "title": "碧蓝航线",
    "subtitle": "热门二游",
    "source": "itunes-game",
    "aliases": [
      "舰b",
      "azurlane"
    ],
    "image": "/curated/games/azur-lane.webp"
  },
  {
    "id": 1108397779,
    "title": "命运-冠位指定 (FGO)",
    "subtitle": "热门二游",
    "source": "itunes-game",
    "aliases": [
      "fgo",
      "fate"
    ],
    "image": "/curated/games/fate-grand-order.webp"
  },
  {
    "id": 895670960,
    "title": "阴阳师",
    "subtitle": "和风卡牌",
    "source": "itunes-game",
    "aliases": [
      "yys"
    ],
    "image": "/curated/games/onmyoji.webp"
  },
  {
    "id": 6502622479,
    "title": "无限暖暖",
    "subtitle": "开放世界换装",
    "source": "itunes-game",
    "aliases": [
      "暖暖",
      "nikki"
    ],
    "image": "/curated/games/infinity-nikki.webp"
  },
  {
    "id": 1455833480,
    "title": "闪耀暖暖",
    "subtitle": "3D换装",
    "source": "itunes-game",
    "aliases": [
      "闪暖"
    ],
    "image": "/curated/games/shining-nikki.webp"
  },
  {
    "id": 1439754823,
    "title": "光与夜之恋",
    "subtitle": "恋爱乙游",
    "source": "itunes-game",
    "aliases": [
      "光夜"
    ],
    "image": "/curated/games/light-and-night.webp"
  },
  {
    "id": 6474127167,
    "title": "世界之外",
    "subtitle": "无限流乙游",
    "source": "itunes-game",
    "aliases": [
      "世外"
    ],
    "image": "/curated/games/beyond-the-world.webp"
  },
  {
    "id": 1507310279,
    "title": "未定事件簿",
    "subtitle": "律政恋爱",
    "source": "itunes-game",
    "aliases": [
      "未定"
    ],
    "image": "/curated/games/tears-of-themis.webp"
  },
  {
    "id": 6526484451,
    "title": "如鸢",
    "subtitle": "沉浸剧情卡牌",
    "source": "itunes-game",
    "aliases": [
      "代号鸢"
    ],
    "image": "/curated/games/ruyuan-ashes-of-the-kingdom.webp"
  },
  {
    "id": 1590274853,
    "title": "少女前线2：追放",
    "subtitle": "战棋二游",
    "source": "itunes-game",
    "aliases": [
      "少前2"
    ],
    "image": "/curated/games/girls-frontline-2.webp"
  },
  {
    "id": 1606311056,
    "title": "尘白禁区",
    "subtitle": "射击二游",
    "source": "itunes-game",
    "aliases": [
      "尘白"
    ],
    "image": "/curated/games/snowbreak-containment-zone.webp"
  },
  {
    "id": 1454809109,
    "title": "Phigros",
    "subtitle": "音乐手游",
    "source": "itunes-game",
    "aliases": [
      "屁股肉",
      "音游"
    ],
    "image": "/curated/games/phigros.webp"
  },
  {
    "id": 6758203659,
    "title": "Arcaea",
    "subtitle": "音乐手游",
    "source": "itunes-game",
    "aliases": [
      "韵律源点",
      "音游"
    ],
    "image": "/curated/games/arcaea.webp"
  },
  {
    "id": 1361473095,
    "title": "Muse Dash",
    "subtitle": "跑酷音游",
    "source": "itunes-game",
    "aliases": [
      "喵斯快跑",
      "音游"
    ],
    "image": "/curated/games/muse-dash.webp"
  },
  {
    "id": 1344733855,
    "title": "光·遇",
    "subtitle": "社交冒险",
    "source": "itunes-game",
    "aliases": [
      "光遇",
      "sky"
    ],
    "image": "/curated/games/sky-children-of-the-light.webp"
  },
  {
    "id": 1330863325,
    "title": "第五人格",
    "subtitle": "非对称竞技",
    "source": "itunes-game",
    "aliases": [
      "第五",
      "idv"
    ],
    "image": "/curated/games/identity-v.webp"
  },
  {
    "id": 989673964,
    "title": "王者荣耀",
    "subtitle": "国民 MOBA",
    "source": "itunes-game",
    "aliases": [
      "王者",
      "农药",
      "hok"
    ],
    "image": "/curated/games/honor-of-kings.webp"
  },
  {
    "id": 1321803705,
    "title": "和平精英",
    "subtitle": "国民战术竞技",
    "source": "itunes-game",
    "aliases": [
      "吃鸡",
      "和平"
    ],
    "image": "/curated/games/game-for-peace.webp"
  },
  {
    "id": 1642894547,
    "title": "三角洲行动",
    "subtitle": "顶流战术射击",
    "source": "itunes-game",
    "aliases": [
      "三角洲",
      "delta"
    ],
    "image": "/curated/games/delta-force.webp"
  },
  {
    "id": 6535673811,
    "title": "无畏契约",
    "subtitle": "顶流战术射击",
    "source": "itunes-game",
    "aliases": [
      "瓦",
      "瓦罗兰特",
      "valorant"
    ],
    "image": "/curated/games/valorant.webp"
  },
  {
    "id": 1478101301,
    "title": "金铲铲之战",
    "subtitle": "国民自走棋",
    "source": "itunes-game",
    "aliases": [
      "金铲铲",
      "云顶",
      "下棋"
    ],
    "image": "/curated/games/golden-spatula.webp"
  },
  {
    "id": 1455054000,
    "title": "英雄联盟手游",
    "subtitle": "MOBA 手游",
    "source": "itunes-game",
    "aliases": [
      "lolm",
      "lol"
    ],
    "image": "/curated/games/league-of-legends-wild-rift.webp"
  },
  {
    "id": 1042545880,
    "title": "穿越火线手游",
    "subtitle": "国民 FPS",
    "source": "itunes-game",
    "aliases": [
      "cf",
      "cfm"
    ],
    "image": "/curated/games/crossfire-mobile.webp"
  },
  {
    "id": 1505445106,
    "title": "暗区突围",
    "subtitle": "硬核撤离射击",
    "source": "itunes-game",
    "aliases": [
      "暗区"
    ],
    "image": "/curated/games/arena-breakout.webp"
  },
  {
    "id": 1544884479,
    "title": "蛋仔派对",
    "subtitle": "派对竞技",
    "source": "itunes-game",
    "aliases": [
      "蛋仔"
    ],
    "image": "/curated/games/eggy-party.webp"
  },
  {
    "id": 1541570980,
    "title": "逆水寒",
    "subtitle": "国风开放世界 MMO",
    "source": "itunes-game",
    "aliases": [
      "逆水寒手游"
    ],
    "image": "/curated/games/justice-mobile.webp"
  },
  {
    "id": 6475668638,
    "title": "燕云十六声",
    "subtitle": "武侠开放世界",
    "source": "itunes-game",
    "aliases": [
      "燕云"
    ],
    "image": "/curated/games/where-winds-meet.webp"
  },
  {
    "id": 1235504705,
    "title": "QQ飞车",
    "subtitle": "竞速漂移",
    "source": "itunes-game",
    "aliases": [
      "飞车"
    ],
    "image": "/curated/games/qq-speed.webp"
  },
  {
    "id": 1243986797,
    "title": "我的世界",
    "subtitle": "沙盒创造",
    "source": "itunes-game",
    "aliases": [
      "mc",
      "minecraft"
    ],
    "image": "/curated/games/minecraft.webp"
  },
  {
    "id": 1595603720,
    "title": "皇室战争",
    "subtitle": "即时卡牌",
    "source": "itunes-game",
    "aliases": [
      "cr"
    ],
    "image": "/curated/games/clash-royale.webp"
  },
  {
    "id": 2358720,
    "title": "黑神话：悟空",
    "subtitle": "国产 3A 动作 RPG",
    "source": "steam",
    "aliases": [
      "黑猴",
      "黑神话",
      "wukong"
    ],
    "image": "/curated/games/black-myth-wukong.webp"
  },
  {
    "id": 1245620,
    "title": "艾尔登法环",
    "subtitle": "魂系开放世界",
    "source": "steam",
    "aliases": [
      "老头环",
      "elden ring"
    ],
    "image": "/curated/games/elden-ring.webp"
  },
  {
    "id": 1687950,
    "title": "女神异闻录5 皇家版",
    "subtitle": "JRPG 神作",
    "source": "steam",
    "aliases": [
      "p5r",
      "persona5",
      "p5"
    ],
    "image": "/curated/games/persona-5-royal.webp"
  },
  {
    "id": 1091500,
    "title": "赛博朋克 2077",
    "subtitle": "开放世界 RPG",
    "source": "steam",
    "aliases": [
      "2077",
      "cyberpunk"
    ],
    "image": "/curated/games/cyberpunk-2077.webp"
  },
  {
    "id": 1086940,
    "title": "博德之门 3",
    "subtitle": "CRPG 神作",
    "source": "steam",
    "aliases": [
      "bg3",
      "博德之门"
    ],
    "image": "/curated/games/baldurs-gate-3.webp"
  },
  {
    "id": 367520,
    "title": "空洞骑士",
    "subtitle": "银河恶魔城神作",
    "source": "steam",
    "aliases": [
      "hollow knight",
      "空洞"
    ],
    "image": "/curated/games/hollow-knight.webp"
  },
  {
    "id": 814380,
    "title": "只狼：影逝二度",
    "subtitle": "硬核动作",
    "source": "steam",
    "aliases": [
      "只狼",
      "sekiro"
    ],
    "image": "/curated/games/sekiro.webp"
  },
  {
    "id": 2246340,
    "title": "怪物猎人：荒野",
    "subtitle": "共斗狩猎新作",
    "source": "steam",
    "aliases": [
      "怪猎荒野",
      "mhwilds"
    ],
    "image": "/curated/games/monster-hunter-wilds.webp"
  },
  {
    "id": 582010,
    "title": "怪物猎人：世界",
    "subtitle": "经典共斗狩猎",
    "source": "steam",
    "aliases": [
      "怪猎世界",
      "mhw"
    ],
    "image": "/curated/games/monster-hunter-world.webp"
  },
  {
    "id": 1174180,
    "title": "荒野大镖客：救赎 2",
    "subtitle": "开放世界史诗",
    "source": "steam",
    "aliases": [
      "大表哥2",
      "rdr2"
    ],
    "image": "/curated/games/red-dead-redemption-2.webp"
  },
  {
    "id": 292030,
    "title": "巫师 3：狂猎",
    "subtitle": "经典奇幻 RPG",
    "source": "steam",
    "aliases": [
      "巫师3",
      "witcher3"
    ],
    "image": "/curated/games/the-witcher-3.webp"
  },
  {
    "id": 730,
    "title": "Counter-Strike 2",
    "subtitle": "国民战术 FPS",
    "source": "steam",
    "aliases": [
      "cs2",
      "csgo",
      "反恐精英"
    ],
    "image": "/curated/games/counter-strike-2.webp"
  },
  {
    "id": 570,
    "title": "Dota 2",
    "subtitle": "硬核 MOBA",
    "source": "steam",
    "aliases": [
      "dota",
      "刀塔"
    ],
    "image": "/curated/games/dota-2.webp"
  },
  {
    "id": 1172470,
    "title": "Apex 英雄",
    "subtitle": "英雄大逃杀 FPS",
    "source": "steam",
    "aliases": [
      "apex",
      "派派"
    ],
    "image": "/curated/games/apex-legends.webp"
  },
  {
    "id": 578080,
    "title": "PUBG: BATTLEGROUNDS",
    "subtitle": "战术竞技吃鸡",
    "source": "steam",
    "aliases": [
      "绝地求生",
      "吃鸡",
      "pubg"
    ],
    "image": "/curated/games/pubg-battlegrounds.webp"
  },
  {
    "id": 1203220,
    "title": "永劫无间 (Steam)",
    "subtitle": "动作竞技端游",
    "source": "steam",
    "aliases": [
      "永劫",
      "naraka"
    ],
    "image": "/curated/games/naraka-bladepoint-steam.webp"
  },
  {
    "id": 1426210,
    "title": "双人成行",
    "subtitle": "双人合作神作",
    "source": "steam",
    "aliases": [
      "it takes two"
    ],
    "image": "/curated/games/it-takes-two.webp"
  },
  {
    "id": 2001120,
    "title": "双影奇境",
    "subtitle": "双人合作新作",
    "source": "steam",
    "aliases": [
      "split fiction"
    ],
    "image": "/curated/games/split-fiction.webp"
  },
  {
    "id": 413150,
    "title": "星露谷物语",
    "subtitle": "像素种田神作",
    "source": "steam",
    "aliases": [
      "星露谷",
      "stardew"
    ],
    "image": "/curated/games/stardew-valley.webp"
  },
  {
    "id": 1623730,
    "title": "幻兽帕鲁",
    "subtitle": "抓宠生存建造",
    "source": "steam",
    "aliases": [
      "帕鲁",
      "palworld"
    ],
    "image": "/curated/games/palworld.webp"
  },
  {
    "id": 105600,
    "title": "泰拉瑞亚",
    "subtitle": "2D 沙盒神作",
    "source": "steam",
    "aliases": [
      "terraria",
      "tr"
    ],
    "image": "/curated/games/terraria.webp"
  },
  {
    "id": 504230,
    "title": "蔚蓝 (Celeste)",
    "subtitle": "平台跳跃神作",
    "source": "steam",
    "aliases": [
      "celeste",
      "爬山"
    ],
    "image": "/curated/games/celeste.webp"
  },
  {
    "id": 1145360,
    "title": "哈迪斯 (Hades)",
    "subtitle": "肉鸽动作神作",
    "source": "steam",
    "aliases": [
      "hades",
      "黑帝斯"
    ],
    "image": "/curated/games/hades.webp"
  },
  {
    "id": 646570,
    "title": "杀戮尖塔",
    "subtitle": "卡牌肉鸽神作",
    "source": "steam",
    "aliases": [
      "尖塔",
      "sts"
    ],
    "image": "/curated/games/slay-the-spire.webp"
  },
  {
    "id": 588650,
    "title": "死亡细胞",
    "subtitle": "动作肉鸽",
    "source": "steam",
    "aliases": [
      "dead cells"
    ],
    "image": "/curated/games/dead-cells.webp"
  },
  {
    "id": 322330,
    "title": "饥荒联机版",
    "subtitle": "联机生存",
    "source": "steam",
    "aliases": [
      "饥荒",
      "dst"
    ],
    "image": "/curated/games/dont-starve-together.webp"
  },
  {
    "id": 601150,
    "title": "鬼泣 5",
    "subtitle": "动作天花板",
    "source": "steam",
    "aliases": [
      "dmc5"
    ],
    "image": "/curated/games/devil-may-cry-5.webp"
  },
  {
    "id": 524220,
    "title": "尼尔：机械纪元",
    "subtitle": "动作剧情神作",
    "source": "steam",
    "aliases": [
      "尼尔",
      "2b",
      "nier"
    ],
    "image": "/curated/games/nier-automata.webp"
  },
  {
    "id": 1462040,
    "title": "最终幻想 VII 重制版",
    "subtitle": "JRPG 经典",
    "source": "steam",
    "aliases": [
      "ff7",
      "ff7re",
      "蒂法"
    ],
    "image": "/curated/games/final-fantasy-vii-remake.webp"
  },
  {
    "id": 2679460,
    "title": "暗喻幻想：ReFantazio",
    "subtitle": "ATLUS 奇幻 JRPG",
    "source": "steam",
    "aliases": [
      "暗喻幻想",
      "metaphor"
    ],
    "image": "/curated/games/metaphor-refantazio.webp"
  },
  {
    "id": 2050650,
    "title": "生化危机 4 重制版",
    "subtitle": "生存恐怖经典",
    "source": "steam",
    "aliases": [
      "生化4",
      "re4"
    ],
    "image": "/curated/games/resident-evil-4-remake.webp"
  },
  {
    "id": 550,
    "title": "求生之路 2",
    "subtitle": "四人联机打僵尸",
    "source": "steam",
    "aliases": [
      "l4d2",
      "求生2"
    ],
    "image": "/curated/games/left-4-dead-2.webp"
  },
  {
    "id": 289070,
    "title": "文明 VI",
    "subtitle": "回合制策略",
    "source": "steam",
    "aliases": [
      "文明6",
      "civ6",
      "再来一回合"
    ],
    "image": "/curated/games/civilization-vi.webp"
  },
  {
    "id": 394360,
    "title": "钢铁雄心 IV",
    "subtitle": "大战略二战",
    "source": "steam",
    "aliases": [
      "钢丝",
      "hoi4"
    ],
    "image": "/curated/games/hearts-of-iron-iv.webp"
  },
  {
    "id": 1222140,
    "title": "底特律：化身为人",
    "subtitle": "互动电影神作",
    "source": "steam",
    "aliases": [
      "底特律变人"
    ],
    "image": "/curated/games/detroit-become-human.webp"
  },
  {
    "id": 2161700,
    "title": "女神异闻录3 Reload",
    "subtitle": "JRPG 重制",
    "source": "steam",
    "aliases": [
      "p3r"
    ],
    "image": "/curated/games/persona-3-reload.webp"
  },
  {
    "id": 1580500427,
    "title": "永劫无间",
    "subtitle": "冷兵器竞技",
    "source": "itunes-game",
    "aliases": [
      "永劫",
      "naraka"
    ],
    "image": "/curated/games/naraka-bladepoint-mobile.webp"
  },
  {
    "id": 955396648,
    "title": "火影忍者手游",
    "subtitle": "格斗动作",
    "source": "itunes-game",
    "aliases": [
      "火影手游"
    ],
    "image": "/curated/games/naruto-mobile.webp"
  },
  {
    "id": 841140063,
    "title": "炉石传说",
    "subtitle": "策略卡牌",
    "source": "itunes-game",
    "aliases": [
      "炉石"
    ],
    "image": "/curated/games/hearthstone.webp"
  }
];

export const CURATED_MUSIC_ASSETS: MusicAsset[] = MUSIC_ASSETS.map(withPreview);

export const CURATED_GAME_ASSETS: GameAsset[] = GAME_ASSETS.map(withPreview);
