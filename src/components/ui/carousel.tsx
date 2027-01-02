"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { buttonVariants } from "./button-variants";
import { Media, type MediaSource } from "./media";

export type Slide = MediaSource & { tags?: readonly string[] };

// scrollend 이벤트가 없는 브라우저도 있어 멈춘 지 이만큼 지나면 도착한 것으로 본다
const SETTLE_MS = 150;

interface CarouselProps {
  slides: readonly Slide[];
  /** 모든 장이 같이 쓰는 비율 */
  aspectClassName: string;
}

export function Carousel({ slides, aspectClassName }: CarouselProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const settleTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  // 단추나 방향키로 가려는 장. 손으로 밀면 지운다.
  const targetRef = useRef<number>(null);
  const [index, setIndex] = useState(0);
  const last = slides.length - 1;

  const scrollTo = (to: number) => {
    const scroller = scrollerRef.current;
    scroller?.scrollTo({ left: to * scroller.clientWidth });
  };

  const settle = () => {
    clearTimeout(settleTimer.current);
    settleTimer.current = setTimeout(() => {
      const scroller = scrollerRef.current;
      if (!scroller) return;
      const arrived = Math.round(scroller.scrollLeft / scroller.clientWidth);
      const target = targetRef.current;
      targetRef.current = null;
      // Safari 는 앞의 이동이 끝나는 순간에 온 scrollTo 를 무시할 때가 있다
      if (target !== null && target !== arrived) scrollTo(target);
      else setIndex(arrived);
    }, SETTLE_MS);
  };

  const go = (to: number) => {
    if (to < 0 || to > last) return;
    targetRef.current = to;
    setIndex(to);
    scrollTo(to);
    settle();
  };

  const goRef = useRef(go);
  goRef.current = go;
  const indexRef = useRef(index);
  indexRef.current = index;
  useEffect(() => {
    // 캐러셀은 창이 열려 있을 때만 있다. Safari 는 단추를 눌러도 초점을 주지 않아 문서에서 듣는다.
    const onKeyDown = (event: KeyboardEvent) => {
      const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
      // 영상 탐색 막대의 방향키는 건드리지 않는다
      if (!step || event.target instanceof HTMLInputElement) return;
      // Alt+← 같은 브라우저 단축키
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      event.preventDefault();
      goRef.current(indexRef.current + step);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      clearTimeout(settleTimer.current);
    };
  }, []);

  const forgetTarget = () => {
    targetRef.current = null;
  };

  return (
    <section
      aria-roledescription="carousel"
      aria-label={slides[0].alt}
      data-slot="carousel"
      className="relative min-w-0 px-10"
    >
      <div
        ref={scrollerRef}
        data-slot="carousel-content"
        onScroll={settle}
        onTouchStart={forgetTarget}
        onWheel={forgetTarget}
        className="scrollbar-hide flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain scroll-smooth motion-reduce:scroll-auto"
      >
        {slides.map((slide, i) => (
          <div
            key={slide.src}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} / ${slides.length}`}
            data-slot="carousel-item"
            className="w-full shrink-0 snap-center"
          >
            <div
              className={`overflow-hidden rounded-lg bg-muted/30 outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10 ${aspectClassName}`}
            >
              {Math.abs(i - index) <= 1 && (
                <Media
                  src={slide.src}
                  alt={slide.alt}
                  width={slide.width}
                  height={slide.height}
                  active={i === index}
                  className="size-full object-contain"
                />
              )}
            </div>
            {slide.tags && (
              <ul className="mt-2.5 flex flex-wrap gap-1.5">
                {slide.tags.map((tag) => (
                  <li
                    key={tag}
                    className="rounded-md border border-border/80 bg-background/60 px-2 py-0.5 text-xs font-medium"
                  >
                    #{tag}
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </div>
      <CarouselButton
        label="Previous slide"
        side="left-0"
        disabled={index === 0}
        onClick={() => go(index - 1)}
      >
        <ArrowLeft />
      </CarouselButton>
      <CarouselButton
        label="Next slide"
        side="right-0"
        disabled={index === last}
        onClick={() => go(index + 1)}
      >
        <ArrowRight />
      </CarouselButton>
    </section>
  );
}

interface CarouselButtonProps {
  label: string;
  side: string;
  disabled: boolean;
  onClick: () => void;
  children: React.ReactNode;
}

// disabled 를 쓰면 마지막 장에서 초점이 사라져 키보드가 끊긴다
function CarouselButton({
  label,
  side,
  disabled,
  onClick,
  children,
}: CarouselButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-disabled={disabled}
      onClick={onClick}
      className={`${buttonVariants({ variant: "outline", size: "icon-sm" })} absolute top-1/2 -translate-y-1/2 rounded-full ${side}`}
    >
      {children}
    </button>
  );
}
