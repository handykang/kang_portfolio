"use client";

import { Maximize, Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";

interface VideoPlayerProps {
  src: string;
  label: string;
  width: number;
  height: number;
  /** 화면에 보이는 동안만 재생한다 */
  active: boolean;
  className?: string;
  onError: () => void;
}

/** 소리 없는 화면 녹화용 플레이어 */
export function VideoPlayer({
  src,
  label,
  width,
  height,
  active,
  className,
  onError,
}: VideoPlayerProps) {
  const url = useVideoFile(src, active, onError);
  const videoRef = useRef<HTMLVideoElement>(null);
  const seekRef = useRef<HTMLInputElement>(null);
  const [playing, setPlaying] = useState(false);
  // 파일이 오면 브라우저가 재생 상태를 지우므로 마지막으로 시킨 것을 따로 남긴다
  const wantsPlay = useRef(false);

  // 재생이 막힌 환경에서는 첫 장면과 재생 버튼이 그대로 남는다
  const play = () => {
    wantsPlay.current = true;
    videoRef.current?.play().catch(() => undefined);
  };
  const pause = () => {
    wantsPlay.current = false;
    videoRef.current?.pause();
  };
  // 길이는 파일이 와야 알 수 있다. 그 전에 옮긴 자리는 막대에 남아 있다.
  const seek = () => {
    const video = videoRef.current;
    if (video?.duration && seekRef.current)
      video.currentTime =
        (Number(seekRef.current.value) / 100) * video.duration;
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: 보이고 가려질 때만 바꾼다
  useEffect(() => {
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (active && !still) play();
    else pause();
  }, [active]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: 파일이 왔을 때만 이어서 재생한다
  useEffect(() => {
    if (url && wantsPlay.current) play();
  }, [url]);

  return (
    <div
      className={`group/video relative size-full ${url ? "" : "animate-pulse bg-muted"}`}
      data-playing={playing}
    >
      <video
        ref={videoRef}
        src={url}
        width={width}
        height={height}
        aria-label={label}
        className={className}
        onClick={playing ? pause : play}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onLoadedMetadata={seek}
        // 초당 몇 번씩 바뀌는 값이라 다시 그리지 않고 막대만 옮긴다
        onTimeUpdate={({ currentTarget: { currentTime, duration } }) => {
          if (seekRef.current && duration)
            seekRef.current.value = String((currentTime / duration) * 100);
        }}
        onError={onError}
        muted
        loop
        playsInline
      />
      <div className="absolute inset-x-2 bottom-2 flex items-center gap-1 rounded-full bg-black/60 px-1.5 text-white transition-opacity group-data-[playing=true]/video:opacity-0 group-hover/video:opacity-100! group-has-focus-visible/video:opacity-100! pointer-coarse:opacity-100!">
        <button
          type="button"
          aria-label={playing ? "Pause" : "Play"}
          onClick={playing ? pause : play}
          className={CONTROL}
        >
          {playing ? <Pause /> : <Play />}
        </button>
        <input
          ref={seekRef}
          type="range"
          aria-label="Seek"
          min={0}
          max={100}
          step="any"
          defaultValue={0}
          onChange={seek}
          className="video-seek min-w-0 flex-1"
        />
        <button
          type="button"
          aria-label="Full screen"
          onClick={() => enterFullscreen(videoRef.current)}
          className={CONTROL}
        >
          <Maximize />
        </button>
      </div>
    </div>
  );
}

/**
 * 운영 서버(Workers static assets)는 부분 요청을 지원하지 않는데 Safari 는 그런 서버의 영상을
 * 재생하지 않는다. 그래서 처음 보일 때 파일을 통째로 받아 메모리에서 재생한다.
 */
function useVideoFile(src: string, needed: boolean, onError: () => void) {
  const [url, setUrl] = useState<string>();
  const [wanted, setWanted] = useState(needed);
  if (needed && !wanted) setWanted(true);

  // biome-ignore lint/correctness/useExhaustiveDependencies: onError 가 바뀌었다고 다시 받지 않는다
  useEffect(() => {
    if (!wanted) return;
    const request = new AbortController();
    let objectUrl: string | undefined;
    fetch(src, { signal: request.signal })
      .then((response) =>
        response.ok ? response.blob() : Promise.reject(response.status),
      )
      .then((file) => {
        if (request.signal.aborted) return;
        objectUrl = URL.createObjectURL(file);
        setUrl(objectUrl);
      })
      .catch(() => {
        if (!request.signal.aborted) onError();
      });
    return () => {
      request.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [src, wanted]);

  return url;
}

const CONTROL =
  "flex size-9 cursor-pointer items-center justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-white [&_svg]:size-4";

type IosVideo = HTMLVideoElement & { webkitEnterFullscreen?: () => void };

// iPhone 은 표준 전체 화면 대신 영상 전용 메서드만 있다
function enterFullscreen(video: IosVideo | null) {
  if (video?.requestFullscreen)
    video.requestFullscreen().catch(() => undefined);
  else video?.webkitEnterFullscreen?.();
}
