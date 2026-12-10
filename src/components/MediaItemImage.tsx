import { useState } from 'react';
import type { MediaCardItem } from '../types/card';

interface MediaItemImageProps {
  item: MediaCardItem;
  frameRatio: number;
  alignTop: boolean;
  containPadding: string;
  forExport?: boolean;
}

export const MIN_MEDIA_ZOOM = 10;
export const MAX_MEDIA_ZOOM = 400;
export const DEFAULT_MEDIA_ZOOM = 100;

export function MediaItemImage({
  item,
  frameRatio,
  alignTop,
  containPadding,
  forExport = false,
}: MediaItemImageProps) {
  const [imageRatio, setImageRatio] = useState(0);
  const zoom = item.zoom ?? DEFAULT_MEDIA_ZOOM;
  const { x = 0, y = 0 } = item.imageOffset ?? {};
  const hasTransform = zoom !== DEFAULT_MEDIA_ZOOM || x !== 0 || y !== 0;
  const contain = item.fit === 'contain';
  const topAligned = !contain && alignTop;
  const adjustCover = !contain && hasTransform && imageRatio > 0;
  // Scale from the full image so zooming out also reveals previously cropped areas.
  const coverScale = adjustCover
    ? Math.max(imageRatio / frameRatio, frameRatio / imageRatio)
    : 1;

  return (
    <img
      src={item.image}
      alt={item.title}
      draggable={false}
      crossOrigin={forExport && !item.image.startsWith('data:') ? 'anonymous' : undefined}
      onLoad={({ currentTarget }) =>
        setImageRatio(currentTarget.naturalWidth / currentTarget.naturalHeight)
      }
      className={`w-full h-full ${contain || adjustCover ? 'object-contain' : 'object-cover'} ${contain ? containPadding : ''} ${topAligned ? 'object-top origin-top' : ''}`}
      style={hasTransform ? { transform: `translate(${x}%, ${y}%) scale(${(zoom / 100) * coverScale})` } : undefined}
    />
  );
}
