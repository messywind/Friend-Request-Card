export interface ProvinceItem {
  name: string;
  cities: string[];
}

export const CHINA_PROVINCES: ProvinceItem[] = [
  { name: '北京市', cities: ['东城区', '西城区', '朝阳区', '海淀区', '丰台区', '石景山区', '通州区', '昌平区', '大兴区'] },
  { name: '上海市', cities: ['黄浦区', '徐汇区', '长宁区', '静安区', '普陀区', '虹口区', '杨浦区', '浦东新区', '闵行区', '松江区', '嘉定区'] },
  { name: '广东省', cities: ['广州市', '深圳市', '珠海市', '汕头市', '佛山市', '东莞市', '中山市', '惠州市', '江门市', '湛江市', '肇庆市'] },
  { name: '浙江省', cities: ['杭州市', '宁波市', '温州市', '嘉兴市', '湖州市', '绍兴市', '金华市', '衢州市', '舟山市', '台州市', '丽水市'] },
  { name: '江苏省', cities: ['南京市', '无锡市', '徐州市', '常州市', '苏州市', '南通市', '连云港市', '淮安市', '盐城市', '扬州市', '镇江市', '泰州市'] },
  { name: '四川省', cities: ['成都市', '绵阳市', '自贡市', '攀枝花市', '泸州市', '德阳市', '广元市', '遂宁市', '乐山市', '南充市', '宜宾市'] },
  { name: '湖北省', cities: ['武汉市', '黄石市', '十堰市', '宜昌市', '襄阳市', '鄂州市', '荆门市', '孝感市', '荆州市', '黄冈市', '咸宁市'] },
  { name: '湖南省', cities: ['长沙市', '株洲市', '湘潭市', '衡阳市', '邵阳市', '岳阳市', '常德市', '张家界市', '益阳市', '郴州市', '永州市'] },
  { name: '重庆市', cities: ['渝中区', '江北区', '南岸区', '九龙坡区', '沙坪坝区', '渝北区', '巴南区', '北碚区', '万州区'] },
  { name: '天津市', cities: ['和平区', '河东区', '河西区', '南开区', '河北区', '红桥区', '滨海新区', '西青区'] },
  { name: '福建省', cities: ['福州市', '厦门市', '莆田市', '三明市', '泉州市', '漳州市', '南平市', '龙岩市', '宁德市'] },
  { name: '山东省', cities: ['济南市', '青岛市', '淄博市', '枣庄市', '东营市', '烟台市', '潍坊市', '济宁市', '泰安市', '威海市', '临沂市'] },
  { name: '河南省', cities: ['郑州市', '开封市', '洛阳市', '平顶山市', '安阳市', '新乡市', '焦作市', '许昌市', '南阳市', '商丘市', '信阳市'] },
  { name: '陕西省', cities: ['西安市', '铜川市', '宝鸡市', '咸阳市', '渭南市', '延安市', '汉中市', '榆林市', '安康市'] },
  { name: '安徽省', cities: ['合肥市', '芜湖市', '蚌埠市', '淮南市', '马鞍山市', '淮北市', '铜陵市', '安庆市', '黄山市', '阜阳市'] },
  { name: '江西省', cities: ['南昌市', '景德镇市', '萍乡市', '九江市', '新余市', '鹰潭市', '赣州市', '吉安市', '宜春市', '上饶市'] },
  { name: '辽宁省', cities: ['沈阳市', '大连市', '鞍山市', '抚顺市', '本溪市', '丹东市', '锦州市', '营口市', '盘锦市'] },
  { name: '黑龙江省', cities: ['哈尔滨市', '齐齐哈尔市', '牡丹江市', '佳木斯市', '大庆市', '伊春市', '绥化市'] },
  { name: '吉林省', cities: ['长春市', '吉林市', '四平市', '辽源市', '通化市', '白山市', '松原市', '延边州'] },
  { name: '河北省', cities: ['石家庄市', '唐山市', '秦皇岛市', '邯郸市', '邢台市', '保定市', '张家口市', '承德市', '沧州市', '廊坊市'] },
  { name: '山西省', cities: ['太原市', '大同市', '阳泉市', '长治市', '晋城市', '朔州市', '晋中市', '运城市', '临汾市'] },
  { name: '广西壮族自治区', cities: ['南宁市', '柳州市', '桂林市', '梧州市', '北海市', '钦州市', '贵港市', '玉林市'] },
  { name: '云南省', cities: ['昆明市', '曲靖市', '玉溪市', '保山市', '昭通市', '丽江市', '普洱市', '大理州', '西双版纳州'] },
  { name: '贵州省', cities: ['贵阳市', '六盘水市', '遵义市', '安顺市', '毕节市', '铜仁市', '黔东南州', '黔南州'] },
  { name: '海南省', cities: ['海口市', '三亚市', '三沙市', '儋州市', '琼海市', '文昌市', '万宁市'] },
  { name: '甘肃省', cities: ['兰州市', '嘉峪关市', '金昌市', '白银市', '天水市', '武威市', '张掖市', '酒泉市'] },
  { name: '青海省', cities: ['西宁市', '海东市', '海北州', '海南州', '海西州'] },
  { name: '内蒙古自治区', cities: ['呼和浩特市', '包头市', '乌海市', '赤峰市', '通辽市', '鄂尔多斯市', '呼伦贝尔市'] },
  { name: '宁夏回族自治区', cities: ['银川市', '石嘴山市', '吴忠市', '固原市', '中卫市'] },
  { name: '新疆维吾尔自治区', cities: ['乌鲁木齐市', '克拉玛依市', '吐鲁番市', '哈密市', '昌吉州', '伊犁州', '喀什地区'] },
  { name: '西藏自治区', cities: ['拉萨市', '日喀则市', '昌都市', '林芝市', '山南市', '那曲市'] },
  { name: '香港特别行政区', cities: ['中西区', '湾仔区', '九龙城区', '油尖旺区', '沙田区', '荃湾区', '元朗区'] },
  { name: '澳门特别行政区', cities: ['花地玛堂区', '圣安多尼堂区', '大堂区', '路氹城'] },
  { name: '台湾省', cities: ['台北市', '新北市', '桃园市', '台中市', '台南市', '高雄市'] },
];

