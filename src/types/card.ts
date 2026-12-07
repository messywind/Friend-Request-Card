export type ThemeId =
  | 'avemujica'
  | 'zzz'
  | 'bandori'
  | 'astral'
  | 'endfield'
  | 'schale'
  | 'phantom';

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
  platform: 'QQ' | '微信' | '双平台 / 其他';
  account: string;
  secondAccount: string;
  qrCode: string;
  qrLabel: string;
}

export interface FriendCardState {
  theme: ThemeId;
  layoutMode: LayoutMode;
  avatar: string;
  nickname: string;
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
