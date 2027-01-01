import { Tooltip } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

export function StackIcons({
  names,
  size = 20,
  className,
}: {
  names: readonly string[];
  size?: number;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-1.5 rounded-lg border border-border/70 bg-muted/25 px-2 py-1",
        className,
      )}
    >
      {names.map((name) => (
        <Tooltip key={name} content={name}>
          <span className="rounded bg-card px-0.5 py-1 dark:bg-white/90">
            {/* biome-ignore lint/performance/noImgElement: SVG 는 줄일 것이 없다 */}
            <img
              src={`/icons/${name.toLowerCase()}.svg`}
              alt={name}
              width={size}
              height={size}
              loading="lazy"
              decoding="async"
            />
          </span>
        </Tooltip>
      ))}
    </div>
  );
}