export const OVERSEAS_COUNTRIES: string[] = [
  '日本',
  '美国',
  '英国',
  '澳大利亚',
  '加拿大',
  '新加坡',
  '韩国',
  '德国',
  '法国',
  '新西兰',
  '马来西亚',
  '瑞士',
  '荷兰',
  '意大利',
  '西班牙',
  '瑞典',
  '爱尔兰',
  '泰国',
];

export type ChinaRegionGroup =
  | '华东'
  | '华北'
  | '华南'
  | '西南'
  | '华中'
  | '东北'
  | '西北'
  | '港澳台';

export interface ChinaMapTile {
  province: string;
  short: string;
  region: ChinaRegionGroup;
  col: number; // 1..9
  row: number; // 1..8
}

export const CHINA_REGION_ORDER: ChinaRegionGroup[] = [
  '华东',
  '华北',
  '华南',
  '西南',
  '华中',
  '东北',
  '西北',
  '港澳台',
];

export const CHINA_MAP_TILES: ChinaMapTile[] = [
  { province: '黑龙江省', short: '黑', region: '东北', col: 9, row: 1 },
  { province: '新疆维吾尔自治区', short: '新', region: '西北', col: 1, row: 2 },
  { province: '内蒙古自治区', short: '蒙', region: '华北', col: 3, row: 2 },
  { province: '北京市', short: '京', region: '华北', col: 5, row: 2 },
  { province: '天津市', short: '津', region: '华北', col: 6, row: 2 },
  { province: '吉林省', short: '吉', region: '东北', col: 9, row: 2 },
  { province: '甘肃省', short: '甘', region: '西北', col: 2, row: 3 },
  { province: '宁夏回族自治区', short: '宁', region: '西北', col: 3, row: 3 },
  { province: '山西省', short: '晋', region: '华北', col: 4, row: 3 },
  { province: '河北省', short: '冀', region: '华北', col: 5, row: 3 },
  { province: '辽宁省', short: '辽', region: '东北', col: 8, row: 3 },
  { province: '西藏自治区', short: '藏', region: '西南', col: 1, row: 4 },
  { province: '青海省', short: '青', region: '西北', col: 2, row: 4 },
  { province: '陕西省', short: '陕', region: '西北', col: 3, row: 4 },
  { province: '河南省', short: '豫', region: '华中', col: 4, row: 4 },
  { province: '山东省', short: '鲁', region: '华东', col: 6, row: 4 },
  { province: '四川省', short: '川', region: '西南', col: 2, row: 5 },
  { province: '重庆市', short: '渝', region: '西南', col: 3, row: 5 },
  { province: '湖北省', short: '鄂', region: '华中', col: 4, row: 5 },
  { province: '安徽省', short: '皖', region: '华东', col: 5, row: 5 },
  { province: '江苏省', short: '苏', region: '华东', col: 6, row: 5 },
  { province: '上海市', short: '沪', region: '华东', col: 7, row: 5 },
  { province: '云南省', short: '滇', region: '西南', col: 2, row: 6 },
  { province: '贵州省', short: '黔', region: '西南', col: 3, row: 6 },
  { province: '湖南省', short: '湘', region: '华中', col: 4, row: 6 },
  { province: '江西省', short: '赣', region: '华东', col: 5, row: 6 },
  { province: '浙江省', short: '浙', region: '华东', col: 6, row: 6 },
  { province: '广西壮族自治区', short: '桂', region: '华南', col: 3, row: 7 },
  { province: '广东省', short: '粤', region: '华南', col: 4, row: 7 },
  { province: '福建省', short: '闽', region: '华东', col: 5, row: 7 },
  { province: '台湾省', short: '台', region: '港澳台', col: 7, row: 7 },
  { province: '海南省', short: '琼', region: '华南', col: 3, row: 8 },
  { province: '澳门特别行政区', short: '澳', region: '港澳台', col: 4, row: 8 },
  { province: '香港特别行政区', short: '港', region: '港澳台', col: 5, row: 8 },
];

