export function withPreview<T extends { image: string }>(asset: T) {
  const previewImage = asset.image.replace('/img/bgm/', 'https://lain.bgm.tv/').replace('/r/400/', '/r/200/')
    .replace('/img/itunes/', 'https://is1-ssl.mzstatic.com/').replace(/\d+x\d+bb\./, '200x200bb.')
    .replace('/img/steam/', 'https://shared.fastly.steamstatic.com/').replace('/header.jpg', '/capsule_231x87.jpg');
  return { ...asset, previewImage };
}

export function libraryResults<T extends { image: string }>(
  curated: T[], remote: T[], query: string, labels: (item: T) => string[],
) {
  const keyword = query.trim().toLowerCase();
  const local = curated.filter(item => labels(item).some(label => label.toLowerCase().includes(keyword)));
  const seen = new Set(local.map(item => item.image));
  return [...local, ...remote.filter(item => {
    if (seen.has(item.image)) return false;
    seen.add(item.image);
    return true;
  })];
}

export function thumbnailProps(asset: { image: string; previewImage: string }) {
  return {
    src: asset.previewImage, referrerPolicy: 'no-referrer' as const,
    onError: (event: React.SyntheticEvent<HTMLImageElement>) => {
      const img = event.currentTarget;
      if (img.getAttribute('src') !== asset.image) img.src = asset.image;
    },
  };
}
