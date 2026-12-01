import React, { useState } from 'react';
import { markImageDecoded } from '../lib/imagePreloader';

interface SmoothImageProps {
  src: string;
  alt: string;
  className?: string;
  wrapperClassName?: string;
  fallback?: React.ReactNode;
  priority?: boolean;
}

/**
 * Renders preloaded progressive JPEG illustrations directly with synchronous decoding
 * and without pulsing color overlays or opacity fade delays.
 */
export const SmoothImage: React.FC<SmoothImageProps> = ({
  src,
  alt,
  className = 'w-full h-full object-contain',
  wrapperClassName = 'relative w-full h-full flex items-center justify-center',
  fallback,
  priority = false,
}) => {
  const [errorSrc, setErrorSrc] = useState<string | null>(null);

  if (errorSrc === src && fallback) {
    return <>{fallback}</>;
  }

  return (
    <div className={wrapperClassName}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        loading="eager"
        decoding={priority ? 'sync' : 'async'}
        fetchPriority={priority ? 'high' : 'auto'}
        onLoad={() => markImageDecoded(src)}
        onError={() => setErrorSrc(src)}
        className={className}
      />
    </div>
  );
};
