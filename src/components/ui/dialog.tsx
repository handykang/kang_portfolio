"use client";

import { X } from "lucide-react";
import { type ReactNode, useId, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { buttonVariants } from "./button-variants";

interface DialogProps {
  trigger: ReactNode;
  triggerClassName: string;
  triggerTitle?: string;
  title: string;
  /** 제목 옆에 붙는 것 */
  titleExtra?: ReactNode;
  description?: string;
  /** 아래쪽 닫기 버튼 */
  closeFooter?: boolean;
  className?: string;
  /** 열려 있을 때만 그린다. 그래서 이미지와 영상도 열 때 받는다. */
  children: ReactNode;
}

export function Dialog({
  trigger,
  triggerClassName,
  triggerTitle,
  title,
  titleExtra,
  description,
  closeFooter,
  className = "sm:max-w-lg",
  children,
}: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  const [open, setOpen] = useState(false);

  const show = (trigger: HTMLButtonElement) => {
    // Safari 는 눌린 단추에 초점을 주지 않아, 닫을 때 돌아올 자리를 직접 남긴다
    trigger.focus({ preventScroll: true });
    flushSync(() => setOpen(true));
    ref.current?.showModal();
  };
  const close = () => ref.current?.close();

  return (
    <>
      <button
        type="button"
        data-slot="dialog-trigger"
        aria-haspopup="dialog"
        title={triggerTitle}
        onClick={(event) => show(event.currentTarget)}
        className={triggerClassName}
      >
        {trigger}
      </button>
      <dialog
        ref={ref}
        aria-labelledby={`${id}-title`}
        aria-describedby={description && `${id}-description`}
        // 바깥(backdrop)도 창의 스크롤바도 dialog 자신이 대상이라 좌표로 가린다
        onPointerDown={({ currentTarget, clientX, clientY }) => {
          const box = currentTarget.getBoundingClientRect();
          const inside =
            clientX >= box.left &&
            clientX <= box.right &&
            clientY >= box.top &&
            clientY <= box.bottom;
          if (!inside) close();
        }}
        onClose={async (event) => {
          const dialog = event.currentTarget;
          await Promise.allSettled(
            dialog.getAnimations().map((animation) => animation.finished),
          );
          if (!dialog.open) setOpen(false);
        }}
        className={`dialog m-auto max-h-[calc(100dvh-2rem)] w-full max-w-[calc(100%-2rem)] overflow-y-auto overscroll-contain rounded-xl border border-border/80 bg-background text-left text-foreground shadow-xl ${className}`}
      >
        {open && (
          <div className="grid gap-4 p-6">
            <header className="grid gap-2">
              <div className="flex flex-wrap items-center gap-2 pr-8">
                <h2
                  id={`${id}-title`}
                  className="text-lg leading-tight font-semibold tracking-tight"
                >
                  {title}
                </h2>
                {titleExtra}
              </div>
              {description && (
                <p
                  id={`${id}-description`}
                  className="text-sm text-pretty text-muted-foreground"
                >
                  {description}
                </p>
              )}
            </header>
            {children}
            {closeFooter && (
              <button
                type="button"
                onClick={close}
                className={`${buttonVariants({ variant: "outline" })} sm:justify-self-end`}
              >
                Close
              </button>
            )}
            <button
              type="button"
              aria-label="Close"
              onClick={close}
              className={`${buttonVariants({ variant: "ghost", size: "icon-sm" })} absolute top-3.5 right-3.5 text-muted-foreground`}
            >
              <X />
            </button>
          </div>
        )}
      </dialog>
    </>
  );
}
