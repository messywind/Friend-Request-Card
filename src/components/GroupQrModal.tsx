import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, Copy, X } from 'lucide-react';
import { QqLogoIcon } from './SocialIcons';

interface GroupQrModalProps {
  open: boolean;
  onClose: () => void;
}

const QQ_GROUP_NUMBER = '1139633910';

export const GroupQrModal: React.FC<GroupQrModalProps> = ({ open, onClose }) => {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleCopyGroupNumber = async () => {
    try {
      await navigator.clipboard.writeText(QQ_GROUP_NUMBER);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  return createPortal(
    <div
      data-modal-root="true"
      data-no-swipe="true"
      className="fixed inset-0 z-[100] w-screen h-[100dvh] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="relative max-w-sm w-full max-h-[88dvh] flex flex-col rounded-3xl bg-[#151822] border border-white/15 shadow-[0_24px_70px_rgba(0,0,0,0.75)] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="shrink-0 px-5 pt-4 pb-3 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-black text-white">
            <span className="w-6 h-6 rounded-full bg-sky-500/18 border border-sky-400/35 flex items-center justify-center">
              <QqLogoIcon className="w-3.5 h-3.5 text-sky-400" />
            </span>
            <span>加入官方交流群</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭弹窗"
            className="w-8 h-8 rounded-lg bg-white/8 hover:bg-white/15 text-zinc-300 hover:text-white flex items-center justify-center transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 min-h-0 overflow-y-auto p-5 flex flex-col items-center space-y-4">
          <div className="w-full max-w-[280px] rounded-2xl overflow-hidden border border-white/12 bg-[#1c1d21] shadow-lg">
            <img
              src="/qq-group-qr.jpg"
              alt="星結帖·扩列卡 QQ 群二维码"
              className="w-full h-auto block"
            />
          </div>

          <div className="w-full flex items-center justify-between gap-2 rounded-xl bg-black/35 border border-white/10 px-3.5 py-2.5">
            <div className="text-xs">
              <span className="text-zinc-400">QQ 群号：</span>
              <span className="font-mono-tech font-bold text-white select-all">
                {QQ_GROUP_NUMBER}
              </span>
            </div>
            <button
              type="button"
              onClick={handleCopyGroupNumber}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 transition cursor-pointer ${
                copied
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/35'
                  : 'bg-sky-500/20 hover:bg-sky-500/30 text-sky-300 border border-sky-400/35'
              }`}
            >
              {copied ? (
                <>
                  <Check className="w-3 h-3" />
                  <span>已复制</span>
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3" />
                  <span>复制群号</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};
