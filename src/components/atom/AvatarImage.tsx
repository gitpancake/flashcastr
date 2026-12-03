"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";

export const AVATAR_PLACEHOLDER = "/icon.png";

type AvatarImageProps = Omit<ImageProps, "src"> & { src?: string | null };

export const AvatarImage = ({ src, alt, ...props }: AvatarImageProps) => {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const hasFailed = !!src && failedSrc === src;
  const resolvedSrc = !src || hasFailed ? AVATAR_PLACEHOLDER : src;

  return <Image {...props} src={resolvedSrc} alt={alt} onError={() => src && setFailedSrc(src)} />;
};