export const HOT_DOMESTIC_LOCATIONS: Array<{
  label: string;
  province: string;
  city: string;
}> = [
  { label: '上海', province: '上海市', city: '' },
  { label: '北京', province: '北京市', city: '' },
  { label: '广州', province: '广东省', city: '广州市' },
  { label: '深圳', province: '广东省', city: '深圳市' },
  { label: '杭州', province: '浙江省', city: '杭州市' },
  { label: '成都', province: '四川省', city: '成都市' },
  { label: '南京', province: '江苏省', city: '南京市' },
  { label: '武汉', province: '湖北省', city: '武汉市' },
  { label: '重庆', province: '重庆市', city: '' },
  { label: '苏州', province: '江苏省', city: '苏州市' },
  { label: '西安', province: '陕西省', city: '西安市' },
  { label: '长沙', province: '湖南省', city: '长沙市' },
];

export type BirthDatePrecision = 'none' | 'year' | 'month' | 'day';

export interface BirthDerivedInfo {
  valid: boolean;
  precision: BirthDatePrecision;
  year: number | null;
  month: number | null;
  day: number | null;
  age: number;
  yearShort: string;
  zodiac: string;
  zodiacSymbol: string;
}

const EMPTY_BIRTH_INFO: BirthDerivedInfo = {
  valid: false,
  precision: 'none',
  year: null,
  month: null,
  day: null,
  age: 0,
  yearShort: '',
  zodiac: '',
  zodiacSymbol: '',
};

