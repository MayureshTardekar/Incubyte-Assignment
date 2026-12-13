import { cn } from '../../lib/cn';
import {
  fallbackBannerOnError,
  resolveEventBanner,
  type EventBannerInput,
  type ResponsiveAsset,
} from '../../lib/banners';

interface PosterPictureProps {
  event?: EventBannerInput;
  asset?: ResponsiveAsset;
  alt: string;
  className?: string;
  imgClassName?: string;
  eager?: boolean;
  sizes?: string;
  width?: number;
  height?: number;
}

export function PosterPicture({
  event,
  asset: explicitAsset,
  alt,
  className,
  imgClassName,
  eager = false,
  sizes,
  width = 800,
  height = 600,
}: PosterPictureProps) {
  const resolved = event ? resolveEventBanner(event) : null;
  const customSrc = resolved?.customSrc ?? null;
  const asset = explicitAsset ?? resolved?.asset;

  if (customSrc && event) {
    return (
      <img
        src={customSrc}
        alt={alt}
        width={width}
        height={height}
        loading={eager ? 'eager' : 'lazy'}
        decoding={eager ? 'sync' : 'async'}
        style={{ objectPosition: resolved?.objectPosition ?? '50% 50%' }}
        onError={fallbackBannerOnError(event.category, event.eventCode)}
        className={cn(
          'h-full w-full object-cover saturate-[0.92] contrast-[1.02]',
          imgClassName,
        )}
      />
    );
  }

  if (!asset) return null;

  return (
    <picture className={cn('block h-full w-full', className)}>
      <source type="image/webp" srcSet={asset.webpSrcSet} sizes={sizes ?? asset.sizes} />
      <img
        src={asset.src}
        alt={alt}
        width={width}
        height={height}
        loading={eager ? 'eager' : 'lazy'}
        fetchPriority={eager ? 'high' : undefined}
        decoding={eager ? 'sync' : 'async'}
        style={{ objectPosition: asset.objectPosition }}
        onError={(e) => {
          const el = e.currentTarget;
          if (el.dataset.jpgFallback === '1') return;
          el.dataset.jpgFallback = '1';
          el.src = asset.jpg;
        }}
        className={cn(
          'h-full w-full object-cover saturate-[0.92] contrast-[1.02]',
          imgClassName,
        )}
      />
    </picture>
  );
}
