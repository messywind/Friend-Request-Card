import React from 'react';
import {
  AlertTriangle,
  Camera,
  Disc3,
  Gamepad2,
  Heart,
  MapPin,
  MessageSquareHeart,
  Sparkles,
  Tv,
  User,
} from 'lucide-react';
import {
  BottomSectionKey,
  FriendCardState,
  InterestModule,
  ModuleKey,
  PhotoShowcaseItem,
  ThemeId,
} from '../types/card';
import { deriveBirthInfo, formatIpEntry } from '../data/locations';
import { BrandLogo } from './BrandLogo';
import { GenderIcon } from './GenderIcon';
import { QqLogoIcon, WechatLogoIcon } from './SocialIcons';
import { PromoQrCode } from './PromoQrCode';
import { MediaItemImage } from './MediaItemImage';
import { CARD_VERSION } from '../constants/version';
import { formatPromoDisplayUrl, getPromoSiteUrl } from '../constants/site';
import {
  DotaAegisIcon,
  DotaMapEmblem,
  NarutomakiIcon,
  NteLoopIcon,
  TacetMarkIcon,
  TransFlagIcon,
  WuwaWaveBars,
  WuwaWaveOverlay,
} from './ThemeMotifs';

interface CardCanvasProps {
  state: FriendCardState;
  cardRef?: React.RefObject<HTMLDivElement | null>;
  /**
   * 'poster' = 940px Horizontal 4-Quadrant Widescreen Poster
   * 'mobile' = 420px Vertical 9:18+ Mobile Long Card
   */
  renderMode?: 'poster' | 'mobile';
}

interface ThemeStyleTokens {
  rootBg: string;
  outerBorder: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  panelBg: string;
  panelBorder: string;
  orbitPodBg: string;
  orbitPodBorder: string;
  headerBadgeBg: string;
  headerBadgeText: string;
  tagBg: string;
  tagText: string;
  tagBorder: string;
  accentTagBg: string;
  accentTagText: string;
  avatarRing: string;
  cardTileBg: string;
  cardTileBorder: string;
  thunderBg: string;
  thunderBorder: string;
  thunderTitle: string;
  contactBg: string;
  contactBorder: string;
  topCode: string;
  orbitStroke1: string;
  orbitStroke2: string;
  isDarkTheme: boolean;
  promoShell: string;
  promoPill: string;
  promoHeadline: string;
  promoSub: string;
}

