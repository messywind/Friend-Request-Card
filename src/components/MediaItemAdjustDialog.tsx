import { useEffect, useId, useRef, useState } from 'react';
import type { KeyboardEvent, PointerEvent } from 'react';
import { X } from 'lucide-react';
import type { MediaCardItem } from '../types/card';
import {
  DEFAULT_MEDIA_ZOOM,
  MAX_MEDIA_ZOOM,
  MIN_MEDIA_ZOOM,
  MediaItemImage,
} from './MediaItemImage';

interface MediaItemAdjustDialogProps {
  item: MediaCardItem;
  aspect: 'poster' | 'square' | 'avatar' | 'icon';
  onClose: () => void;
  onApply: (adjustment: Pick<MediaCardItem, 'zoom' | 'imageOffset'>) => void;
}

const INITIAL_OFFSET = { x: 0, y: 0 };
const ARROW_OFFSETS = new Map([
  ['ArrowLeft', { x: -1, y: 0 }],
  ['ArrowRight', { x: 1, y: 0 }],
  ['ArrowUp', { x: 0, y: -1 }],
  ['ArrowDown', { x: 0, y: 1 }],
]);

export function MediaItemAdjustDialog({ item, aspect, onClose, onApply }: MediaItemAdjustDialogProps) {
  const titleId = useId();
  const hintId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const drag = useRef<{
    pointerId: number;
    clientX: number;
    clientY: number;
    offset: typeof INITIAL_OFFSET;
  } | null>(null);
  const [zoom, setZoom] = useState(item.zoom ?? DEFAULT_MEDIA_ZOOM);
  const [offset, setOffset] = useState(item.imageOffset ?? INITIAL_OFFSET);
  const isPoster = aspect === 'poster';

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  function startDrag(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0 || drag.current) return;
    const { pointerId, clientX, clientY } = event;
    event.currentTarget.setPointerCapture(pointerId);
    drag.current = { pointerId, clientX, clientY, offset };
  }

  function moveImage(event: PointerEvent<HTMLDivElement>) {
    const start = drag.current;
    if (!start || event.pointerId !== start.pointerId) return;
    const { width, height } = event.currentTarget.getBoundingClientRect();
    setOffset({
      x: start.offset.x + ((event.clientX - start.clientX) / width) * 100,
      y: start.offset.y + ((event.clientY - start.clientY) / height) * 100,
    });
  }

  function nudgeImage(event: KeyboardEvent<HTMLDivElement>) {
    const direction = ARROW_OFFSETS.get(event.key);
    if (!direction) return;
    event.preventDefault();
    const step = event.shiftKey ? 5 : 1;
    setOffset(({ x, y }) => ({ x: x + direction.x * step, y: y + direction.y * step }));
  }

  return (
    <dialog
      ref={dialogRef}
      data-modal-root="true"
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className="m-auto max-h-[calc(100dvh-1.5rem)] w-[calc(100%-1.5rem)] max-w-md overflow-y-auto overscroll-contain rounded-2xl border border-white/15 bg-[#141720] text-zinc-100 shadow-2xl backdrop:bg-black/75"
    >
      <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-2">
        <h2 id={titleId} className="truncate text-sm font-bold">
          调整图片{item.title && ` · ${item.title}`}
        </h2>
        <button
          type="button"
          aria-label="关闭"
          onClick={onClose}
          className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-lg text-zinc-300 hover:bg-white/10"
        >
          <X className="size-5" />
        </button>
      </div>

      <div className="space-y-3 px-4 py-3">
        <p id={hintId} className="text-center text-xs text-zinc-300">
          拖动图片调整位置
        </p>
        <div
          tabIndex={0}
          role="group"
          aria-label="图片位置"
          aria-describedby={hintId}
          onPointerDown={startDrag}
          onPointerMove={moveImage}
          onLostPointerCapture={({ pointerId }) => {
            if (drag.current?.pointerId === pointerId) drag.current = null;
          }}
          onKeyDown={nudgeImage}
          className={`mx-auto w-full max-w-[min(17rem,50dvh)] touch-none cursor-grab select-none overflow-hidden rounded-lg bg-zinc-800 ring-1 ring-white/15 active:cursor-grabbing focus-visible:outline-2 focus-visible:outline-sky-400 ${
            isPoster ? 'aspect-[3/4]' : 'aspect-square'
          }`}
        >
          <MediaItemImage
            item={{ ...item, zoom, imageOffset: offset }}
            frameRatio={isPoster ? 3 / 4 : 1}
            alignTop={aspect === 'avatar'}
            containPadding="p-[6%]"
          />
        </div>
        <label className="flex items-center gap-3 text-xs">
          <span>缩放</span>
          <input
            type="range"
            aria-label="图片缩放"
            aria-valuetext={`${zoom}%`}
            min={MIN_MEDIA_ZOOM}
            max={MAX_MEDIA_ZOOM}
            step={1}
            value={zoom}
            onChange={(event) => setZoom(event.currentTarget.valueAsNumber)}
            className="h-11 min-w-0 flex-1 cursor-pointer accent-sky-400"
          />
          <span className="w-10 text-right tabular-nums">{zoom}%</span>
        </label>
      </div>

      <div className="flex flex-wrap justify-between gap-2 border-t border-white/10 px-4 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
        <button
          type="button"
          onClick={() => {
            setZoom(DEFAULT_MEDIA_ZOOM);
            setOffset(INITIAL_OFFSET);
          }}
          disabled={zoom === DEFAULT_MEDIA_ZOOM && offset.x === 0 && offset.y === 0}
          className="min-h-11 cursor-pointer rounded-lg px-3 text-sm text-zinc-300 hover:bg-white/10 disabled:opacity-40"
        >
          重置
        </button>
        <div className="flex gap-2">
          <button type="button" onClick={onClose} className="min-h-11 cursor-pointer rounded-lg px-3 text-sm hover:bg-white/10">
            取消
          </button>
          <button
            type="button"
            onClick={() => onApply({
              zoom: zoom === DEFAULT_MEDIA_ZOOM ? undefined : zoom,
              imageOffset: offset.x === 0 && offset.y === 0 ? undefined : offset,
            })}
            className="min-h-11 cursor-pointer rounded-lg bg-sky-400 px-4 text-sm font-bold text-slate-950 hover:bg-sky-300"
          >
            应用
          </button>
        </div>
      </div>
    </dialog>
  );
}
