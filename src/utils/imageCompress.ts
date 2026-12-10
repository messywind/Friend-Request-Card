import { registerImage } from './storage';

type Preset = 'avatar' | 'qr' | 'card' | 'photo';
const limits = { avatar: 640, qr: 640, card: 600, photo: 1280 };

export async function compressImageFile(file: File, preset: Preset) {
  if (!file.type.startsWith('image/')) throw new Error('请选择图片文件');
  if (file.size > 25 * 1024 * 1024) throw new Error('单张图片不能超过 25 MB');
  const src = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = src;
    await img.decode();
    const scale = Math.min(1, limits[preset] / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement('canvas');
    const width = canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
    const height = canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('当前浏览器无法处理图片');
    ctx.drawImage(img, 0, 0, width, height);
    const encode = (type: string) => new Promise<Blob | null>(resolve => canvas.toBlob(resolve, type, 0.85));
    const blob = await encode('image/webp') ?? await encode('image/png');
    if (!blob) throw new Error('图片压缩失败');
    return { blob, width, height };
  } finally {
    URL.revokeObjectURL(src);
  }
}

export async function uploadImages(files: File[], preset: Preset) {
  if (files.length > 12) throw new Error('每次最多上传 12 张图片');
  const results = [];
  for (const file of files) results.push(await compressImageFile(file, preset));
  return results.map(({ blob, width, height }) => ({
    image: registerImage(blob), ratio: Math.min(2, Math.max(0.58, width / height)),
  }));
}

export function reportUploadError(error: unknown) {
  alert(error instanceof Error ? error.message : '无法读取图片，请重新选择');
}
