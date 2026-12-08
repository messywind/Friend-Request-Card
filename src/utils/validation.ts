import { FriendCardState, ValidationError } from '../types/card';
import { deriveBirthInfo } from '../data/locations';

export const MAX_THUNDER_LEN = 120;
export const MAX_SUPPLEMENT_LEN = 150;

export function validateCardState(state: FriendCardState): ValidationError[] {
  const errors: ValidationError[] = [];

  if (!state.avatar.trim()) {
    errors.push({
      field: 'avatar',
      sectionId: 'sec-profile',
      message: '请上传头像图片（必填）',
    });
  }

  if (!state.nickname.trim()) {
    errors.push({
      field: 'nickname',
      sectionId: 'sec-profile',
      message: '请填写你的圈名 / 昵称（必填）',
    });
  }

  if (state.gender !== '男' && state.gender !== '女') {
    errors.push({
      field: 'gender',
      sectionId: 'sec-profile',
      message: '请选择性别（男 / 女，必填）',
    });
  }

  if (state.ips.length === 0) {
    errors.push({
      field: 'ips',
      sectionId: 'sec-ip',
      message: '请至少填写 1 个常驻 IP（必填）',
    });
  } else {
    state.ips.forEach((ip, idx) => {
      if (ip.regionType === 'domestic' && !ip.province.trim()) {
        errors.push({
          field: 'ips',
          sectionId: 'sec-ip',
          message: `常驻 IP #${idx + 1}（国内）请选择省份（省必填，市选填）`,
        });
      }
      if (ip.regionType === 'overseas' && !ip.country.trim()) {
        errors.push({
          field: 'ips',
          sectionId: 'sec-ip',
          message: `常驻 IP #${idx + 1}（国外）请填写国家名称（必填）`,
        });
      }
    });
  }

  const birth = deriveBirthInfo(state.birthDate);
  if (!birth.valid) {
    errors.push({
      field: 'birthDate',
      sectionId: 'sec-birth',
      message: '请填写有效的出生日期以自动推算年龄与星座（必填）',
    });
  }

  const activeModuleCount = state.moduleOrder.filter((key) => {
    const mod = state.modules[key];
    return mod.enabled && mod.items.some((item) => item.enabled);
  }).length;

  if (activeModuleCount < 2) {
    errors.push({
      field: 'modules',
      sectionId: 'sec-modules',
      message: `「我看 / 我听 / 我推 / 我玩」当前仅启用 ${activeModuleCount} 个有效模块，请至少保留 2 个非空模块`,
    });
  }

  const thunderLen = state.thunderPoints.trim().length;
  if (thunderLen === 0) {
    errors.push({
      field: 'thunderPoints',
      sectionId: 'sec-bottom',
      message: '请填写雷点介绍（必填）',
    });
  } else if (state.thunderPoints.length > MAX_THUNDER_LEN) {
    errors.push({
      field: 'thunderPoints',
      sectionId: 'sec-bottom',
      message: `雷点介绍超出字数限制（最多 ${MAX_THUNDER_LEN} 字）`,
    });
  }

  if (state.supplement.length > MAX_SUPPLEMENT_LEN) {
    errors.push({
      field: 'supplement',
      sectionId: 'sec-bottom',
      message: `补充说明超出字数限制（最多 ${MAX_SUPPLEMENT_LEN} 字）`,
    });
  }

  const hasContactText =
    (state.contact.qq || '').trim().length > 0 ||
    (state.contact.wechat || '').trim().length > 0;
  const hasQr = (state.contact.qrCode || '').trim().length > 0;

  if (!hasContactText && !hasQr) {
    errors.push({
      field: 'contact',
      sectionId: 'sec-bottom',
      message: '请填写 QQ 号 / 微信号，或上传二维码图片（至少填一项，必填）',
    });
  }

  return errors;
}
