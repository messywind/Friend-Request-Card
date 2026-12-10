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

  // 常驻 IP 属地、出生日期、雷点介绍均为选填；仅在填写了非空无效值或超字数时提示
  if (state.birthDate.trim()) {
    const birth = deriveBirthInfo(state.birthDate);
    if (!birth.valid) {
      errors.push({
        field: 'birthDate',
        sectionId: 'sec-birth',
        message: '出生日期格式无效，请重新选择或清空',
      });
    }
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

  if (state.thunderPoints.length > MAX_THUNDER_LEN) {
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
