export type ThemeId =
  | 'genshin'
  | 'arknights'
  | 'honor'
  | 'valorant'
  | 'delta'
  | 'avemujica'
  | 'zzz'
  | 'bandori'
  | 'astral'
  | 'endfield'
  | 'schale'
  | 'phantom'
  | 'nte'
  | 'wuwa'
  | 'dota2'
  | 'transpride';

export type LayoutMode = 'orbit' | 'hero' | 'dossier';

export type ModuleKey = 'watch' | 'listen' | 'oshi' | 'play';

export type BottomSectionKey = 'photos' | 'thunder' | 'supplement' | 'contact';

export type MBTIDimension0 = 'E' | 'I' | null;
export type MBTIDimension1 = 'S' | 'N' | null;
export type MBTIDimension2 = 'T' | 'F' | null;
export type MBTIDimension3 = 'J' | 'P' | null;
export type MBTITuple = [MBTIDimension0, MBTIDimension1, MBTIDimension2, MBTIDimension3];

export interface IpEntry {
  id: string;
  regionType: 'domestic' | 'overseas';
  province: string;
  city: string;
  country: string;
}

export interface MediaCardItem {
  id: string;
  title: string;
  image: string;
  enabled: boolean;
  fit?: 'cover' | 'contain';
  zoom?: number; // Percentage relative to the item's default framing.
  imageOffset?: { x: number; y: number }; // Percentages of the frame width and height.
}

export interface InterestModule {
  key: ModuleKey;
  label: string;
  enLabel: string;
  enabled: boolean;
  aspect: 'poster' | 'square' | 'avatar' | 'icon';
  items: MediaCardItem[];
}

export interface PhotoShowcaseItem {
  id: string;
  image: string;
  caption: string;
  ratio: number; // width / height for adaptive justified layout
}

export interface ContactInfo {
  qq: string;
  wechat: string;
  note: string;
  qrCode: string;
}

export interface FriendCardState {
  theme: ThemeId;
  layoutMode: LayoutMode;
  avatar: string;
  nickname: string;
  showCnPrefix: boolean;
  gender: '男' | '女' | '';
  mbti: MBTITuple;
  ips: IpEntry[];
  birthDate: string;
  ageDisplayMode: 'yearShort' | 'age';
  showZodiac: boolean;
  modules: Record<ModuleKey, InterestModule>;
  moduleOrder: ModuleKey[];
  photos: PhotoShowcaseItem[];
  bottomOrder: BottomSectionKey[];
  thunderPoints: string;
  supplement: string;
  contact: ContactInfo;
}

export interface ValidationError {
  field: string;
  sectionId: string;
  message: string;
}
