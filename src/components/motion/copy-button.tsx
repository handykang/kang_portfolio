"use client";
// beui.dev/micro-interactions/copy-button

import { Check, Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";

interface CopyButtonProps {
  value: string;
  labels: { copy: string; copied: string };
  className: string;
  /** 복사된 상태를 보여 주는 시간(ms) */
  timeout?: number;
}

export function CopyButton({
  value,
  labels,
  className,
  timeout = 1600,
}: CopyButtonProps) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      return;
    }
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), timeout);
  };

  return (
    <>
      <button
        type="button"
        onClick={copy}
        data-copied={copied}
        className={`group/copy ${className} data-[copied=true]:border-primary/30 data-[copied=true]:bg-primary/10 data-[copied=true]:text-primary`}
      >
        <span aria-hidden="true" className="swap">
          <Copy data-shown={!copied} />
          <Check data-shown={copied} />
        </span>
        <span className="swap">
          <span data-shown={!copied} aria-hidden={copied}>
            {labels.copy}
          </span>
          <span data-shown={copied} aria-hidden={!copied}>
            {labels.copied}
          </span>
        </span>
      </button>
      {/* 버튼 밖에 두어 알림이 버튼 이름에 섞이지 않게 한다 */}
      <span aria-live="polite" className="sr-only">
        {copied ? labels.copied : ""}
      </span>
    </>
  );
}
