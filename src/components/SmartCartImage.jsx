import { useState } from 'react';

/**
 * Renders a square cart thumbnail that fills its frame edge-to-edge
 * with zero white gaps and zero cropping for any image aspect ratio.
 */
export default function SmartCartImage({ src, alt, className = '', onError }) {
  const [useAmbientContain, setUseAmbientContain] = useState(false);

  const handleLoad = (e) => {
    const { naturalWidth, naturalHeight } = e.currentTarget;
    if (!naturalWidth || !naturalHeight) return;
    const ratio = naturalWidth / naturalHeight;
    setUseAmbientContain(ratio < 0.48 || ratio > 1.75);
  };

  return (
    <>
      {useAmbientContain && (
        <img
          src={src || '/logo.png'}
          alt=""
          aria-hidden="true"
          className="smart-cart-ambient"
          loading="lazy"
        />
      )}
      <img
        src={src || '/logo.png'}
        alt={alt}
        className={`${className} ${useAmbientContain ? 'is-contain-mode' : 'is-cover-mode'}`.trim()}
        loading="lazy"
        onLoad={handleLoad}
        onError={onError}
      />
    </>
  );
}
