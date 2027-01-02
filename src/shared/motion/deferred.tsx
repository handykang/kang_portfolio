"use client";

import {
  type ComponentType,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

type Load<P> = () => Promise<ComponentType<P>>;

const RETRY_MS = [1000, 4000];
const CONTROLS = "button, a[href]";

/** motion 코드와 컴포넌트를 함께 받는다. 연결이 잠깐 끊겼으면 다시 받아 본다. */
async function loadWithMotion<P extends object>(
  load: Load<P>,
): Promise<ComponentType<P>> {
  for (let attempt = 0; ; attempt++) {
    try {
      const [{ MotionProvider }, Component] = await Promise.all([
        import("./provider"),
        load(),
      ]);
      return (props) => (
        <MotionProvider>
          <Component {...props} />
        </MotionProvider>
      );
    } catch (error) {
      if (attempt === RETRY_MS.length) throw error;
      await new Promise((done) => setTimeout(done, RETRY_MS[attempt]));
    }
  }
}

/** 안에서 연 창이나 메뉴가 닫힐 때까지 기다린다. */
async function untilClosed(host: Element) {
  const open = CSS.supports("selector(:popover-open)")
    ? "dialog[open], :popover-open"
    : "dialog[open]";
  while (host.querySelector(open))
    await new Promise((done) => {
      for (const type of ["close", "toggle"])
        host.addEventListener(type, done, { capture: true, once: true });
    });
}

/**
 * 코드를 받기 전, 못 받았을 때, shouldStart 가 아니라고 할 때는 null 이다.
 * 부르는 쪽은 그동안 움직임 없는 내용을 보여 준다.
 */
export function useDeferred<P extends object>(
  load: Load<P>,
  {
    shouldLoad = () => true,
    beforeStart,
  }: {
    shouldLoad?: () => boolean;
    beforeStart?: () => boolean | Promise<boolean>;
  } = {},
) {
  const [Component, setComponent] = useState<ComponentType<P> | null>(null);

  // biome-ignore lint/correctness/useExhaustiveDependencies: 처음 붙을 때 한 번만 받는다
  useEffect(() => {
    let live = true;
    const start = async () => {
      if (!shouldLoad()) return;
      const Loaded = await loadWithMotion(load);
      if (live && (await beforeStart?.()) !== false && live)
        setComponent(() => Loaded);
    };
    // 못 받으면 움직임 없는 내용이 그대로 남는다
    start().catch(() => undefined);
    return () => {
      live = false;
    };
  }, []);

  return Component;
}

/**
 * 서버와 첫 화면은 Plain 으로 그리고, 페이지가 붙은 뒤 motion 을 쓰는 원본으로 바꾼다.
 * 초점은 원본의 같은 자리로 넘긴다. 코드를 끝내 못 받을 수도 있으니 Plain 의 단추도
 * 혼자 동작해야 한다.
 */
export function deferred<P extends object>(
  load: Load<P>,
  Plain: ComponentType<P>,
  {
    shouldLoad,
    shouldStart = () => true,
  }: {
    shouldLoad?: () => boolean;
    shouldStart?: (shown: Element | null | undefined) => boolean;
  } = {},
) {
  return function Deferred(props: P) {
    const host = useRef<HTMLDivElement>(null);
    const focused = useRef(-1);
    const indexOf = (target: EventTarget | null) =>
      [...(host.current?.querySelectorAll(CONTROLS) ?? [])].findIndex(
        (control) => control.contains(target as Node),
      );

    const Component = useDeferred(load, {
      shouldLoad,
      beforeStart: async () => {
        if (!host.current) return false;
        await untilClosed(host.current);
        if (!shouldStart(host.current?.firstElementChild)) return false;
        focused.current = indexOf(document.activeElement);
        return true;
      },
    });

    useLayoutEffect(() => {
      if (!Component) return;
      const controls =
        host.current?.querySelectorAll<HTMLElement>(CONTROLS) ?? [];
      controls[focused.current]?.focus({ preventScroll: true });
    }, [Component]);

    return (
      <div ref={host} className="contents">
        {Component ? <Component {...props} /> : <Plain {...props} />}
      </div>
    );
  };
}
