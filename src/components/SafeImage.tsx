import { useState } from 'react';
import { FiFeather } from 'react-icons/fi';

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export default function SafeImage({ src, alt, className = '', fallbackLabel }: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#EAF3EC] via-[#F4F9F5] to-[#DCECE0] text-[#15613B] select-none ${className}`}
      >
        <FiFeather className="h-8 w-8 opacity-65 mb-2" aria-hidden="true" />
        {fallbackLabel && (
          <span className="font-display text-sm text-[#2C4C3B] px-4 text-center line-clamp-1">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
