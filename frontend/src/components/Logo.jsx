import { Camera } from 'lucide-react';

export default function Logo({ variant = 'dark', size = 'md', showTagline = false }) {
  const isLight = variant === 'light';
  const iconSize = size === 'lg' ? 'w-6 h-6' : 'w-5 h-5';
  const boxSize = size === 'lg' ? 'w-11 h-11' : 'w-9 h-9';
  const textSize = size === 'lg' ? 'text-2xl' : 'text-xl';

  return (
    <div className="inline-flex items-center gap-3 select-none">
      <div
        className={`${boxSize} rounded-xl flex items-center justify-center border transition-colors ${
          isLight
            ? 'bg-white/15 border-white/30 text-white backdrop-blur-sm'
            : 'bg-charcoal-900 border-charcoal-900 text-white'
        }`}
      >
        <Camera className={iconSize} strokeWidth={1.75} />
      </div>
      <div className="flex flex-col leading-none">
        <span
          className={`font-serif font-semibold tracking-wide ${textSize} ${
            isLight ? 'text-white' : 'text-charcoal-900'
          }`}
        >
          LensCraft
        </span>
        {showTagline && (
          <span
            className={`text-[10px] uppercase tracking-[0.22em] mt-1 ${
              isLight ? 'text-white/75' : 'text-charcoal-700/70'
            }`}
          >
            Fine Art Studio
          </span>
        )}
      </div>
    </div>
  );
}