const THEME_TOKENS: Record<ThemeId, ThemeStyleTokens> = {
  genshin: {
    rootBg: 'bg-genshin-teyvat text-[#2E3548]',
    outerBorder: 'border-2 border-[#D3BC8E]/75 shadow-[0_14px_38px_rgba(120,96,52,0.13)]',
    textPrimary: 'text-[#2B3245]',
    textSecondary: 'text-[#4B5368]',
    textMuted: 'text-[#8F7A52]',
    panelBg: 'bg-white/90 backdrop-blur-md genshin-gold-frame',
    panelBorder: 'border border-[#D3BC8E]/65',
    orbitPodBg: 'bg-[#FFFDF9]/90 backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_12px_28px_rgba(120,96,52,0.11)]',
    orbitPodBorder: 'border border-[#D3BC8E]/60',
    headerBadgeBg: 'bg-[#3B4255] border border-[#D3BC8E]',
    headerBadgeText: 'text-[#F5EFE1]',
    tagBg: 'bg-[#FAF5E8]',
    tagText: 'text-[#3B4255]',
    tagBorder: 'border border-[#D3BC8E]/65',
    accentTagBg: 'bg-gradient-to-r from-[#3B4255] to-[#4F5973] border border-[#D3BC8E]',
    accentTagText: 'text-[#F7E8C3] font-bold',
    avatarRing: 'border-[3px] border-[#FFFDF8] shadow-[0_0_0_3px_#D3BC8E,0_10px_24px_rgba(166,130,70,0.28)]',
    cardTileBg: 'bg-[#FAF6EC]',
    cardTileBorder: 'border border-[#D3BC8E]/42',
    thunderBg: 'bg-[#FFF9EE]/95',
    thunderBorder: 'border border-[#C99B53]/55',
    thunderTitle: 'bg-[#3B4255] text-[#F5E4B8] border border-[#D3BC8E]/70',
    contactBg: 'bg-gradient-to-r from-[#F6F9FE] via-[#FFFDF8] to-[#FAF3E2]',
    contactBorder: 'border-[1.5px] border-[#D3BC8E]/70',
    topCode: 'TEYVAT // TRAVELER STARLIGHT ARCHIVE',
    orbitStroke1: 'rgba(196, 164, 106, 0.34)',
    orbitStroke2: '#4FC3F7',
    isDarkTheme: false,
    promoShell:
      'bg-gradient-to-r from-[#2D354A] via-[#3A435C] to-[#2B3246] border-[1.5px] border-[#DFC690] shadow-[0_10px_28px_rgba(45,53,74,0.28)]',
    promoPill: 'bg-[#DFC690] text-[#242B3D]',
    promoHeadline: 'text-[#FFF7E2]',
    promoSub: 'text-[#DFC690]',
  },
  arknights: {
    rootBg: 'bg-arknights-rhodes text-[#F3F5F8]',
    outerBorder: 'border-2 border-[#2B323D] shadow-[0_0_0_1px_#00B2FF]',
    textPrimary: 'text-[#F5F7FA]',
    textSecondary: 'text-[#CBD5E1]',
    textMuted: 'text-[#7C8B9E]',
    panelBg: 'bg-[#171B22]/94 shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_12px_28px_rgba(0,0,0,0.5)]',
    panelBorder: 'border border-[#2D3644]',
    orbitPodBg: 'bg-[#171B22]/92 backdrop-blur-md shadow-[inset_0_1px_0_rgba(0,178,255,0.12),0_12px_30px_rgba(0,0,0,0.55)]',
    orbitPodBorder: 'border border-[#00B2FF]/30',
    headerBadgeBg: 'bg-[#212733] border-l-[3px] border-[#00B2FF]',
    headerBadgeText: 'text-white',
    tagBg: 'bg-[#1F242E]',
    tagText: 'text-[#E2E8F0]',
    tagBorder: 'border border-white/12',
    accentTagBg: 'bg-[#00B2FF]',
    accentTagText: 'text-[#081018] font-black',
    avatarRing: 'border-2 border-[#00B2FF] shadow-[0_0_26px_rgba(0,178,255,0.32)]',
    cardTileBg: 'bg-[#11141A]',
    cardTileBorder: 'border border-white/12',
    thunderBg: 'bg-[#1C1718]/95',
    thunderBorder: 'border border-[#F59E0B]/55',
    thunderTitle: 'bg-[#F59E0B] text-[#111317]',
    contactBg: 'bg-[#161B23] shadow-[0_10px_26px_rgba(0,0,0,0.45)]',
    contactBorder: 'border border-[#00B2FF]/50',
    topCode: 'RHODES ISLAND // PRTS OPERATOR ARCHIVE',
    orbitStroke1: 'rgba(0, 178, 255, 0.22)',
    orbitStroke2: '#00B2FF',
    isDarkTheme: true,
    promoShell:
      'bg-gradient-to-r from-[#0C1926] via-[#11263A] to-[#0D1B2A] border-[1.5px] border-[#00B2FF] shadow-[4px_4px_0_#00B2FF]',
    promoPill: 'bg-[#00B2FF] text-[#07121C]',
    promoHeadline: 'text-white',
    promoSub: 'text-[#7DD3FC]',
  },
  honor: {
    rootBg: 'bg-honor-canyon text-[#FAF1DC]',
    outerBorder: 'border-[1.5px] border-[#E5BC6E]/65 shadow-[inset_0_0_0_1px_rgba(56,198,244,0.16)]',
    textPrimary: 'text-[#FFF7E5]',
    textSecondary: 'text-[#DCE5F7]',
    textMuted: 'text-[#8E9EC0]',
    panelBg: 'bg-[#131E36]/88 backdrop-blur-md honor-gold-crest',
    panelBorder: 'border border-[#E5BC6E]/45',
    orbitPodBg: 'bg-[#14203A]/86 backdrop-blur-md shadow-[inset_0_1px_0_rgba(229,188,110,0.20),0_14px_34px_rgba(0,0,0,0.58)]',
    orbitPodBorder: 'border border-[#E5BC6E]/38',
    headerBadgeBg: 'bg-gradient-to-r from-[#243254] via-[#1C2846] to-[#322618] border border-[#E5BC6E]/80',
    headerBadgeText: 'text-[#FCE5B2]',
    tagBg: 'bg-[#1A2744]/92',
    tagText: 'text-[#F8E6BE]',
    tagBorder: 'border border-[#E5BC6E]/38',
    accentTagBg: 'bg-gradient-to-r from-[#E5BC6E] to-[#C8963E]',
    accentTagText: 'text-[#0E1629] font-black',
    avatarRing: 'border-[2.5px] border-[#E5BC6E] shadow-[0_0_28px_rgba(229,188,110,0.38)]',
    cardTileBg: 'bg-[#0D1528]/92',
    cardTileBorder: 'border border-[#E5BC6E]/28',
    thunderBg: 'bg-[#1D1626]/90',
    thunderBorder: 'border border-[#F43F5E]/50',
    thunderTitle: 'bg-gradient-to-r from-[#E11D48] to-[#BE123C] text-[#FFF5E1] border border-[#E5BC6E]/45',
    contactBg: 'bg-gradient-to-r from-[#14203B]/95 via-[#1C2B4E]/95 to-[#26211B]/95',
    contactBorder: 'border border-[#E5BC6E]/60',
    topCode: 'KINGS CANYON // SUMMONER GLORY PROFILE',
    orbitStroke1: 'rgba(229, 188, 110, 0.25)',
    orbitStroke2: '#38C6F4',
    isDarkTheme: true,
    promoShell:
      'bg-gradient-to-r from-[#C8963E] via-[#ECC87A] to-[#CA9740] border-2 border-[#FFF3D1] shadow-[0_10px_28px_rgba(229,188,110,0.34)]',
    promoPill: 'bg-[#10192E] text-[#F8DB98]',
    promoHeadline: 'text-[#10182B]',
    promoSub: 'text-[#25304A]',
  },
  valorant: {
    rootBg: 'bg-valorant-protocol text-[#ECE8E1]',
    outerBorder: 'border-2 border-[#ECE8E1]/75 shadow-[0_0_0_2px_#FF4655]',
    textPrimary: 'text-[#ECE8E1]',
    textSecondary: 'text-[#CBD5E1]',
    textMuted: 'text-[#8A97A6]',
    panelBg: 'bg-[#16222F]/94 shadow-[4px_4px_0_rgba(255,70,85,0.85)]',
    panelBorder: 'border border-[#ECE8E1]/35',
    orbitPodBg: 'bg-[#16222F]/92 backdrop-blur-md shadow-[inset_0_1px_0_rgba(236,232,225,0.10),0_12px_30px_rgba(0,0,0,0.5)]',
    orbitPodBorder: 'border border-[#FF4655]/45',
    headerBadgeBg: 'bg-[#FF4655]',
    headerBadgeText: 'text-white',
    tagBg: 'bg-[#1E2D3D]',
    tagText: 'text-[#ECE8E1]',
    tagBorder: 'border border-[#ECE8E1]/22',
    accentTagBg: 'bg-[#FF4655] border border-[#ECE8E1]/60',
    accentTagText: 'text-white font-black',
    avatarRing: 'border-[3px] border-[#ECE8E1] shadow-[0_0_0_3px_#FF4655]',
    cardTileBg: 'bg-[#0F1822]',
    cardTileBorder: 'border border-[#ECE8E1]/20',
    thunderBg: 'bg-[#22151C]/95',
    thunderBorder: 'border-[1.5px] border-[#FF4655]',
    thunderTitle: 'bg-[#FF4655] text-white',
    contactBg: 'bg-[#15212E]',
    contactBorder: 'border-[1.5px] border-[#ECE8E1]/55',
    topCode: 'VALORANT PROTOCOL // AGENT DOSSIER',
    orbitStroke1: 'rgba(255, 70, 85, 0.25)',
    orbitStroke2: '#FF4655',
    isDarkTheme: true,
    promoShell:
      'bg-[#FF4655] border-2 border-[#ECE8E1] shadow-[4px_4px_0_#080E14]',
    promoPill: 'bg-[#0F1923] text-[#ECE8E1]',
    promoHeadline: 'text-white',
    promoSub: 'text-[#FFE4E6]',
  },
  delta: {
    rootBg: 'bg-delta-tactical text-[#ECFDF5]',
    outerBorder: 'border-2 border-[#253B33] shadow-[0_0_0_1px_#00F59B]',
    textPrimary: 'text-[#F0FDF4]',
    textSecondary: 'text-[#C6E2D9]',
    textMuted: 'text-[#73968A]',
    panelBg: 'bg-[#111B18]/94 shadow-[inset_0_1px_0_rgba(0,245,155,0.10),0_12px_28px_rgba(0,0,0,0.55)]',
    panelBorder: 'border border-[#264036]',
    orbitPodBg: 'bg-[#111B18]/92 backdrop-blur-md shadow-[inset_0_1px_0_rgba(0,245,155,0.12),0_12px_30px_rgba(0,0,0,0.55)]',
    orbitPodBorder: 'border border-[#00F59B]/32',
    headerBadgeBg: 'bg-[#00F59B]',
    headerBadgeText: 'text-[#08130F]',
    tagBg: 'bg-[#162621]',
    tagText: 'text-[#D1FAE5]',
    tagBorder: 'border border-[#00F59B]/25',
    accentTagBg: 'bg-[#00F59B]',
    accentTagText: 'text-[#07130E] font-black',
    avatarRing: 'border-2 border-[#00F59B] shadow-[0_0_24px_rgba(0,245,155,0.30)]',
    cardTileBg: 'bg-[#0B1210]',
    cardTileBorder: 'border border-[#00F59B]/20',
    thunderBg: 'bg-[#1C1612]/95',
    thunderBorder: 'border border-[#F59E0B]/60',
    thunderTitle: 'bg-[#F59E0B] text-[#0B110F]',
    contactBg: 'bg-[#111D19]',
    contactBorder: 'border border-[#00F59B]/50',
    topCode: 'G.T.I. COMMAND // TACTICAL OPERATOR FILE',
    orbitStroke1: 'rgba(0, 245, 155, 0.20)',
    orbitStroke2: '#00F59B',
    isDarkTheme: true,
    promoShell:
      'bg-[#00F59B] border-2 border-[#08130E] shadow-[4px_4px_0_#1D3B30]',
    promoPill: 'bg-[#0B1310] text-[#00F59B]',
    promoHeadline: 'text-[#07130E]',
    promoSub: 'text-[#123527]',
  },
  zzz: {
    rootBg: 'bg-zzz-crt text-white',
    outerBorder: 'border-2 border-[#343844] shadow-[0_0_0_2px_#121317]',
    textPrimary: 'text-white',
    textSecondary: 'text-zinc-200',
    textMuted: 'text-zinc-400',
    panelBg: 'bg-[#1B1D23]/94 shadow-[inset_0_1px_0_rgba(255,255,255,0.07),0_10px_26px_rgba(0,0,0,0.42)]',
    panelBorder: 'border-[1.5px] border-[#313540]',
    orbitPodBg: 'bg-[#1A1C22]/92 backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_12px_30px_rgba(0,0,0,0.45)]',
    orbitPodBorder: 'border border-[#D8FA00]/28',
    headerBadgeBg: 'bg-[#D8FA00]',
    headerBadgeText: 'text-[#111215]',
    tagBg: 'bg-[#23262F]',
    tagText: 'text-zinc-100',
    tagBorder: 'border border-white/15',
    accentTagBg: 'bg-[#D8FA00]',
    accentTagText: 'text-[#111215] font-black',
    avatarRing: 'border-[3px] border-[#D8FA00] shadow-[0_0_24px_rgba(216,250,0,0.25)]',
    cardTileBg: 'bg-[#121419]',
    cardTileBorder: 'border border-white/14',
    thunderBg: 'bg-[#1D1817]/95',
    thunderBorder: 'border-[1.5px] border-[#FF5500]/65',
    thunderTitle: 'bg-[#FF5500] text-white',
    contactBg: 'bg-[#191B21] shadow-[0_8px_24px_rgba(0,0,0,0.4)]',
    contactBorder: 'border-[1.5px] border-[#D8FA00]/55',
    topCode: 'INTER-KNOT // PROXY PROFILE ARCHIVE',
    orbitStroke1: 'rgba(216, 250, 0, 0.18)',
    orbitStroke2: '#FF5500',
    isDarkTheme: true,
    promoShell:
      'bg-[#D8FA00] border-2 border-[#111215] shadow-[4px_4px_0_#FF5500]',
    promoPill: 'bg-[#111215] text-[#D8FA00]',
    promoHeadline: 'text-[#111215]',
    promoSub: 'text-[#2B2F12]',
  },
  avemujica: {
    rootBg: 'bg-avemujica-theatre text-[#F5EDE0]',
    outerBorder: 'border border-[#C9A66B]/45 shadow-[inset_0_0_0_1px_rgba(159,18,57,0.28)]',
    textPrimary: 'text-[#FAF2E6]',
    textSecondary: 'text-[#DFD3E8]',
    textMuted: 'text-[#9A8BA8]',
    panelBg: 'bg-[#140B1C]/86 backdrop-blur-md avemujica-ornate-border',
    panelBorder: 'border border-[#C9A66B]/35',
    orbitPodBg: 'bg-[#150C1E]/84 backdrop-blur-md shadow-[inset_0_1px_0_rgba(201,166,107,0.16),0_14px_34px_rgba(0,0,0,0.65)]',
    orbitPodBorder: 'border border-[#C9A66B]/32',
    headerBadgeBg: 'bg-gradient-to-r from-[#881337] via-[#9F1239] to-[#6B102B] border border-[#C9A66B]/55',
    headerBadgeText: 'text-[#F7E8CC]',
    tagBg: 'bg-[#1E112A]/90',
    tagText: 'text-[#F0E2C8]',
    tagBorder: 'border border-[#C9A66B]/32',
    accentTagBg: 'bg-gradient-to-r from-[#9F1239] to-[#7F1D3A] border border-[#C9A66B]/65',
    accentTagText: 'text-[#FBE9C8] font-bold',
    avatarRing: 'border-2 border-[#C9A66B] shadow-[0_0_28px_rgba(159,18,57,0.45)]',
    cardTileBg: 'bg-[#0D0713]/90',
    cardTileBorder: 'border border-[#C9A66B]/25',
    thunderBg: 'bg-[#1B0D18]/90',
    thunderBorder: 'border border-[#BE123C]/50',
    thunderTitle: 'bg-gradient-to-r from-[#9F1239] to-[#BE123C] text-[#FAF0DC] border border-[#C9A66B]/45',
    contactBg: 'bg-gradient-to-r from-[#140B1D]/95 via-[#1C0F26]/95 to-[#140B1D]/95',
    contactBorder: 'border border-[#C9A66B]/50',
    topCode: 'MASQUERADE // SYMPHONIC DOLLS ARCHIVE',
    orbitStroke1: 'rgba(201, 166, 107, 0.22)',
    orbitStroke2: '#BE123C',
    isDarkTheme: true,
    promoShell:
      'bg-gradient-to-r from-[#78102E] via-[#9F1239] to-[#4A0A20] border-[1.5px] border-[#DFBE80]/85 shadow-[0_10px_28px_rgba(159,18,57,0.48)]',
    promoPill: 'bg-[#DFBE80] text-[#1C0912]',
    promoHeadline: 'text-[#FFF4DE]',
    promoSub: 'text-[#F3D7A5]',
  },
  bandori: {
    rootBg: 'bg-bandori-stage text-[#2B192E]',
    outerBorder: 'border-2 border-[#FF3B7F]/35 shadow-[0_12px_36px_rgba(255,59,127,0.10)]',
    textPrimary: 'text-[#2B182D]',
    textSecondary: 'text-[#5A3D5C]',
    textMuted: 'text-[#9B7A9E]',
    panelBg: 'bg-white/94 backdrop-blur-md shadow-[0_8px_24px_rgba(255,59,127,0.08)]',
    panelBorder: 'border border-[#FF3B7F]/25',
    orbitPodBg: 'bg-white/92 backdrop-blur-md shadow-[0_10px_28px_rgba(255,59,127,0.09)]',
    orbitPodBorder: 'border-[1.5px] border-[#FF3B7F]/24',
    headerBadgeBg: 'bg-gradient-to-r from-[#FF3B7F] to-[#FF6FA5]',
    headerBadgeText: 'text-white',
    tagBg: 'bg-[#FFF2F7]',
    tagText: 'text-[#C81E62]',
    tagBorder: 'border border-[#FF3B7F]/25',
    accentTagBg: 'bg-gradient-to-r from-[#FFB800] to-[#FF9900]',
    accentTagText: 'text-[#2B182D] font-black',
    avatarRing: 'border-[3px] border-white shadow-[0_0_0_3px_#FF3B7F,0_8px_22px_rgba(255,59,127,0.25)]',
    cardTileBg: 'bg-[#FFF6FA]',
    cardTileBorder: 'border border-[#FF3B7F]/18',
    thunderBg: 'bg-[#FFF4F8]/95',
    thunderBorder: 'border border-[#FF3B7F]/35',
    thunderTitle: 'bg-gradient-to-r from-[#FF3B7F] to-[#FF75A8] text-white',
    contactBg: 'bg-gradient-to-r from-[#FFF0F6] via-white to-[#FFF9E8]',
    contactBorder: 'border-[1.5px] border-[#FF3B7F]/35',
    topCode: 'KIRAKIRA ★ DOKIDOKI // LIVE STAGE PASS',
    orbitStroke1: 'rgba(255, 59, 127, 0.20)',
    orbitStroke2: '#FFB800',
    isDarkTheme: false,
    promoShell:
      'bg-gradient-to-r from-[#FF2E79] via-[#FF5A98] to-[#FF8A5B] border-2 border-white shadow-[0_10px_26px_rgba(255,46,121,0.34)]',
    promoPill: 'bg-[#FFE047] text-[#2B182D]',
    promoHeadline: 'text-white',
    promoSub: 'text-white/90',
  },
  astral: {
    rootBg: 'bg-astral-cosmos text-[#F8F3E6]',
    outerBorder: 'border border-[#E5C384]/55 shadow-[inset_0_0_0_1px_rgba(229,195,132,0.18)]',
    textPrimary: 'text-[#FFF9EC]',
    textSecondary: 'text-[#DCE3F5]',
    textMuted: 'text-[#8F9BBF]',
    panelBg: 'bg-[#101730]/84 backdrop-blur-md astral-gold-border',
    panelBorder: 'border border-[#E5C384]/38',
    orbitPodBg: 'bg-[#111936]/80 backdrop-blur-md shadow-[inset_0_1px_0_rgba(229,195,132,0.18),0_14px_34px_rgba(0,0,0,0.55)]',
    orbitPodBorder: 'border border-[#E5C384]/32',
    headerBadgeBg: 'bg-gradient-to-r from-[#E5C384] to-[#C89D54]',
    headerBadgeText: 'text-[#0A0F1E]',
    tagBg: 'bg-[#161F3E]/92',
    tagText: 'text-[#F6E7C8]',
    tagBorder: 'border border-[#E5C384]/38',
    accentTagBg: 'bg-gradient-to-r from-[#5CE1E6]/25 to-[#E5C384]/30 border border-[#E5C384]/75',
    accentTagText: 'text-[#FFE7B8] font-bold',
    avatarRing: 'border-2 border-[#E5C384] shadow-[0_0_26px_rgba(229,195,132,0.35)]',
    cardTileBg: 'bg-[#0B1024]/90',
    cardTileBorder: 'border border-[#E5C384]/25',
    thunderBg: 'bg-[#17132A]/85',
    thunderBorder: 'border border-[#F08A9D]/45',
    thunderTitle: 'bg-gradient-to-r from-[#F08A9D] to-[#E5C384] text-[#0B1023]',
    contactBg: 'bg-gradient-to-r from-[#131C3B]/95 to-[#1B254B]/95',
    contactBorder: 'border border-[#E5C384]/55',
    topCode: 'STARLIGHT // CELESTIAL ORBITAL MANIFEST',
    orbitStroke1: 'rgba(229, 195, 132, 0.22)',
    orbitStroke2: '#5CE1E6',
    isDarkTheme: true,
    promoShell:
      'bg-gradient-to-r from-[#182247] via-[#253366] to-[#172042] border-[1.5px] border-[#ECCB8C] shadow-[0_10px_28px_rgba(229,195,132,0.28)]',
    promoPill: 'bg-gradient-to-r from-[#F3D79B] to-[#D4A452] text-[#0B1124]',
    promoHeadline: 'text-[#FFF7E2]',
    promoSub: 'text-[#E8CC92]',
  },
  endfield: {
    rootBg: 'bg-endfield-grid text-[#141519]',
    outerBorder: 'border-2 border-[#141519]',
    textPrimary: 'text-[#141519]',
    textSecondary: 'text-[#373a44]',
    textMuted: 'text-[#6c7180]',
    panelBg: 'bg-white/95 shadow-[0_6px_18px_rgba(20,21,25,0.07)]',
    panelBorder: 'border-[1.5px] border-[#141519]',
    orbitPodBg: 'bg-white/94 backdrop-blur-sm shadow-[0_10px_26px_rgba(20,21,25,0.08)]',
    orbitPodBorder: 'border border-[#141519]/22',
    headerBadgeBg: 'bg-[#141519]',
    headerBadgeText: 'text-[#FFE600]',
    tagBg: 'bg-white',
    tagText: 'text-[#141519]',
    tagBorder: 'border border-[#141519]/25',
    accentTagBg: 'bg-[#FFE600] border border-[#141519]',
    accentTagText: 'text-[#141519] font-black',
    avatarRing: 'border-[3px] border-[#141519] shadow-[0_0_0_4px_#FFE600]',
    cardTileBg: 'bg-[#F5F6F8]',
    cardTileBorder: 'border border-[#141519]/18',
    thunderBg: 'bg-[#FFFDF0]',
    thunderBorder: 'border-[1.5px] border-[#141519]',
    thunderTitle: 'bg-[#FFE600] text-[#141519]',
    contactBg: 'bg-[#141519] text-white',
    contactBorder: 'border-[1.5px] border-[#141519]',
    topCode: 'SYS.EF-04 // TALOS-II OPERATOR ARCHIVE',
    orbitStroke1: 'rgba(20, 21, 25, 0.15)',
    orbitStroke2: '#EAB308',
    isDarkTheme: false,
    promoShell:
      'bg-[#FFE600] border-2 border-[#141519] shadow-[4px_4px_0_#141519]',
    promoPill: 'bg-[#141519] text-[#FFE600]',
    promoHeadline: 'text-[#141519]',
    promoSub: 'text-[#2D303A]',
  },
  schale: {
    rootBg: 'bg-schale-sky text-[#1A2B49]',
    outerBorder: 'border-2 border-[#10A8FF]/40 shadow-[0_12px_36px_rgba(16,168,255,0.11)]',
    textPrimary: 'text-[#152542]',
    textSecondary: 'text-[#374F75]',
    textMuted: 'text-[#6D85A8]',
    panelBg: 'bg-white/92 backdrop-blur-md shadow-[0_10px_28px_rgba(16,168,255,0.09)]',
    panelBorder: 'border border-[#10A8FF]/28',
    orbitPodBg: 'bg-white/90 backdrop-blur-md shadow-[0_12px_30px_rgba(16,168,255,0.10)]',
    orbitPodBorder: 'border border-[#10A8FF]/25',
    headerBadgeBg: 'bg-gradient-to-r from-[#10A8FF] to-[#36C5FF]',
    headerBadgeText: 'text-white',
    tagBg: 'bg-white/95',
    tagText: 'text-[#0F6CBD]',
    tagBorder: 'border border-[#10A8FF]/28',
    accentTagBg: 'bg-gradient-to-r from-[#FF5996] to-[#FF7EB3]',
    accentTagText: 'text-white font-bold',
    avatarRing: 'border-[3px] border-white shadow-[0_0_0_3px_#10A8FF,0_8px_22px_rgba(16,168,255,0.28)]',
    cardTileBg: 'bg-[#F4FAFF]',
    cardTileBorder: 'border border-[#10A8FF]/18',
    thunderBg: 'bg-[#FFF5F9]/95',
    thunderBorder: 'border border-[#FF5996]/38',
    thunderTitle: 'bg-gradient-to-r from-[#FF5996] to-[#FF80B0] text-white',
    contactBg: 'bg-gradient-to-r from-[#E6F6FF] via-white to-[#FFF0F7]',
    contactBorder: 'border-[1.5px] border-[#10A8FF]/35',
    topCode: 'CLUB.SCHALE // CLEAR STUDENT ARCHIVE',
    orbitStroke1: 'rgba(16, 168, 255, 0.20)',
    orbitStroke2: '#FF5996',
    isDarkTheme: false,
    promoShell:
      'bg-gradient-to-r from-[#0284C7] via-[#10A8FF] to-[#38BDF8] border-2 border-white shadow-[0_10px_26px_rgba(16,168,255,0.34)]',
    promoPill: 'bg-[#FF5996] text-white',
    promoHeadline: 'text-white',
    promoSub: 'text-sky-50',
  },
  phantom: {
    rootBg: 'bg-phantom-halftone text-white',
    outerBorder: 'border-[3px] border-white shadow-[0_0_0_3px_#E60012]',
    textPrimary: 'text-white',
    textSecondary: 'text-zinc-200',
    textMuted: 'text-zinc-400',
    panelBg: 'bg-[#15161c]/95 phantom-panel-shadow',
    panelBorder: 'border-2 border-white/85',
    orbitPodBg: 'bg-[#16171F]/94 backdrop-blur-md shadow-[0_12px_28px_rgba(230,0,18,0.22)]',
    orbitPodBorder: 'border-[1.5px] border-white/65',
    headerBadgeBg: 'bg-[#E60012]',
    headerBadgeText: 'text-white',
    tagBg: 'bg-[#1e2029]',
    tagText: 'text-white',
    tagBorder: 'border border-white/28',
    accentTagBg: 'bg-[#E60012] border border-white',
    accentTagText: 'text-white font-black',
    avatarRing: 'border-[3px] border-white shadow-[0_0_0_4px_#E60012]',
    cardTileBg: 'bg-[#0e0f14]',
    cardTileBorder: 'border border-white/25',
    thunderBg: 'bg-[#1b1115]',
    thunderBorder: 'border-2 border-[#E60012]',
    thunderTitle: 'bg-[#E60012] text-white',
    contactBg: 'bg-[#14161d]',
    contactBorder: 'border-2 border-white/80',
    topCode: 'PHANTOM THIEVES // METAVERSE CALLING CARD',
    orbitStroke1: 'rgba(230, 0, 18, 0.26)',
    orbitStroke2: '#E60012',
    isDarkTheme: true,
    promoShell:
      'bg-[#E60012] border-2 border-white shadow-[4px_4px_0_#000000]',
    promoPill: 'bg-[#0D0D10] text-[#D8FA00] border border-white/75',
    promoHeadline: 'text-white',
    promoSub: 'text-rose-100',
  },
  nte: {
    rootBg: 'bg-nte-hethereau text-[#F6F4FF]',
    outerBorder:
      'border-2 border-[#9D5CFF]/55 shadow-[0_0_0_1px_rgba(46,242,201,0.38),0_16px_40px_rgba(8,5,22,0.65)]',
    textPrimary: 'text-[#F8F6FF]',
    textSecondary: 'text-[#DDD6FE]',
    textMuted: 'text-[#9F96C9]',
    panelBg: 'bg-[#151226]/92 backdrop-blur-md nte-neon-panel',
    panelBorder: 'border border-[#9D5CFF]/45',
    orbitPodBg:
      'bg-[#151226]/88 backdrop-blur-md shadow-[inset_0_1px_0_rgba(46,242,201,0.18),0_14px_34px_rgba(9,6,22,0.58)]',
    orbitPodBorder: 'border border-[#2EF2C9]/30',
    headerBadgeBg:
      'bg-gradient-to-r from-[#7C3AED] via-[#A855F7] to-[#EC4899] border border-[#2EF2C9]/75 shadow-[0_2px_0_#2EF2C9]',
    headerBadgeText: 'text-white',
    tagBg: 'bg-[#1E1938]/92',
    tagText: 'text-[#EDE9FE]',
    tagBorder: 'border border-[#9D5CFF]/35',
    accentTagBg: 'bg-[#2EF2C9] border border-[#0D0B18]',
    accentTagText: 'text-[#0D0A1A] font-black',
    avatarRing:
      'border-[2.5px] border-[#2EF2C9] shadow-[0_0_0_2px_#9D5CFF,0_0_26px_rgba(157,92,255,0.42)]',
    cardTileBg: 'bg-[#100D1E]/92',
    cardTileBorder: 'border border-[#9D5CFF]/26',
    thunderBg: 'bg-[#211226]/94',
    thunderBorder: 'border-[1.5px] border-[#FF4DA6]/65',
    thunderTitle: 'bg-gradient-to-r from-[#FF3D9A] to-[#9D5CFF] text-white',
    contactBg: 'bg-gradient-to-r from-[#16122B]/95 via-[#1C1638]/95 to-[#122229]/95',
    contactBorder: 'border-[1.5px] border-[#2EF2C9]/55',
    topCode: 'HETHEREAU // ANOMALY HUNTER LOG',
    orbitStroke1: 'rgba(157, 92, 255, 0.28)',
    orbitStroke2: '#2EF2C9',
    isDarkTheme: true,
    promoShell:
      'bg-gradient-to-r from-[#7C3AED] via-[#A855F7] to-[#EC4899] border-[1.5px] border-[#2EF2C9] shadow-[4px_4px_0_#2EF2C9]',
    promoPill: 'bg-[#0E0B1D] text-[#2EF2C9]',
    promoHeadline: 'text-white',
    promoSub: 'text-[#F3E8FF]',
  },
  wuwa: {
    rootBg: 'bg-wuwa-solaris text-[#F5F2EA]',
    outerBorder:
      'border-[1.5px] border-[#E2C57E]/50 shadow-[inset_0_0_0_1px_rgba(114,230,232,0.14),0_16px_42px_rgba(0,0,0,0.65)]',
    textPrimary: 'text-[#FAF6EB]',
    textSecondary: 'text-[#D6DCE6]',
    textMuted: 'text-[#8B95A7]',
    panelBg: 'bg-[#141821]/90 backdrop-blur-md wuwa-terminal-panel',
    panelBorder: 'border border-[#E2C57E]/36',
    orbitPodBg:
      'bg-[#141821]/86 backdrop-blur-md shadow-[inset_0_1px_0_rgba(226,197,126,0.18),0_14px_34px_rgba(0,0,0,0.60)]',
    orbitPodBorder: 'border border-[#E2C57E]/30',
    headerBadgeBg:
      'bg-[#1B202B] border border-[#E2C57E]/75 shadow-[inset_3px_0_0_#E2C57E]',
    headerBadgeText: 'text-[#FAF3E0]',
    tagBg: 'bg-[#1A1F2A]/92',
    tagText: 'text-[#EDE6D4]',
    tagBorder: 'border border-[#E2C57E]/30',
    accentTagBg: 'bg-gradient-to-r from-[#E2C57E] to-[#C8A458]',
    accentTagText: 'text-[#0E1117] font-black',
    avatarRing:
      'border-[2.5px] border-[#E2C57E] shadow-[0_0_0_1px_rgba(114,230,232,0.5),0_0_28px_rgba(226,197,126,0.30)]',
    cardTileBg: 'bg-[#0E1118]/92',
    cardTileBorder: 'border border-[#E2C57E]/22',
    thunderBg: 'bg-[#1A1417]/92',
    thunderBorder: 'border border-[#DF9568]/55',
    thunderTitle: 'bg-gradient-to-r from-[#E2C57E] to-[#D48A5A] text-[#0E1117] font-black',
    contactBg: 'bg-gradient-to-r from-[#12161E]/95 via-[#181D27]/95 to-[#121920]/95',
    contactBorder: 'border border-[#E2C57E]/55',
    topCode: 'SOLARIS-3 // RESONATOR FREQUENCY ARCHIVE',
    orbitStroke1: 'rgba(226, 197, 126, 0.24)',
    orbitStroke2: '#72E6E8',
    isDarkTheme: true,
    promoShell:
      'bg-gradient-to-r from-[#171B24] via-[#212734] to-[#141820] border-[1.5px] border-[#E2C57E] shadow-[0_10px_28px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(114,230,232,0.28)]',
    promoPill: 'bg-gradient-to-r from-[#E8CD89] to-[#C8A458] text-[#0E1117]',
    promoHeadline: 'text-[#FAF5E8]',
    promoSub: 'text-[#7BE8EC]',
  },
  dota2: {
    rootBg: 'bg-dota2-ancient text-[#F4EDE1]',
    outerBorder:
      'border-[1.5px] border-[#C9A461]/55 shadow-[inset_0_0_0_1px_rgba(194,60,42,0.28),0_16px_42px_rgba(0,0,0,0.72)]',
    textPrimary: 'text-[#FAF3E6]',
    textSecondary: 'text-[#D6CEC2]',
    textMuted: 'text-[#9C9082]',
    panelBg: 'bg-[#161214]/92 backdrop-blur-md dota2-forged-panel',
    panelBorder: 'border border-[#C9A461]/40',
    orbitPodBg:
      'bg-[#161214]/88 backdrop-blur-md shadow-[inset_0_1px_0_rgba(212,173,106,0.18),0_14px_34px_rgba(0,0,0,0.65)]',
    orbitPodBorder: 'border border-[#C9A461]/34',
    headerBadgeBg:
      'bg-gradient-to-r from-[#8E2418] via-[#B83222] to-[#7A1E14] border border-[#D4AD6A]/75 shadow-[inset_0_1px_0_rgba(255,215,155,0.24)]',
    headerBadgeText: 'text-[#FBF2E3]',
    tagBg: 'bg-[#1E181A]/94',
    tagText: 'text-[#EFE4D2]',
    tagBorder: 'border border-[#C9A461]/35',
    accentTagBg: 'bg-gradient-to-r from-[#C23C2A] to-[#982518] border border-[#E0BC75]/80',
    accentTagText: 'text-[#FFF4E0] font-black',
    avatarRing:
      'border-[2.5px] border-[#D4AD6A] shadow-[0_0_0_2px_#B83222,0_0_28px_rgba(194,60,42,0.38)]',
    cardTileBg: 'bg-[#0F0C0E]/92',
    cardTileBorder: 'border border-[#C9A461]/26',
    thunderBg: 'bg-[#1E1213]/94',
    thunderBorder: 'border-[1.5px] border-[#C23C2A]/75',
    thunderTitle:
      'bg-gradient-to-r from-[#B83222] to-[#8C1D13] text-[#FBF2E3] border border-[#D4AD6A]/60',
    contactBg: 'bg-gradient-to-r from-[#171314]/96 via-[#201718]/96 to-[#1A1613]/96',
    contactBorder: 'border border-[#C9A461]/55',
    topCode: 'DEFENSE OF THE ANCIENTS // HERO ARCHIVE',
    orbitStroke1: 'rgba(212, 173, 106, 0.25)',
    orbitStroke2: '#E04A32',
    isDarkTheme: true,
    promoShell:
      'bg-gradient-to-r from-[#7F1D14] via-[#B43020] to-[#5E1610] border-[1.5px] border-[#E0BC75] shadow-[0_10px_28px_rgba(194,60,42,0.36),inset_0_1px_0_rgba(255,232,184,0.28)]',
    promoPill: 'bg-[#121011] text-[#E6C47E] border border-[#D4AD6A]/65',
    promoHeadline: 'text-[#FFF6E8]',
    promoSub: 'text-[#F3D9A4]',
  },
  transpride: {
    rootBg: 'bg-transpride-cloud text-[#242D47]',
    outerBorder:
      'border-2 border-[#5BCEFA]/55 shadow-[0_14px_38px_rgba(91,206,250,0.16),0_6px_22px_rgba(245,169,184,0.18)]',
    textPrimary: 'text-[#1F2942]',
    textSecondary: 'text-[#4B587A]',
    textMuted: 'text-[#6D7B9E]',
    panelBg: 'bg-white/92 backdrop-blur-md transpride-glass-panel',
    panelBorder: 'border border-[#5BCEFA]/36',
    orbitPodBg:
      'bg-white/90 backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_12px_30px_rgba(91,206,250,0.12),0_4px_14px_rgba(245,169,184,0.12)]',
    orbitPodBorder: 'border-[1.5px] border-[#F5A9B8]/45',
    headerBadgeBg:
      'bg-gradient-to-r from-[#5BCEFA] via-[#DFF5FF] to-[#F5A9B8] border border-white shadow-[0_4px_14px_rgba(91,206,250,0.24)]',
    headerBadgeText: 'text-[#1F2942]',
    tagBg: 'bg-white/95',
    tagText: 'text-[#283554]',
    tagBorder: 'border border-[#5BCEFA]/45',
    accentTagBg:
      'bg-gradient-to-r from-[#5BCEFA] via-[#D8F2FF] to-[#F5A9B8] border border-white shadow-[0_2px_8px_rgba(245,169,184,0.30)]',
    accentTagText: 'text-[#1F2942] font-black',
    avatarRing:
      'border-[3px] border-white shadow-[0_0_0_2.5px_#5BCEFA,0_0_0_5px_#F5A9B8,0_10px_24px_rgba(91,206,250,0.28)]',
    cardTileBg: 'bg-[#F8FCFF]',
    cardTileBorder: 'border border-[#5BCEFA]/24',
    thunderBg: 'bg-[#FFF5F8]/95',
    thunderBorder: 'border-[1.5px] border-[#F5A9B8]/70',
    thunderTitle:
      'bg-gradient-to-r from-[#F5A9B8] to-[#F9C6D1] text-[#351B28] border border-white',
    contactBg: 'bg-gradient-to-r from-[#EAF8FF] via-[#FFFFFF] to-[#FFF2F5]',
    contactBorder: 'border-[1.5px] border-[#5BCEFA]/50',
    topCode: 'PRIDE // BLUE · PINK · WHITE ARCHIVE',
    orbitStroke1: 'rgba(91, 206, 250, 0.36)',
    orbitStroke2: '#F5A9B8',
    isDarkTheme: false,
    promoShell:
      'bg-gradient-to-r from-[#5BCEFA] via-[#E8F7FF] to-[#F5A9B8] border-2 border-white shadow-[0_10px_28px_rgba(91,206,250,0.28)]',
    promoPill: 'bg-[#1F2942] text-white',
    promoHeadline: 'text-[#1F2942]',
    promoSub: 'text-[#39486E]',
  },
};