export function deriveBirthInfo(birthDate: string): BirthDerivedInfo {
  const trimmed = (birthDate || '').trim();
  if (!trimmed) {
    return EMPTY_BIRTH_INFO;
  }

  const match = /^(\d{4})(?:-(\d{2})(?:-(\d{2}))?)?$/.exec(trimmed);
  if (!match) {
    return EMPTY_BIRTH_INFO;
  }

  const now = new Date();
  const currentYear = now.getFullYear();
  const year = Number(match[1]);
  const month = match[2] ? Number(match[2]) : null;
  const day = match[3] ? Number(match[3]) : null;

  if (year < 1940 || year > currentYear) {
    return EMPTY_BIRTH_INFO;
  }
  if (month !== null && (month < 1 || month > 12)) {
    return EMPTY_BIRTH_INFO;
  }
  if (day !== null) {
    if (month === null) return EMPTY_BIRTH_INFO;
    const maxDay = new Date(year, month, 0).getDate();
    if (day < 1 || day > maxDay) {
      return EMPTY_BIRTH_INFO;
    }
  }

  let age = currentYear - year;
  if (month !== null) {
    const mDiff = now.getMonth() + 1 - month;
    if (mDiff < 0 || (mDiff === 0 && day !== null && now.getDate() < day)) {
      age -= 1;
    }
  }
  if (age < 0) age = 0;

  const yearShort = String(year).slice(-2);

  if (month !== null && day !== null) {
    const { name: zodiac, symbol: zodiacSymbol } = getZodiac(month, day);
    return {
      valid: true,
      precision: 'day',
      year,
      month,
      day,
      age,
      yearShort,
      zodiac,
      zodiacSymbol,
    };
  }

  return {
    valid: true,
    precision: month !== null ? 'month' : 'year',
    year,
    month,
    day: null,
    age,
    yearShort,
    zodiac: '',
    zodiacSymbol: '',
  };
}

function getZodiac(month: number, day: number): { name: string; symbol: string } {
  const md = month * 100 + day;
  if (md >= 321 && md <= 419) return { name: '白羊座', symbol: '♈' };
  if (md >= 420 && md <= 520) return { name: '金牛座', symbol: '♉' };
  if (md >= 521 && md <= 621) return { name: '双子座', symbol: '♊' };
  if (md >= 622 && md <= 722) return { name: '巨蟹座', symbol: '♋' };
  if (md >= 723 && md <= 822) return { name: '狮子座', symbol: '♌' };
  if (md >= 823 && md <= 922) return { name: '处女座', symbol: '♍' };
  if (md >= 923 && md <= 1023) return { name: '天秤座', symbol: '♎' };
  if (md >= 1024 && md <= 1122) return { name: '天蝎座', symbol: '♏' };
  if (md >= 1123 && md <= 1221) return { name: '射手座', symbol: '♐' };
  if (md >= 1222 || md <= 119) return { name: '摩羯座', symbol: '♑' };
  if (md >= 120 && md <= 218) return { name: '水瓶座', symbol: '♒' };
  return { name: '双鱼座', symbol: '♓' };
}

export function formatIpEntry(ip: {
  regionType: 'domestic' | 'overseas';
  province: string;
  city: string;
  country: string;
}): string {
  if (ip.regionType === 'domestic') {
    if (!ip.province) return '';
    const cleanProv = ip.province.replace(/(省|市|壮族自治区|回族自治区|维吾尔自治区|自治区|特别行政区)$/, '');
    const cleanCity = ip.city ? ip.city.replace(/(市|地区|自治州|州)$/, '') : '';
    if (!cleanCity || cleanCity === cleanProv) return cleanProv;
    return `${cleanProv} · ${cleanCity}`;
  } else {
    if (!ip.country.trim()) return '';
    const country = ip.country.trim();
    const city = ip.city.trim();
    return city ? `${country} · ${city}` : country;
  }
}
