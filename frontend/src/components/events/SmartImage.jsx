import { useEffect, useRef, useState } from 'react'
import { cx } from '../../lib/cx'

/**
 * Loads an optional campaign image. The fallback is always rendered beneath,
 * so a missing file never produces a broken card or a layout shift.
 */
export function SmartImage({
  src,
  alt = '',
  fallback = null,
  className,
  imgClassName,
  loading = 'lazy',
  ...rest
}) {
  const [loadedSrc, setLoadedSrc] = useState(null)
  const [failedSrc, setFailedSrc] = useState(null)
  const imgRef = useRef(null)

  const status =
    !src || failedSrc === src ? 'error' : loadedSrc === src ? 'loaded' : 'loading'

  useEffect(() => {
    const img = imgRef.current
    if (img?.complete && img.naturalWidth > 0) {
      setLoadedSrc(src)
    }
  }, [src])

  return (
    <div className={cx('smart-image', className)}>
      <div
        className="smart-image__fallback"
        aria-hidden={status === 'error' ? undefined : 'true'}
        role={status === 'error' && alt ? 'img' : undefined}
        aria-label={status === 'error' && alt ? alt : undefined}
      >
        {fallback}
      </div>
      {src && status !== 'error' ? (
        <img
          ref={imgRef}
          className={cx('smart-image__img', status === 'loaded' && 'is-loaded', imgClassName)}
          src={src}
          alt={alt}
          loading={loading}
          decoding="async"
          onLoad={() => setLoadedSrc(src)}
          onError={() => setFailedSrc(src)}
          {...rest}
        />
      ) : null}
    </div>
  )
}