const MODULE_ICONS: Record<ModuleKey, React.ReactNode> = {
  watch: <Tv className="w-3.5 h-3.5" />,
  listen: <Disc3 className="w-3.5 h-3.5" />,
  oshi: <Heart className="w-3.5 h-3.5" />,
  play: <Gamepad2 className="w-3.5 h-3.5" />,
};

const ROMAN_ACTS = ['ACT.I', 'ACT.II', 'ACT.III', 'ACT.IV'];

function chunkPhotoRows(
  photos: PhotoShowcaseItem[],
  isMobileMode: boolean
): PhotoShowcaseItem[][] {
  const n = photos.length;
  if (isMobileMode) {
    if (n <= 2) return [photos];
    if (n === 3) return [photos.slice(0, 1), photos.slice(1, 3)];
    if (n === 5) return [photos.slice(0, 1), photos.slice(1, 3), photos.slice(3, 5)];
    const rows: PhotoShowcaseItem[][] = [];
    for (let i = 0; i < n; i += 2) {
      rows.push(photos.slice(i, i + 2));
    }
    return rows;
  }
  if (n <= 3) return [photos];
  if (n === 4) return [photos.slice(0, 2), photos.slice(2, 4)];
  if (n === 5) return [photos.slice(0, 2), photos.slice(2, 5)];
  return [photos.slice(0, 3), photos.slice(3, 6)];
}

