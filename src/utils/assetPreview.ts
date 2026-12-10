export function withPreview<T extends { image: string }>(asset: T) {
  if (asset.image.startsWith('/curated/')) {
    return { ...asset, previewImage: asset.image };
  }
  // iTunes Apple CDN has fast mainland China PoPs -> direct 200px preview saves CF Function quota.
  // Bangumi (lain.bgm.tv) and Steam (steamstatic.com) frequently time out directly in mainland China,
  // so route their small preview thumbnails through same-origin edge proxy (/img/bgm/r/200/... etc.)
  // to avoid 10-20s TCP timeout hangs before onError fallback.
  let previewImage = asset.image;
  if (asset.image.startsWith('/img/itunes/')) {
    previewImage = asset.image
      .replace('/img/itunes/', 'https://is1-ssl.mzstatic.com/')
      .replace(/\d+x\d+bb\./, '200x200bb.');
  } else if (asset.image.startsWith('/img/bgm/')) {
    previewImage = asset.image.replace('/r/400/', '/r/200/');
  } else if (asset.image.startsWith('/img/steam/')) {
    previewImage = asset.image.replace('/header.jpg', '/capsule_231x87.jpg');
  }
  return { ...asset, previewImage };
}

export function libraryResults<T extends { id?: number; source?: string; image: string }>(
  curated: T[], remote: T[], query: string, labels: (item: T) => string[],
) {
  const keyword = query.trim().toLowerCase();
  const local = keyword
    ? curated.filter(item => labels(item).some(label => label.toLowerCase().includes(keyword)))
    : curated;
  const seenImages = new Set(local.map(item => item.image));
  const seenIds = new Set(
    local
      .filter(item => item.id !== undefined)
      .map(item => `${item.source ?? ''}:${item.id}`),
  );
  return [...local, ...remote.filter(item => {
    const idKey = item.id !== undefined ? `${item.source ?? ''}:${item.id}` : '';
    if (seenImages.has(item.image) || (idKey && seenIds.has(idKey))) return false;
    seenImages.add(item.image);
    if (idKey) seenIds.add(idKey);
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
