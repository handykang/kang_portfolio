import { useLocale } from "next-intl";
import { buttonVariants } from "@/components/ui/button-variants";
import { LOCALES } from "@/i18n/constant";
import { localePath } from "@/i18n/routing";
import { cn } from "@/lib/utils";

export function LocaleSwitcher() {
  const current = useLocale();

  return (
    <div className="flex">
      {LOCALES.map((locale) => (
        <a
          key={locale}
          href={localePath(locale)}
          hrefLang={locale}
          aria-current={locale === current ? "true" : undefined}
          className={cn(
            buttonVariants({ variant: "outline" }),
            "text-xs uppercase not-first:rounded-l-none not-first:border-l-0 not-last:rounded-r-none focus-visible:z-10 aria-[current]:text-primary",
          )}
        >
          {locale}
        </a>
      ))}
    </div>
  );
}
