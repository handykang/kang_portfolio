"use client";

import { useState } from "react";
import { VideoPlayer } from "./video-player";

export type MediaSource = {
  src: string;
  alt: string;
  width: number;
  height: number;
};

interface MediaProps extends MediaSource {
  /** 화면에 보이는 동안만 영상을 재생한다 */
  active?: boolean;
  className?: string;
}

export function Media({
  alt,
  active = true,
  className,
  ...source
}: MediaProps) {
  const [failed, setFailed] = useState(false);
  const fail = () => setFailed(true);

  if (failed)
    return (
      <p
        className={`flex items-center justify-center p-6 text-center text-sm text-muted-foreground ${className}`}
      >
        {alt}
      </p>
    );

  return source.src.endsWith(".mp4") ? (
    <VideoPlayer
      {...source}
      label={alt}
      active={active}
      className={className}
      onError={fail}
    />
  ) : (
    // biome-ignore lint/performance/noImgElement: 이미 줄여 둔 이미지라 next/image 의 클라이언트 코드가 필요 없다
    <img
      {...source}
      alt={alt}
      className={className}
      onError={fail}
      decoding="async"
    />
  );
}