export const CardCanvas: React.FC<CardCanvasProps> = ({
  state,
  cardRef,
  renderMode = 'poster',
}) => {
  const isMobile = renderMode === 'mobile';
  const sectionHeadingClass = `card-section-heading leading-tight ${isMobile ? 'text-base' : 'text-lg'}`;
  const t = THEME_TOKENS[state.theme];
  const birth = deriveBirthInfo(state.birthDate);
  const footerNickname = state.nickname.trim();

  const mbtiComplete = state.mbti.every((v) => v !== null)
    ? state.mbti.join('')
    : '';

  const formattedIps = state.ips
    .map((ip) => ({
      text: formatIpEntry(ip),
      isOverseas: ip.regionType === 'overseas',
    }))
    .filter((x) => x.text.length > 0);

  const ageBadgeText = birth.valid
    ? state.ageDisplayMode === 'yearShort'
      ? `${birth.yearShort}`
      : `${birth.age}岁`
    : '';

  const activeModules: InterestModule[] = state.moduleOrder
    .map((key) => state.modules[key])
    .filter((mod) => mod.enabled && mod.items.some((it) => it.enabled));

  // Unified IP Badge (auto-hides completely when empty)
  const renderUnifiedIpBadge = (pillRounded = false) => {
    const shapeCls = pillRounded ? 'rounded-full px-3 py-1' : 'rounded-lg px-2.5 py-1';

    if (formattedIps.length === 0) {
      return null;
    }

    if (formattedIps.length === 1) {
      return (
        <span
          className={`inline-flex items-center gap-1.5 text-[11px] font-bold whitespace-nowrap ${shapeCls} ${t.tagBg} ${t.tagText} ${t.tagBorder}`}
        >
          <MapPin className="w-3 h-3 shrink-0 opacity-80" />
          <span className="whitespace-nowrap">{formattedIps[0].text}</span>
        </span>
      );
    }

    return (
      <div
        className={`inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[11px] font-bold ${shapeCls} ${t.tagBg} ${t.tagText} ${t.tagBorder}`}
      >
        <span className="inline-flex items-center gap-1 whitespace-nowrap">
          <MapPin className="w-3 h-3 shrink-0 opacity-80" />
          <span
            className={`px-1.5 py-0.2 rounded-full text-[9.5px] leading-tight whitespace-nowrap ${t.accentTagBg} ${t.accentTagText}`}
          >
            主
          </span>
          <span>{formattedIps[0].text}</span>
        </span>
        <span className="inline-flex items-center gap-1 whitespace-nowrap">
          <span className="px-1.5 py-0.2 rounded-full text-[9.5px] leading-tight bg-current/14 whitespace-nowrap">
            副
          </span>
          <span>{formattedIps[1].text}</span>
        </span>
      </div>
    );
  };

  // Personal Attribute Pills
  const renderAttributeTags = (justifyCls: string, pillRounded = false) => {
    const chipShape = pillRounded ? 'rounded-full px-2.5 py-0.5' : 'rounded-md px-2.5 py-0.5';

    return (
      <div className={`flex flex-wrap items-center ${justifyCls} gap-1.5`}>
        <span
          className={`inline-flex items-center gap-1 ${chipShape} text-[11.5px] font-bold whitespace-nowrap ${t.tagBg} ${t.tagText} ${t.tagBorder}`}
        >
          {state.gender === '男' || state.gender === '女' ? (
            <>
              <GenderIcon gender={state.gender} className="w-3.5 h-3.5" />
              <span>{state.gender}</span>
            </>
          ) : (
            <span>♂/♀ 性别待选</span>
          )}
        </span>

        {ageBadgeText && (
          <span
            className={`${chipShape} text-[11.5px] font-bold font-mono-tech whitespace-nowrap ${t.tagBg} ${t.tagText} ${t.tagBorder}`}
          >
            {ageBadgeText}
          </span>
        )}

        {birth.precision === 'day' && birth.zodiac && state.showZodiac && (
          <span
            className={`${chipShape} text-[11.5px] font-bold whitespace-nowrap ${t.tagBg} ${t.tagText} ${t.tagBorder}`}
          >
            {birth.zodiacSymbol} {birth.zodiac}
          </span>
        )}

        {mbtiComplete && (
          <span
            className={`${chipShape} text-[11.5px] font-mono-tech tracking-wider whitespace-nowrap shadow-xs ${t.accentTagBg} ${t.accentTagText}`}
          >
            ✦ {mbtiComplete}
          </span>
        )}
      </div>
    );
  };

  // Softened Star-Orbit Core (also used as top hero core in Mobile Long Card!)
  const renderSoftOrbitCore = (compactMobile = false) => {
    return (
      <div
        className={`relative flex flex-col items-center text-center ${
          compactMobile ? 'py-2 px-2' : 'py-3 px-2'
        } select-none`}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-3 w-40 h-40 rounded-full blur-2xl opacity-22"
          style={{
            background: `radial-gradient(circle, ${t.orbitStroke2} 0%, transparent 72%)`,
          }}
        />

        <div
          className={`relative ${
            compactMobile ? 'w-38 h-38' : 'w-44 h-44'
          } flex items-center justify-center shrink-0`}
        >
          <svg
            viewBox="0 0 180 180"
            className="pointer-events-none absolute inset-0 w-full h-full overflow-visible"
            fill="none"
          >
            <circle
              cx="90"
              cy="90"
              r="76"
              stroke={t.orbitStroke1}
              strokeWidth="1.1"
            />
            <ellipse
              cx="90"
              cy="90"
              rx="88"
              ry="56"
              transform="rotate(-16 90 90)"
              stroke={t.orbitStroke1}
              strokeWidth="1"
            />
            <circle cx="24" cy="52" r="3" fill={t.orbitStroke2} opacity="0.65" />
            <circle cx="156" cy="128" r="2.6" fill={t.orbitStroke2} opacity="0.55" />
            <path
              d="M90 8 C90.8 11.5 91.5 12.2 95 13 C91.5 13.8 90.8 14.5 90 18 C89.2 14.5 88.5 13.8 85 13 C88.5 12.2 89.2 11.5 90 8Z"
              fill={t.orbitStroke2}
              opacity="0.7"
            />
          </svg>

          <div
            className={`relative z-10 ${
              compactMobile ? 'w-[106px] h-[106px]' : 'w-[122px] h-[122px]'
            } rounded-full overflow-hidden flex items-center justify-center bg-black/15 ${
              t.avatarRing
            }`}
          >
            {state.avatar ? (
              <img
                src={state.avatar}
                alt={state.nickname || 'Avatar'}
                crossOrigin={state.avatar.startsWith('data:') ? undefined : 'anonymous'}
                className="w-full h-full object-cover object-top"
              />
            ) : (
              <div className="flex flex-col items-center justify-center text-center px-2 opacity-60">
                <User className="w-7 h-7 mb-1" />
                <span className="text-[10px] font-bold leading-tight">
                  待上传头像
                </span>
              </div>
            )}
          </div>
        </div>

        <div className="relative z-20 mt-1 space-y-2 w-full">
          <div>
            <div
              className={`${
                compactMobile ? 'text-lg' : 'text-xl'
              } font-black tracking-tight break-words ${t.textPrimary} ${
                state.theme === 'astral' ? 'astral-shimmer-text' : ''
              } ${state.theme === 'wuwa' ? 'wuwa-shimmer-text' : ''} ${
                state.theme === 'dota2' ? 'dota2-ember-text' : ''
              } ${
                state.theme === 'avemujica' ? 'font-astral' : ''
              }`}
            >
              {state.nickname.trim()
                ? state.showCnPrefix
                  ? `cn：${state.nickname.trim()}`
                  : state.nickname.trim()
                : '未填写圈名'}
            </div>
            <div
              className={`text-[9.5px] font-mono-tech uppercase tracking-[0.18em] whitespace-nowrap mt-0.5 ${t.textMuted}`}
            >
              {state.theme === 'genshin'
                ? '✦ TEYVAT // TRAVELER ARCHIVE ✦'
                : state.theme === 'avemujica'
                  ? '☾ PERSONA // MASQUERADE ☽'
                  : state.theme === 'bandori'
                    ? '★ STARLIGHT PROFILE ★'
                    : state.theme === 'nte'
                      ? '◎ HETHEREAU // ANOMALY FILE ◎'
                      : state.theme === 'wuwa'
                        ? '✧ SOLARIS-3 // RESONATOR ✧'
                        : state.theme === 'dota2'
                          ? '❖ BATTLE OF THE ANCIENTS // PROFILE ❖'
                          : state.theme === 'transpride'
                            ? '✦ BLUE · PINK · WHITE // PROFILE ✦'
                            : '✦ HOSHIMUSUBI // PROFILE ✦'}
            </div>
          </div>

          {renderAttributeTags('justify-center', true)}

          {formattedIps.length > 0 && (
            <div className="flex justify-center pt-0.5">
              {renderUnifiedIpBadge(true)}
            </div>
          )}
        </div>
      </div>
    );
  };

  // Standard Identity Card (for Poster 'hero' and 'dossier' modes)
  const renderIdentityCardBox = (isHorizontal = false) => {
    return (
      <div
        className={`relative flex ${
          isHorizontal
            ? 'flex-row items-center gap-5 p-5'
            : 'flex-col items-center text-center p-4'
        } ${t.panelBg} ${t.panelBorder} ${
          state.theme === 'endfield'
            ? 'endfield-chamfer'
            : state.theme === 'wuwa'
              ? 'wuwa-chamfer'
              : state.theme === 'phantom'
                ? 'rounded-none'
                : 'rounded-3xl'
        }`}
      >
        <div className="relative flex items-center justify-center my-1 shrink-0">
          <div className="w-32 h-32 rounded-full p-1.5 border border-current/18 flex items-center justify-center">
            <div
              className={`w-28 h-28 rounded-full overflow-hidden flex items-center justify-center bg-black/15 ${t.avatarRing}`}
            >
              {state.avatar ? (
                <img
                  src={state.avatar}
                  alt={state.nickname || 'Avatar'}
                  crossOrigin={state.avatar.startsWith('data:') ? undefined : 'anonymous'}
                  className="w-full h-full object-cover object-top"
                />
              ) : (
                <div className="flex flex-col items-center justify-center text-center px-2 opacity-55">
                  <User className="w-8 h-8 mb-1" />
                  <span className="text-[10px] font-bold leading-tight">
                    待上传头像
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        <div
          className={`flex-1 min-w-0 ${
            isHorizontal ? 'text-left' : 'text-center mt-2'
          } space-y-2.5 w-full`}
        >
          <div>
            <div
              className={`text-xl font-black tracking-tight break-words ${t.textPrimary} ${
                state.theme === 'astral' ? 'astral-shimmer-text' : ''
              } ${state.theme === 'wuwa' ? 'wuwa-shimmer-text' : ''} ${
                state.theme === 'dota2' ? 'dota2-ember-text' : ''
              }`}
            >
              {state.nickname.trim()
                ? state.showCnPrefix
                  ? `cn：${state.nickname.trim()}`
                  : state.nickname.trim()
                : '未填写圈名'}
            </div>
            <div
              className={`text-[10px] font-mono-tech uppercase tracking-widest whitespace-nowrap ${t.textMuted}`}
            >
              HOSHIMUSUBI // PROFILE
            </div>
          </div>

          {renderAttributeTags(isHorizontal ? 'justify-start' : 'justify-center', false)}

          {formattedIps.length > 0 && (
            <div className={`flex ${isHorizontal ? 'justify-start' : 'justify-center'} pt-0.5`}>
              {renderUnifiedIpBadge(false)}
            </div>
          )}
        </div>
      </div>
    );
  };

  // Module Header Renderer
  const renderModuleHeader = (mod: InterestModule, index: number, narrowMobile: boolean) => {
    const chars = Array.from(mod.label);
    const headerClass = narrowMobile ? 'card-module-header-narrow' : '';
    const number = `0${index + 1}`;

    if (state.theme === 'arknights') {
      return (
        <div className={`relative z-10 flex items-center justify-between gap-2 mb-3 pb-2 border-b border-white/10 ${headerClass}`}>
          <div className="flex items-center gap-2 min-w-0">
            <span className="inline-flex items-center gap-1.5 pl-2.5 pr-3 py-1 bg-[#202632] border-l-[3px] border-[#00B2FF] text-white shrink-0">
              {MODULE_ICONS[mod.key]}
              <span className={sectionHeadingClass}>
                {mod.label}
              </span>
            </span>
            <span className="card-section-caption text-[#38BDF8] whitespace-nowrap truncate">
              {mod.enLabel}
            </span>
          </div>
          <span className="text-[9.5px] font-mono-tech font-bold text-zinc-400 whitespace-nowrap shrink-0">
            {narrowMobile ? number : `PRTS // ${number}`}
          </span>
        </div>
      );
    }

    if (state.theme === 'honor') {
      return (
        <div className={`relative z-10 flex items-center justify-between gap-2 mb-3 pb-2 border-b border-[#E5BC6E]/25 ${headerClass}`}>
          <div className="flex items-center gap-2 min-w-0">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-[#233152] via-[#1B2642] to-[#302416] border border-[#E5BC6E]/80 text-[#FCE5B2] shadow-[0_3px_12px_rgba(0,0,0,0.35)] shrink-0">
              <span className="text-[#E5BC6E] text-[10px] leading-none">◆</span>
              <span className={sectionHeadingClass}>
                {mod.label}
              </span>
            </span>
            <span className="card-section-caption text-[#E5BC6E]/90 whitespace-nowrap truncate">
              {mod.enLabel}
            </span>
          </div>
          <span className="text-[10px] font-mono-tech font-bold text-[#E5BC6E]/75 whitespace-nowrap shrink-0">
            ◆ {number}
          </span>
        </div>
      );
    }

    if (state.theme === 'valorant') {
      return (
        <div className={`relative z-10 flex items-center justify-between gap-2 mb-3 pb-2 border-b border-[#ECE8E1]/15 ${headerClass}`}>
          <div className="flex items-center gap-2 min-w-0">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#FF4655] text-white border-r-2 border-[#ECE8E1] shrink-0">
              {MODULE_ICONS[mod.key]}
              <span className={sectionHeadingClass}>
                {mod.label}
              </span>
            </span>
            <span className="card-section-caption text-[#ECE8E1]/85 whitespace-nowrap truncate">
              // {mod.enLabel}
            </span>
          </div>
          <span className="text-[10px] font-mono-tech font-bold text-[#FF4655] whitespace-nowrap shrink-0">
            {number}
          </span>
        </div>
      );
    }

    if (state.theme === 'delta') {
      return (
        <div className={`relative z-10 flex items-center justify-between gap-2 mb-3 pb-2 border-b border-[#00F59B]/20 ${headerClass}`}>
          <div className="flex items-center gap-2 min-w-0">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm bg-[#00F59B] text-[#07130E] shrink-0">
              <span className="text-[10px] font-black leading-none">▲</span>
              <span className={sectionHeadingClass}>
                {mod.label}
              </span>
            </span>
            <span className="card-section-caption text-[#00F59B]/85 whitespace-nowrap truncate">
              {mod.enLabel}
            </span>
          </div>
          <span className="text-[9.5px] font-mono-tech font-bold text-[#73968A] whitespace-nowrap shrink-0">
            {narrowMobile ? number : `SEC-${number}`}
          </span>
        </div>
      );
    }

    if (state.theme === 'genshin') {
      return (
        <div className={`relative z-10 flex items-center justify-between gap-2 mb-3 pb-2 border-b border-[#D3BC8E]/45 ${headerClass}`}>
          <div className="flex items-center gap-2 min-w-0">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#3B4255] border border-[#D3BC8E] text-[#FAF3E3] shadow-[0_3px_10px_rgba(59,66,85,0.2)] shrink-0">
              <span className="text-[#E6C886] text-xs leading-none">✦</span>
              <span className={sectionHeadingClass}>
                {mod.label}
              </span>
            </span>
            <span className="card-section-caption text-[#9C7D46] whitespace-nowrap truncate">
              {mod.enLabel}
            </span>
          </div>
          <span className="inline-flex items-center gap-1 text-[10px] font-astral text-[#B59253] whitespace-nowrap shrink-0">
            <span>─</span>
            <span>✦</span>
          </span>
        </div>
      );
    }

    if (state.theme === 'zzz') {
      return (
        <div className={`relative z-10 flex items-center justify-between gap-2 mb-3 pb-2 border-b border-white/10 ${headerClass}`}>
          <div className="flex items-center gap-2 min-w-0">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#D8FA00] text-[#111215] border-2 border-[#111215] shadow-[0_3px_0_#FF5500] shrink-0">
              {MODULE_ICONS[mod.key]}
              <span className={sectionHeadingClass}>
                {mod.label}
              </span>
            </span>
            <span className="card-section-caption text-zinc-300 whitespace-nowrap truncate">
              {mod.enLabel}
            </span>
          </div>
          <span className="inline-flex items-center gap-1 text-[9.5px] font-mono-tech font-bold text-[#FF5500] whitespace-nowrap shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-[#FF5500]" />
            {narrowMobile ? number : `CH.${number}`}
          </span>
        </div>
      );
    }

    if (state.theme === 'phantom') {
      return (
        <div className={`relative z-10 flex items-end justify-between gap-2 mb-3 pb-2 border-b border-white/15 ${headerClass}`}>
          <div className="flex items-end gap-2 min-w-0">
            <div className="inline-flex items-center select-none shrink-0 -mt-1">
              <span className="w-8 h-8 bg-[#E60012] text-white border-2 border-white text-lg font-black flex items-center justify-center -rotate-4 -skew-x-6 shadow-[2px_2px_0_#000]">
                <span className="card-section-heading leading-none">{chars[0] || mod.label}</span>
              </span>
              {chars[1] && (
                <span className="w-9 h-9 -ml-1 bg-white text-black border-2 border-black text-xl leading-none font-black flex items-center justify-center rotate-3 -skew-x-6 shadow-[3px_3px_0_#E60012]">
                  <span className="card-section-heading leading-none">{chars[1]}</span>
                </span>
              )}
            </div>
            <span className="card-section-caption text-rose-300 truncate pb-0.5">
              {mod.enLabel}
            </span>
          </div>
          <span className="text-[10px] font-mono-tech text-zinc-400 whitespace-nowrap shrink-0">
            {number}
          </span>
        </div>
      );
    }

    if (state.theme === 'bandori') {
      return (
        <div className={`relative z-10 flex items-center justify-between gap-2 mb-3 pb-2 border-b border-[#FF3B7F]/15 ${headerClass}`}>
          <div className="flex items-center gap-2 min-w-0">
            <span className="inline-flex items-center gap-1.5 pl-2.5 pr-3.5 py-1 rounded-full bg-gradient-to-r from-[#FF3B7F] to-[#FF6FA5] text-white shadow-[0_4px_12px_rgba(255,59,127,0.25)] shrink-0">
              <span className="text-[#FFE066] text-sm leading-none">★</span>
              <span className={sectionHeadingClass}>
                {mod.label}
              </span>
            </span>
            <span className="card-section-caption text-[#D63372] whitespace-nowrap truncate">
              {mod.enLabel}
            </span>
          </div>
          <span className="text-xs text-[#FFB800] shrink-0">✦</span>
        </div>
      );
    }

    if (state.theme === 'avemujica') {
      return (
        <div className={`relative z-10 flex items-center justify-between gap-2 mb-3 pb-2 border-b border-[#C9A66B]/22 ${headerClass}`}>
          <div className="flex items-center gap-2 min-w-0">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-[#881337] via-[#9F1239] to-[#6B102B] border border-[#C9A66B]/55 text-[#FAF0DC] shrink-0">
              <span className="text-[#C9A66B] text-xs">☾</span>
              <span className={sectionHeadingClass}>
                {mod.label}
              </span>
            </span>
            <span className="card-section-caption text-[#C9A66B]/90 whitespace-nowrap truncate">
              {mod.enLabel}
            </span>
          </div>
          <span className="text-[10px] font-astral text-[#C9A66B]/75 whitespace-nowrap shrink-0">
            {ROMAN_ACTS[index % 4]}
          </span>
        </div>
      );
    }

    if (state.theme === 'nte') {
      return (
        <div className={`relative z-10 flex items-center justify-between gap-2 mb-3 pb-2 border-b border-[#9D5CFF]/25 ${headerClass}`}>
          <div className="flex items-center gap-2 min-w-0">
            <span className="inline-flex items-center gap-1.5 pl-2.5 pr-3.5 py-1 rounded-full bg-gradient-to-r from-[#7C3AED] via-[#A855F7] to-[#EC4899] text-white border border-[#2EF2C9]/80 shadow-[0_2.5px_0_#2EF2C9] shrink-0">
              <NteLoopIcon className="w-4 h-4 shrink-0" />
              <span className={sectionHeadingClass}>
                {mod.label}
              </span>
            </span>
            <span className="card-section-caption text-[#5FF7D6] whitespace-nowrap truncate">
              {mod.enLabel}
            </span>
          </div>
          <span className="inline-flex items-center gap-1 text-[9.5px] font-mono-tech font-bold text-[#C4B5FD] whitespace-nowrap shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-[#2EF2C9]" />
            {narrowMobile ? number : `LOOP.${number}`}
          </span>
        </div>
      );
    }

    if (state.theme === 'wuwa') {
      return (
        <div className={`relative z-10 flex items-center justify-between gap-2 mb-3 pb-2 border-b border-[#E2C57E]/22 ${headerClass}`}>
          <div className="flex items-center gap-2 min-w-0">
            <span className="inline-flex items-center gap-1.5 pl-2.5 pr-3 py-1 rounded-sm bg-[#1B202B] border border-[#E2C57E]/75 shadow-[inset_3px_0_0_#E2C57E] text-[#FAF3E0] shrink-0">
              <TacetMarkIcon className="w-4 h-4 text-[#E2C57E] shrink-0" />
              <span className={sectionHeadingClass}>
                {mod.label}
              </span>
            </span>
            <span className="card-section-caption text-[#7BE8EC]/90 whitespace-nowrap truncate">
              {mod.enLabel}
            </span>
          </div>
          <span className="inline-flex items-center gap-1.5 text-[9.5px] font-mono-tech font-bold text-[#E2C57E]/80 whitespace-nowrap shrink-0">
            {!narrowMobile && <WuwaWaveBars className="w-6 h-2.5 shrink-0" />}
            <span>{narrowMobile ? number : `FREQ.${number}`}</span>
          </span>
        </div>
      );
    }

    if (state.theme === 'dota2') {
      return (
        <div className={`relative z-10 flex items-center justify-between gap-2 mb-3 pb-2 border-b border-[#D4AD6A]/25 ${headerClass}`}>
          <div className="flex items-center gap-2 min-w-0">
            <span className="inline-flex items-center gap-1.5 pl-2 pr-3 py-1 rounded-sm bg-gradient-to-r from-[#8E2418] via-[#B83222] to-[#7A1E14] border border-[#D4AD6A]/75 shadow-[inset_0_1px_0_rgba(255,215,155,0.24)] text-[#FBF2E3] shrink-0">
              <DotaMapEmblem className="w-4 h-4 shrink-0" />
              <span className={sectionHeadingClass}>
                {mod.label}
              </span>
            </span>
            <span className="card-section-caption text-[#DFBE7D] whitespace-nowrap truncate">
              {mod.enLabel}
            </span>
          </div>
          <span className="inline-flex items-center gap-1 text-[10px] font-astral font-bold text-[#D4AD6A]/85 whitespace-nowrap shrink-0">
            <DotaAegisIcon className="w-3.5 h-3.5 shrink-0" />
            <span>{number}</span>
          </span>
        </div>
      );
    }

    if (state.theme === 'transpride') {
      return (
        <div className={`relative z-10 flex items-center justify-between gap-2 mb-3 pb-2 border-b border-[#5BCEFA]/28 ${headerClass}`}>
          <div className="flex items-center gap-2 min-w-0">
            <span className="inline-flex items-center gap-1.5 pl-2 pr-3.5 py-1 rounded-full bg-gradient-to-r from-[#5BCEFA] via-[#E5F7FF] to-[#F5A9B8] border border-white text-[#1F2942] shadow-[0_4px_12px_rgba(91,206,250,0.24)] shrink-0">
              <NarutomakiIcon className="w-4 h-4 shrink-0" />
              <span className={sectionHeadingClass}>
                {mod.label}
              </span>
            </span>
            <span className="card-section-caption text-[#1E88C7] whitespace-nowrap truncate">
              {mod.enLabel}
            </span>
          </div>
          <span className="inline-flex items-center gap-1 text-[10px] font-mono-tech font-bold text-[#D96B8A] whitespace-nowrap shrink-0">
            ✦ {number}
          </span>
        </div>
      );
    }

    return (
      <div className={`relative z-10 flex items-center justify-between gap-2 mb-3 pb-2 border-b border-current/10 ${headerClass}`}>
        <div className="flex items-center gap-2 min-w-0">
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 whitespace-nowrap shrink-0 ${
              t.headerBadgeBg
            } ${t.headerBadgeText} ${
              state.theme === 'schale'
                ? 'schale-skew-badge rounded-lg'
                : state.theme === 'astral'
                  ? 'rounded-full'
                  : 'rounded-sm'
            }`}
          >
            <span className="inline-flex items-center gap-1 whitespace-nowrap">
              {MODULE_ICONS[mod.key]}
              <span className={sectionHeadingClass}>{mod.label}</span>
            </span>
          </span>
          <span
            className={`card-section-caption whitespace-nowrap truncate ${t.textMuted}`}
          >
            {mod.enLabel}
          </span>
        </div>

        <span
          className={`text-[10px] font-mono-tech font-bold whitespace-nowrap shrink-0 ${t.textMuted}`}
        >
          {number}
        </span>
      </div>
    );
  };

  // Interest Module Card Renderer
  const renderInterestModule = (
    mod: InterestModule,
    index: number,
    isOrbitStyle = false,
    narrowHalf = false
  ) => {
    const enabledItems = mod.items.filter((i) => i.enabled);
    const isPoster = mod.aspect === 'poster';
    const count = enabledItems.length;

    const getTileWidthClass = () => {
      // Dedicated Vertical Mobile Long-Card proportions
      if (isMobile) {
        if (narrowHalf) {
          return isPoster ? 'w-[66px]' : 'w-[64px]';
        }
        if (isPoster) {
          return count <= 3 ? 'w-[86px]' : 'w-[74px]'; // 4 posters per row in 360px inner width!
        }
        if (count <= 3) return 'w-[88px]';
        if (count === 4) return 'w-[74px]';
        return 'w-[62px]'; // 5 discs/avatars/icons neatly in 1 single horizontal ribbon row!
      }

      if (state.layoutMode === 'hero') {
        if (isPoster) return count <= 4 ? 'w-[84px]' : 'w-[72px]';
        return count <= 3 ? 'w-[96px]' : 'w-[82px]';
      }
      if (isPoster) {
        if (count <= 3) return 'w-[80px]';
        if (count <= 4) return 'w-[65px]';
        return 'w-[63px]';
      }
      if (count <= 2) return 'w-[98px]';
      if (count <= 3) return 'w-[82px]';
      if (count === 4) return 'w-[82px]';
      return 'w-[76px]';
    };

    const tileWidthClass = getTileWidthClass();

    const getItemFrameShape = () => {
      if (isOrbitStyle) {
        if (mod.key === 'oshi' || mod.key === 'listen') {
          return 'rounded-full';
        }
        return 'rounded-2xl';
      }
      if (state.theme === 'endfield' || state.theme === 'phantom' || state.theme === 'wuwa' || state.theme === 'dota2') {
        return 'rounded-md';
      }
      return 'rounded-2xl';
    };

    const containerShape = isOrbitStyle
      ? `${isMobile ? (narrowHalf ? 'rounded-[20px] p-2.5' : 'rounded-[24px] p-3.5') : 'rounded-[28px] p-4'} ${t.orbitPodBg} ${t.orbitPodBorder}`
      : `${isMobile ? (narrowHalf ? 'p-2.5' : 'p-3.5') : 'p-4'} ${t.panelBg} ${t.panelBorder} ${
          state.theme === 'endfield'
            ? 'endfield-chamfer-sm'
            : state.theme === 'wuwa'
              ? 'wuwa-chamfer-sm'
              : state.theme === 'phantom'
                ? 'rounded-none'
                : narrowHalf
                  ? 'rounded-2xl'
                  : 'rounded-3xl'
        }`;

    return (
      <div key={mod.key} className={`relative flex flex-col ${containerShape}`}>
        {state.theme === 'avemujica' && (
          <span className="pointer-events-none absolute top-2.5 right-3 text-[10px] text-[#C9A66B]/40">
            ❖
          </span>
        )}

        {renderModuleHeader(mod, index, isMobile && narrowHalf)}

        <div
          className={`relative z-10 flex-1 flex flex-wrap items-start justify-center content-center ${
            isMobile ? 'gap-2' : 'gap-2.5'
          }`}
        >
          {enabledItems.map((item) => {
            const isDarkContain = item.fit === 'contain' && t.isDarkTheme;

            return (
              <div
                key={item.id}
                className={`${tileWidthClass} flex flex-col items-center group`}
              >
                <div
                  className={`relative w-full ${
                    isPoster ? 'aspect-[3/4]' : 'aspect-square'
                  } overflow-hidden ${
                    isDarkContain
                      ? 'bg-gradient-to-br from-zinc-100/95 to-slate-300/90'
                      : t.cardTileBg
                  } ${t.cardTileBorder} ${getItemFrameShape()}`}
                >
                  <MediaItemImage
                    key={item.image}
                    item={item}
                    frameRatio={isPoster ? 3 / 4 : 1}
                    alignTop={mod.aspect === 'avatar'}
                    containPadding="p-1.5"
                    forExport
                  />
                </div>
                <div
                  className={`mt-1 text-[9.5px] tracking-tight font-bold leading-snug text-center line-clamp-2 break-words w-full ${t.textSecondary}`}
                  title={item.title}
                >
                  {item.title}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  // Whisper-soft Star-Orbit Ambient Halo Backdrop SVG (Poster Mode)
  const renderSoftOrbitBackdrop = () => {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 900 540"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 w-full h-full overflow-visible"
        fill="none"
      >
        <ellipse
          cx="450"
          cy="270"
          rx="405"
          ry="215"
          transform="rotate(-8 450 270)"
          stroke={t.orbitStroke1}
          strokeWidth="1.1"
        />
        <ellipse
          cx="450"
          cy="270"
          rx="345"
          ry="175"
          transform="rotate(9 450 270)"
          stroke={t.orbitStroke1}
          strokeWidth="0.9"
        />
        <circle
          cx="450"
          cy="270"
          r="138"
          stroke={t.orbitStroke1}
          strokeWidth="1"
        />
        <circle cx="450" cy="54" r="2.5" fill={t.orbitStroke2} opacity="0.45" />
        <circle cx="450" cy="486" r="2.5" fill={t.orbitStroke2} opacity="0.45" />
      </svg>
    );
  };

  // Photo Showcase ("照片展示" — Optional, Proportional Justified Adaptive Gallery!)
  const renderPhotoShowcase = () => {
    if (!state.photos || state.photos.length === 0) return null;

    const rows = chunkPhotoRows(state.photos, isMobile);
    const isSingle = state.photos.length === 1;
    const photoCaptionClass = `card-section-body font-bold leading-tight text-white drop-shadow ${
      isMobile ? 'text-sm' : 'text-[15px]'
    }`;

    return (
      <div
        key="photos"
        className={`relative ${isMobile ? 'p-3.5' : 'p-4'} space-y-2.5 ${
          state.layoutMode === 'orbit' || isMobile
            ? `${isMobile ? 'rounded-[24px]' : 'rounded-[28px]'} ${t.orbitPodBg} ${t.orbitPodBorder}`
            : `${t.panelBg} ${t.panelBorder} ${
                state.theme === 'endfield'
                  ? 'endfield-chamfer-sm'
                  : state.theme === 'wuwa'
                    ? 'wuwa-chamfer-sm'
                    : state.theme === 'phantom'
                      ? 'rounded-none'
                      : 'rounded-3xl'
              }`
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <div
            className={`inline-flex items-center gap-1.5 px-3 py-1 whitespace-nowrap ${
              t.headerBadgeBg
            } ${t.headerBadgeText} ${
              state.theme === 'endfield' || state.theme === 'phantom' || state.theme === 'wuwa' || state.theme === 'dota2'
                ? 'rounded-sm'
                : 'rounded-full'
            }`}
          >
            <Camera className="size-4 shrink-0" />
            <span className={sectionHeadingClass}>照片展示</span>
            <span className="card-section-caption">// GALLERY</span>
          </div>
          <span className={`text-[10px] font-mono-tech whitespace-nowrap ${t.textMuted}`}>
            {state.photos.length} {state.photos.length > 1 ? 'MOMENTS' : 'MOMENT'}
          </span>
        </div>

        {isSingle ? (
          <div className="flex justify-center">
            <div
              className={`relative overflow-hidden rounded-2xl max-h-[250px] ${t.cardTileBorder}`}
              style={{
                aspectRatio: `${state.photos[0].ratio || 1.5}`,
                maxWidth: state.photos[0].ratio < 1 ? '200px' : '420px',
                width: '100%',
              }}
            >
              <img
                src={state.photos[0].image}
                alt={state.photos[0].caption || '照片展示'}
                crossOrigin={
                  state.photos[0].image.startsWith('data:') ? undefined : 'anonymous'
                }
                className="w-full h-full object-cover"
              />
              {state.photos[0].caption.trim() && (
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/35 to-transparent px-3 py-1.5">
                  <span className={photoCaptionClass}>
                    {state.photos[0].caption}
                  </span>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            {rows.map((row, rIdx) => (
              <div key={rIdx} className="flex flex-row gap-2 items-stretch">
                {row.map((photo) => {
                  const safeRatio = photo.ratio || 1.5;
                  return (
                    <div
                      key={photo.id}
                      style={{
                        flex: `${safeRatio} 1 0%`,
                        aspectRatio: `${safeRatio}`,
                      }}
                      className={`relative overflow-hidden rounded-xl min-w-0 ${t.cardTileBg} ${t.cardTileBorder}`}
                    >
                      <img
                        src={photo.image}
                        alt={photo.caption || '照片'}
                        crossOrigin={photo.image.startsWith('data:') ? undefined : 'anonymous'}
                        className="w-full h-full object-cover"
                      />
                      {photo.caption.trim() && (
                        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/35 to-transparent px-2 py-1">
                          <span className={`${photoCaptionClass} line-clamp-1`}>
                            {photo.caption}
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  // Bottom sections renderer
  const renderBottomSection = (key: BottomSectionKey) => {
    if (key === 'photos') {
      return renderPhotoShowcase();
    }

    const isOrbit = state.layoutMode === 'orbit' || isMobile;
    const noteBodyClass = `card-section-body min-w-0 flex-1 wrap-anywhere leading-relaxed ${
      isMobile ? 'text-base' : 'text-[17px]'
    } ${t.textPrimary}`;

    if (key === 'thunder') {
      const thunderPoints = state.thunderPoints.trim();
      if (!thunderPoints) return null;
      return (
        <div
          key="thunder"
          className={`relative ${isMobile ? 'p-3.5' : 'p-4'} ${t.thunderBg} ${t.thunderBorder} ${
            state.theme === 'endfield'
              ? 'endfield-chamfer-sm'
              : state.theme === 'wuwa' && !isOrbit
                ? 'wuwa-chamfer-sm'
                : state.theme === 'phantom'
                  ? 'rounded-none'
                  : isOrbit
                    ? 'rounded-[24px]'
                    : 'rounded-3xl'
          }`}
        >
          {state.theme === 'zzz' && (
            <div className="h-1.5 w-24 zzz-caution-bar rounded-full mb-2" />
          )}
          {state.theme === 'endfield' && (
            <div className="h-1.5 w-24 endfield-hazard-stripe mb-2" />
          )}
          {state.theme === 'nte' && (
            <div className="h-1.5 w-24 nte-anomaly-bar rounded-full mb-2" />
          )}
          {state.theme === 'transpride' && (
            <div className="h-1.5 w-24 transpride-stripe-bar rounded-full border border-white/80 mb-2" />
          )}
          {state.theme === 'dota2' && (
            <div className="h-1.5 w-24 dota2-ember-bar rounded-sm mb-2" />
          )}
          <div className={`flex ${isMobile ? 'flex-col gap-2' : 'flex-row items-start gap-3'}`}>
            <div
              className={`inline-flex items-center gap-1.5 px-3 py-1 shrink-0 self-start whitespace-nowrap ${
                t.thunderTitle
              } ${
                state.theme === 'endfield' || state.theme === 'phantom' || state.theme === 'wuwa' || state.theme === 'dota2'
                  ? 'rounded-sm'
                  : 'rounded-full'
              }`}
            >
              <AlertTriangle className="size-4 shrink-0" />
              <span className={sectionHeadingClass}>雷点预警</span>
              <span className="card-section-caption">// BOUNDARY</span>
            </div>
            <p className={`${noteBodyClass} font-bold`}>{thunderPoints}</p>
          </div>
        </div>
      );
    }

    if (key === 'supplement') {
      if (!state.supplement.trim()) return null;
      return (
        <div
          key="supplement"
          className={`relative ${isMobile ? 'p-3.5' : 'p-4'} ${
            isOrbit
              ? `${t.orbitPodBg} ${t.orbitPodBorder} rounded-[24px]`
              : `${t.panelBg} ${t.panelBorder}`
          } ${
            !isOrbit
              ? state.theme === 'endfield'
                ? 'endfield-chamfer-sm'
                : state.theme === 'wuwa'
                  ? 'wuwa-chamfer-sm'
                  : state.theme === 'phantom'
                    ? 'rounded-none'
                    : 'rounded-3xl'
              : ''
          }`}
        >
          <div className={`flex ${isMobile ? 'flex-col gap-2' : 'flex-row items-start gap-3'}`}>
            <div
              className={`inline-flex items-center gap-1.5 px-3 py-1 shrink-0 self-start whitespace-nowrap ${
                t.headerBadgeBg
              } ${t.headerBadgeText} ${
                state.theme === 'endfield' || state.theme === 'phantom' || state.theme === 'wuwa' || state.theme === 'dota2'
                  ? 'rounded-sm'
                  : 'rounded-full'
              }`}
            >
              <Sparkles className="size-4 shrink-0" />
              <span className={sectionHeadingClass}>补充档案</span>
              <span className="card-section-caption">// EXTRA</span>
            </div>
            <p className={`${noteBodyClass} font-semibold`}>{state.supplement}</p>
          </div>
        </div>
      );
    }

    // Contact & QR Code section — Pure vector QQ & WeChat logos (zero "QQ"/"微信" text!)
    const qqVal = (state.contact.qq || '').trim();
    const wxVal = (state.contact.wechat || '').trim();
    const noteVal = (state.contact.note || '').trim();
    const hasAnyAccount = qqVal.length > 0 || wxVal.length > 0;
    const hasQr = (state.contact.qrCode || '').trim().length > 0;
    const contactDarkOverride =
      state.theme === 'endfield' ? 'text-white' : t.textPrimary;
    const contactSubOverride =
      state.theme === 'endfield' ? 'text-zinc-300' : t.textSecondary;

    return (
      <div
        key="contact"
        className={`relative ${
          isMobile ? 'p-3.5' : 'p-4'
        } flex flex-row items-center justify-between gap-3 ${t.contactBg} ${
          t.contactBorder
        } ${
          state.theme === 'endfield'
            ? 'endfield-chamfer'
            : state.theme === 'wuwa' && !isOrbit
              ? 'wuwa-chamfer'
              : state.theme === 'phantom'
                ? 'rounded-none'
                : isOrbit
                  ? 'rounded-[26px]'
                  : 'rounded-3xl'
        }`}
      >
        <div className="flex-1 min-w-0 text-left space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 text-[10.5px] font-black uppercase tracking-wider whitespace-nowrap ${
                state.theme === 'endfield'
                  ? 'bg-[#FFE600] text-black'
                  : `${t.accentTagBg} ${t.accentTagText}`
              } rounded-full`}
            >
              <MessageSquareHeart className="w-3 h-3 shrink-0" />
              <span className="whitespace-nowrap">CONNECT</span>
            </span>
          </div>

          {hasAnyAccount ? (
            <div
              className={`flex ${
                isMobile ? 'flex-col gap-1.5' : 'flex-wrap items-center gap-x-5 gap-y-1.5'
              }`}
            >
              {qqVal && (
                <div className="inline-flex items-center gap-2 min-w-0">
                  <span className="w-7 h-7 rounded-full bg-current/10 border border-current/15 flex items-center justify-center shrink-0">
                    <QqLogoIcon className="w-4 h-4" colored />
                  </span>
                  <span
                    className={`${
                      isMobile ? 'text-sm' : 'text-base sm:text-lg'
                    } font-mono-tech font-black tracking-wide break-all ${contactDarkOverride}`}
                  >
                    {qqVal}
                  </span>
                </div>
              )}

              {wxVal && (
                <div className="inline-flex items-center gap-2 min-w-0">
                  <span className="w-7 h-7 rounded-full bg-current/10 border border-current/15 flex items-center justify-center shrink-0">
                    <WechatLogoIcon className="w-4.5 h-4.5" colored />
                  </span>
                  <span
                    className={`${
                      isMobile ? 'text-sm' : 'text-base sm:text-lg'
                    } font-mono-tech font-black tracking-wide break-all ${contactDarkOverride}`}
                  >
                    {wxVal}
                  </span>
                </div>
              )}
            </div>
          ) : (
            <div className={`text-xs sm:text-sm font-medium ${contactSubOverride}`}>
              {hasQr ? '请扫描右侧二维码添加好友' : '待填写联系方式或上传二维码'}
            </div>
          )}

          {noteVal && (
            <div className={`text-[11px] sm:text-xs font-medium ${contactSubOverride}`}>
              {noteVal}
            </div>
          )}
        </div>

        {/* QR Frame — only render when user uploaded a QR code */}
        {hasQr && (
          <div className="flex items-center shrink-0">
            <div className="p-1.5 bg-white rounded-xl shadow-md border border-black/15 flex flex-col items-center">
              <img
                src={state.contact.qrCode}
                alt="Contact QR"
                crossOrigin={
                  state.contact.qrCode.startsWith('data:') ? undefined : 'anonymous'
                }
                className={`${
                  isMobile ? 'w-[72px] h-[72px]' : 'w-[88px] h-[88px]'
                } object-contain rounded-lg`}
              />
              <span className="text-[8.5px] font-mono-tech font-bold text-zinc-700 mt-0.5 whitespace-nowrap">
                SCAN TO ADD
              </span>
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderFooterSignature = () => (
    <div className={`card-section-caption card-footer-signature flex min-w-0 items-center gap-2 ${t.textPrimary}`}>
      <span className="shrink-0 rounded-md bg-current/10 px-2 py-0.5 whitespace-nowrap">
        {CARD_VERSION}
      </span>
      {footerNickname && <span className="min-w-0 truncate">@{footerNickname}</span>}
    </div>
  );

  // ============================================================================
  // DEDICATED MOBILE VERTICAL LONG-CARD STAGE (renderMode === 'mobile')
  // ============================================================================
  if (isMobile) {
    return (
      <div
        ref={cardRef}
        data-card-theme={state.theme}
        className={`relative overflow-hidden p-4 transition-colors duration-300 w-full ${
          t.rootBg
        } ${t.outerBorder} ${
          state.theme === 'endfield' || state.theme === 'phantom'
            ? 'rounded-none'
            : 'rounded-[28px]'
        }`}
      >
        {state.theme === 'schale' && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 schale-dot-overlay opacity-35"
          />
        )}
        {state.theme === 'genshin' && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 genshin-star-overlay opacity-45"
          />
        )}
        {state.theme === 'nte' && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[4px] bg-gradient-to-r from-[#2EF2C9] via-[#9D5CFF] to-[#FF4DA6]"
          />
        )}
        {state.theme === 'wuwa' && (
          <>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-transparent via-[#E2C57E]/90 to-[#72E6E8]/75"
            />
            <WuwaWaveOverlay isMobile />
          </>
        )}
        {state.theme === 'dota2' && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#598307]/75 via-[#D4AD6A] to-[#C23C2A]"
          />
        )}
        {state.theme === 'transpride' && (
          <>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-[6px] transpride-stripe-bar"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 transpride-dot-overlay opacity-45"
            />
          </>
        )}

        {/* Compact Mobile Header (Zero Overflow!) */}
        <header className="relative z-10 flex items-center justify-between gap-2 pb-3 mb-3 border-b border-current/12">
          <div className="min-w-0 flex-1">
            <div className={`text-sm font-black tracking-wide truncate ${t.textPrimary}`}>
              星結帖 ホシムスビ·扩列卡
            </div>
            <div className={`text-[8.5px] font-mono-tech tracking-wider truncate ${t.textMuted}`}>
              {t.topCode}
            </div>
          </div>
          <BrandLogo theme={state.theme} variant="card" compact />
        </header>

        {/* Vertical Mobile Long-Image Stream — Supports all 3 Layout Modes */}
        <div className="relative z-10 space-y-3">
          {state.layoutMode === 'hero' ? (
            <>
              {/* Mobile Hero Layout: Compact Horizontal Identity Banner + 2-Column Magazine Grid */}
              <div
                className={`relative flex items-center gap-3.5 p-3.5 ${t.panelBg} ${t.panelBorder} ${
                  state.theme === 'endfield'
                    ? 'endfield-chamfer'
                    : state.theme === 'wuwa'
                      ? 'wuwa-chamfer'
                      : state.theme === 'phantom'
                        ? 'rounded-none'
                        : 'rounded-3xl'
                }`}
              >
                <div className="w-[82px] h-[82px] rounded-full p-1 border border-current/18 flex items-center justify-center shrink-0">
                  <div
                    className={`w-full h-full rounded-full overflow-hidden flex items-center justify-center bg-black/15 ${t.avatarRing}`}
                  >
                    {state.avatar ? (
                      <img
                        src={state.avatar}
                        alt={state.nickname || 'Avatar'}
                        crossOrigin={state.avatar.startsWith('data:') ? undefined : 'anonymous'}
                        className="w-full h-full object-cover object-top"
                      />
                    ) : (
                      <User className="w-6 h-6 opacity-55" />
                    )}
                  </div>
                </div>

                <div className="flex-1 min-w-0 text-left space-y-1.5">
                  <div>
                    <div
                      className={`text-base font-black tracking-tight break-words leading-tight ${t.textPrimary} ${
                        state.theme === 'astral' ? 'astral-shimmer-text' : ''
                      } ${state.theme === 'wuwa' ? 'wuwa-shimmer-text' : ''} ${
                        state.theme === 'dota2' ? 'dota2-ember-text' : ''
                      }`}
                    >
                      {state.nickname.trim()
                        ? state.showCnPrefix
                          ? `cn：${state.nickname.trim()}`
                          : state.nickname.trim()
                        : '未填写圈名'}
                    </div>
                    <div
                      className={`text-[8.5px] font-mono-tech uppercase tracking-widest mt-0.5 ${t.textMuted}`}
                    >
                      HERO BANNER // PROFILE
                    </div>
                  </div>
                  {renderAttributeTags('justify-start', true)}
                  {formattedIps.length > 0 && (
                    <div className="flex justify-start">{renderUnifiedIpBadge(true)}</div>
                  )}
                </div>
              </div>

              {activeModules.length > 0 && (
                <div className="grid grid-cols-2 gap-2.5 items-stretch">
                  {activeModules.map((mod, idx) => {
                    const isOddTrailing =
                      activeModules.length % 2 === 1 && idx === activeModules.length - 1;
                    return (
                      <div key={mod.key} className={isOddTrailing ? 'col-span-2' : 'min-w-0'}>
                        {renderInterestModule(mod, idx, false, !isOddTrailing)}
                      </div>
                    );
                  })}
                </div>
              )}

              {state.bottomOrder.map((secKey) => renderBottomSection(secKey))}
            </>
          ) : state.layoutMode === 'dossier' ? (
            <>
              {/* Mobile Dossier Layout: Tactical Operator Archive Header + Structured Cards */}
              <div
                className={`relative overflow-hidden p-3.5 ${t.panelBg} ${t.panelBorder} ${
                  state.theme === 'endfield'
                    ? 'endfield-chamfer'
                    : state.theme === 'wuwa'
                      ? 'wuwa-chamfer'
                      : state.theme === 'phantom'
                        ? 'rounded-none'
                        : 'rounded-2xl'
                }`}
              >
                <div className="flex items-center justify-between gap-2 pb-2 mb-2.5 border-b border-current/12 text-[9px] font-mono-tech uppercase tracking-wider">
                  <span className={`font-bold ${t.textPrimary}`}>
                    FILE // OPERATOR DOSSIER
                  </span>
                  <span className={`px-1.5 py-0.5 rounded bg-current/10 ${t.textMuted}`}>
                    MOD {activeModules.length} · PIC {state.photos.length}
                  </span>
                </div>

                <div className="flex items-start gap-3">
                  <div
                    className={`w-[76px] h-[76px] shrink-0 overflow-hidden bg-black/15 flex items-center justify-center ${
                      state.theme === 'endfield' || state.theme === 'phantom' || state.theme === 'wuwa'
                        ? 'rounded-lg'
                        : 'rounded-2xl'
                    } ${t.avatarRing}`}
                  >
                    {state.avatar ? (
                      <img
                        src={state.avatar}
                        alt={state.nickname || 'Avatar'}
                        crossOrigin={state.avatar.startsWith('data:') ? undefined : 'anonymous'}
                        className="w-full h-full object-cover object-top"
                      />
                    ) : (
                      <User className="w-6 h-6 opacity-55" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0 text-left space-y-1.5">
                    <div
                      className={`text-base font-black tracking-tight break-words leading-tight ${t.textPrimary} ${
                        state.theme === 'astral' ? 'astral-shimmer-text' : ''
                      } ${state.theme === 'wuwa' ? 'wuwa-shimmer-text' : ''} ${
                        state.theme === 'dota2' ? 'dota2-ember-text' : ''
                      }`}
                    >
                      {state.nickname.trim()
                        ? state.showCnPrefix
                          ? `cn：${state.nickname.trim()}`
                          : state.nickname.trim()
                        : '未填写圈名'}
                    </div>
                    {renderAttributeTags('justify-start', true)}
                    {formattedIps.length > 0 && (
                      <div className="flex justify-start">{renderUnifiedIpBadge(true)}</div>
                    )}
                  </div>
                </div>
              </div>

              {activeModules.map((mod, idx) => renderInterestModule(mod, idx, false))}

              {state.bottomOrder.map((secKey) => renderBottomSection(secKey))}
            </>
          ) : (
            <>
              {/* Mobile Orbit Layout (Default): Soft Star-Orbit Core + Rounded Cloud Pods */}
              {renderSoftOrbitCore(true)}
              {activeModules.map((mod, idx) => renderInterestModule(mod, idx, true))}
              {state.bottomOrder.map((secKey) => renderBottomSection(secKey))}
            </>
          )}
        </div>

        {/* Expressive High-Impact Mobile Promo CTA Banner + Version Signature */}
        <footer className="relative z-10 mt-4 pt-3 border-t border-current/12 space-y-2.5">
          {(() => {
            const promoUrl = getPromoSiteUrl();
            const displayHost = formatPromoDisplayUrl(promoUrl);
            const sharpPromo =
              state.theme === 'endfield' ||
              state.theme === 'phantom' ||
              state.theme === 'arknights' ||
              state.theme === 'valorant' ||
              state.theme === 'delta' ||
              state.theme === 'wuwa' ||
              state.theme === 'dota2';
            return (
              <div
                className={`relative overflow-hidden flex items-center justify-between gap-3 pl-3.5 pr-2.5 py-2.5 ${
                  sharpPromo ? 'rounded-md' : 'rounded-2xl'
                } ${t.promoShell}`}
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="inline-flex items-center gap-1">
                    <span
                      className={`px-2 py-0.5 text-[9px] font-black tracking-wider whitespace-nowrap ${
                        sharpPromo ? 'rounded-sm' : 'rounded-full'
                      } ${t.promoPill}`}
                    >
                      ✦ 免费一键生成同款
                    </span>
                  </div>
                  <div
                    className={`text-[15px] font-black tracking-wide leading-tight whitespace-nowrap ${t.promoHeadline}`}
                  >
                    扫码做同款扩列卡 →
                  </div>
                  <div
                    className={`text-[9.5px] font-mono-tech font-bold truncate opacity-90 ${t.promoSub}`}
                    title={promoUrl}
                  >
                    {displayHost}
                  </div>
                </div>

                {promoUrl && (
                  <div className="p-1 bg-white rounded-xl shadow-[0_4px_14px_rgba(0,0,0,0.22)] shrink-0">
                    <PromoQrCode value={promoUrl} size={52} />
                  </div>
                )}
              </div>
            );
          })()}

          {renderFooterSignature()}
        </footer>
      </div>
    );
  }

  // ============================================================================
  // WIDESCREEN POSTER STAGE (renderMode === 'poster', 940px Design Width)
  // ============================================================================
  const renderPosterMainStage = () => {
    if (state.layoutMode === 'orbit') {
      if (activeModules.length === 4) {
        const [tl, tr, bl, br] = activeModules;
        return (
          <div className="relative py-1">
            {renderSoftOrbitBackdrop()}
            <div className="relative z-10 flex flex-row items-center gap-4">
              <div className="flex-1 flex flex-col gap-4 min-w-0">
                {renderInterestModule(tl, 0, true)}
                {renderInterestModule(bl, 2, true)}
              </div>

              <div className="w-[252px] shrink-0 flex flex-col justify-center">
                {renderSoftOrbitCore(false)}
              </div>

              <div className="flex-1 flex flex-col gap-4 min-w-0">
                {renderInterestModule(tr, 1, true)}
                {renderInterestModule(br, 3, true)}
              </div>
            </div>
          </div>
        );
      }

      if (activeModules.length === 3) {
        const [m0, m1, m2] = activeModules;
        return (
          <div className="relative py-1 space-y-4">
            {renderSoftOrbitBackdrop()}
            <div className="relative z-10 flex flex-row items-center gap-4">
              <div className="flex-1 min-w-0">{renderInterestModule(m0, 0, true)}</div>
              <div className="w-[252px] shrink-0">{renderSoftOrbitCore(false)}</div>
              <div className="flex-1 min-w-0">{renderInterestModule(m1, 1, true)}</div>
            </div>
            <div className="relative z-10 max-w-[560px] mx-auto">
              {renderInterestModule(m2, 2, true)}
            </div>
          </div>
        );
      }

      const [leftMod, rightMod] = activeModules;
      return (
        <div className="relative py-1">
          {renderSoftOrbitBackdrop()}
          <div className="relative z-10 flex flex-row items-center gap-4">
            {leftMod && (
              <div className="flex-1 min-w-0">{renderInterestModule(leftMod, 0, true)}</div>
            )}
            <div className="w-[256px] shrink-0 mx-auto">{renderSoftOrbitCore(false)}</div>
            {rightMod && (
              <div className="flex-1 min-w-0">{renderInterestModule(rightMod, 1, true)}</div>
            )}
          </div>
        </div>
      );
    }

    if (state.layoutMode === 'hero') {
      return (
        <div className="space-y-4">
          {renderIdentityCardBox(true)}
          <div className="grid grid-cols-2 gap-4">
            {activeModules.map((mod, idx) => renderInterestModule(mod, idx, false))}
          </div>
        </div>
      );
    }

    return (
      <div className="flex flex-row items-start gap-4">
        <div className="w-[270px] shrink-0 space-y-4">
          {renderIdentityCardBox(false)}
          {renderBottomSection('contact')}
        </div>
        <div className="flex-1 min-w-0 space-y-4">
          <div className="grid grid-cols-2 gap-3.5">
            {activeModules.map((mod, idx) => renderInterestModule(mod, idx, false))}
          </div>
          {state.bottomOrder
            .filter((k) => k !== 'contact')
            .map((k) => renderBottomSection(k))}
        </div>
      </div>
    );
  };

  return (
    <div
      ref={cardRef}
      data-card-theme={state.theme}
      style={{ width: '940px' }}
      className={`relative overflow-hidden p-7 transition-colors duration-300 ${
        t.rootBg
      } ${t.outerBorder} ${
        state.theme === 'endfield' || state.theme === 'phantom'
          ? 'rounded-none'
          : 'rounded-[32px]'
      }`}
    >
      {state.theme === 'schale' && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 schale-dot-overlay opacity-40"
        />
      )}
      {state.theme === 'genshin' && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 genshin-star-overlay opacity-50"
        />
      )}
      {state.theme === 'nte' && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[4px] bg-gradient-to-r from-[#2EF2C9] via-[#9D5CFF] to-[#FF4DA6]"
        />
      )}
      {state.theme === 'wuwa' && (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-transparent via-[#E2C57E]/90 to-[#72E6E8]/75"
          />
          <WuwaWaveOverlay />
        </>
      )}
      {state.theme === 'dota2' && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#598307]/75 via-[#D4AD6A] to-[#C23C2A]"
        />
      )}
      {state.theme === 'transpride' && (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[6px] transpride-stripe-bar"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transpride-dot-overlay opacity-45"
          />
        </>
      )}

      {/* Top Poster Header Bar */}
      <header className="relative z-10 flex items-center justify-between gap-3 pb-4 mb-5 border-b border-current/12">
        <div className="flex items-center gap-2.5 min-w-0">
          {state.theme === 'genshin' && (
            <span className="px-2.5 py-0.5 rounded-full bg-[#3B4255] border border-[#D3BC8E] text-[#F5E4B8] text-[10.5px] font-astral font-bold tracking-wider whitespace-nowrap shrink-0">
              ✦ TEYVAT
            </span>
          )}
          {state.theme === 'arknights' && (
            <span className="px-2 py-0.5 bg-[#00B2FF] text-[#081018] text-[10.5px] font-mono-tech font-black tracking-wider whitespace-nowrap shrink-0">
              PRTS
            </span>
          )}
          {state.theme === 'honor' && (
            <span className="px-2.5 py-0.5 rounded-full bg-gradient-to-r from-[#E5BC6E] to-[#C8963E] text-[#0E1629] text-[10.5px] font-black tracking-wider whitespace-nowrap shrink-0">
              ◆ GLORY
            </span>
          )}
          {state.theme === 'valorant' && (
            <span className="px-2 py-0.5 bg-[#FF4655] text-white border-r-2 border-[#ECE8E1] text-[10.5px] font-tech font-black tracking-wider whitespace-nowrap shrink-0">
              // PROTOCOL
            </span>
          )}
          {state.theme === 'delta' && (
            <span className="px-2 py-0.5 rounded-sm bg-[#00F59B] text-[#07130E] text-[10.5px] font-mono-tech font-black tracking-wider whitespace-nowrap shrink-0">
              ▲ G.T.I.
            </span>
          )}
          {state.theme === 'zzz' && (
            <span className="px-2 py-0.5 rounded-full bg-[#D8FA00] text-[#111215] text-[10.5px] font-black whitespace-nowrap shrink-0">
              INTER-KNOT
            </span>
          )}
          {state.theme === 'avemujica' && (
            <span className="text-[#C9A66B] text-base shrink-0">☾</span>
          )}
          {state.theme === 'bandori' && (
            <span className="text-[#FF3B7F] text-base shrink-0">★</span>
          )}
          {state.theme === 'endfield' && (
            <span className="w-3 h-5 bg-[#FFE600] border border-[#141519] inline-block shrink-0" />
          )}
          {state.theme === 'phantom' && (
            <span className="px-2 py-0.5 bg-[#E60012] text-white text-[11px] font-black -skew-x-12 border border-white whitespace-nowrap shrink-0">
              ★ CALLING CARD
            </span>
          )}
          {state.theme === 'astral' && (
            <span className="text-[#E5C384] text-base shrink-0">✦</span>
          )}
          {state.theme === 'schale' && (
            <span className="px-2 py-0.5 rounded-md bg-[#10A8FF] text-white text-[11px] font-black schale-skew-badge whitespace-nowrap shrink-0">
              <span className="whitespace-nowrap">SCHALE ID</span>
            </span>
          )}
          {state.theme === 'nte' && (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#1B1633] border border-[#2EF2C9]/80 text-[#2EF2C9] shadow-[2px_2px_0_#9D5CFF] text-[10.5px] font-tech font-black tracking-wider whitespace-nowrap shrink-0">
              <NteLoopIcon className="w-3.5 h-3.5 shrink-0" />
              <span>NTE</span>
            </span>
          )}
          {state.theme === 'wuwa' && (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-sm bg-[#1A1E27] border border-[#E2C57E]/80 text-[#E2C57E] text-[10.5px] font-mono-tech font-bold tracking-wider whitespace-nowrap shrink-0">
              <TacetMarkIcon className="w-3.5 h-3.5 shrink-0" />
              <span>SOLARIS-3</span>
            </span>
          )}
          {state.theme === 'dota2' && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-sm bg-gradient-to-r from-[#8E2418] to-[#B83222] border border-[#D4AD6A]/80 text-[#FBF2E3] text-[10.5px] font-astral font-bold tracking-wider whitespace-nowrap shrink-0">
              <DotaMapEmblem className="w-3.5 h-3.5 shrink-0" />
              <span>DOTA 2</span>
            </span>
          )}
          {state.theme === 'transpride' && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/95 border border-[#5BCEFA]/60 text-[#1F2942] text-[10.5px] font-bold shadow-xs whitespace-nowrap shrink-0">
              <TransFlagIcon className="w-5 h-3 shrink-0" />
              <NarutomakiIcon className="w-3.5 h-3.5 shrink-0" />
            </span>
          )}
          <div className="min-w-0">
            <div className={`text-base font-black tracking-wide whitespace-nowrap ${t.textPrimary}`}>
              星結帖 ホシムスビ·扩列卡
            </div>
            <div className={`text-[10px] font-mono-tech tracking-widest whitespace-nowrap ${t.textMuted}`}>
              {t.topCode}
            </div>
          </div>
        </div>

        <BrandLogo theme={state.theme} variant="card" />
      </header>

      {/* Main Poster Content Stage */}
      <div className="relative z-10 space-y-4">
        {renderPosterMainStage()}

        {state.layoutMode !== 'dossier' && (
          <div className="space-y-3.5 pt-1">
            {state.bottomOrder.map((secKey) => renderBottomSection(secKey))}
          </div>
        )}
      </div>

      {/* Bottom Footer Signature: Bottom-Left Version Badge + High-Tension Promo QR CTA */}
      <footer className="relative z-10 mt-5 pt-4 border-t border-current/12 flex items-center justify-between gap-4">
        {renderFooterSignature()}

        {(() => {
          const promoUrl = getPromoSiteUrl();
          const displayHost = formatPromoDisplayUrl(promoUrl);
          const sharpPromo =
              state.theme === 'endfield' ||
              state.theme === 'phantom' ||
              state.theme === 'arknights' ||
              state.theme === 'valorant' ||
              state.theme === 'delta' ||
              state.theme === 'wuwa' ||
              state.theme === 'dota2';
          return (
            <div
              className={`relative overflow-hidden flex items-center gap-3.5 shrink-0 pl-4 pr-2.5 py-2 ${
                sharpPromo ? 'rounded-md' : 'rounded-2xl'
              } ${t.promoShell}`}
            >
              <div className="text-right min-w-0 space-y-1">
                <div className="flex justify-end">
                  <span
                    className={`px-2 py-0.5 text-[9.5px] font-black tracking-wider whitespace-nowrap ${
                      sharpPromo ? 'rounded-sm' : 'rounded-full'
                    } ${t.promoPill}`}
                  >
                    ✦ 免费一键生成同款
                  </span>
                </div>
                <div
                  className={`text-[15px] font-black tracking-wide leading-tight whitespace-nowrap ${t.promoHeadline}`}
                >
                  扫码做同款扩列卡 →
                </div>
                <div
                  className={`text-[10px] font-mono-tech font-bold leading-none whitespace-nowrap opacity-90 ${t.promoSub}`}
                  title={promoUrl}
                >
                  {displayHost}
                </div>
              </div>
              {promoUrl && (
                <div className="p-1 bg-white rounded-xl shadow-[0_4px_14px_rgba(0,0,0,0.22)] shrink-0">
                  <PromoQrCode value={promoUrl} size={58} />
                </div>
              )}
            </div>
          );
        })()}
      </footer>
    </div>
  );
};
