"use client";

import { useState, type ImgHTMLAttributes } from "react";

export const IMAGE_FALLBACK = "/images/projects/placeholder.svg";

/** <img> that swaps to a placeholder if the source is empty or fails to load. */
export default function SafeImage({ src, alt, ...rest }: ImgHTMLAttributes<HTMLImageElement> & { src?: string; alt: string }) {
  const [current, setCurrent] = useState(src || IMAGE_FALLBACK);
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      {...rest}
      src={current}
      alt={alt}
      onError={() => {
        if (current !== IMAGE_FALLBACK) setCurrent(IMAGE_FALLBACK);
      }}
    />
  );
}
