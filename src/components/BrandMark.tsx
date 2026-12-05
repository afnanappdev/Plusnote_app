import { Plus, PlusSquare } from 'lucide-react';
import type { ThemeMode } from '../types';

interface BrandMarkProps {
  theme: ThemeMode;
  onClick?: () => void;
}

export function BrandMark({ theme, onClick }: BrandMarkProps) {
  const content = (
    <>
      {theme === 'bright' ? (
        <span className="w-7 h-7 rounded-[8px] bg-accent text-on-accent inline-flex items-center justify-center shrink-0">
          <Plus className="w-[18px] h-[18px] stroke-[2.5]" aria-hidden="true" />
        </span>
      ) : (
        <PlusSquare
          className="w-[22px] h-[22px] text-accent shrink-0"
          aria-hidden="true"
        />
      )}
      <span className="font-display text-[22px] leading-[28px] tracking-[-0.2px] font-semibold text-on-background whitespace-nowrap">
        Plusnote
      </span>
    </>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className="flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-[8px]"
      >
        {content}
      </button>
    );
  }

  return <div className="flex items-center gap-2">{content}</div>;
}
