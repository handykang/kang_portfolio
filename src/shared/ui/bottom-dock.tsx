import { AtSign, FileDown, FileUser } from "lucide-react";
import { GithubLogo, LinkedinLogo } from "@/components/icons";
import { buttonVariants } from "@/components/ui/button-variants";
import { Tooltip } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { EMAIL, LINKS, resumeHref } from "@/shared/config/links";
import { PopoverLink } from "./popover-link";
import { HomeButton, ScrollToTop } from "./scroll-to-top";

const SOCIAL = [
  { label: "GitHub", href: LINKS.github, icon: GithubLogo },
  { label: "LinkedIn", href: LINKS.linkedin, icon: LinkedinLogo },
  {
    label: "Send Email",
    tooltip: "email",
    href: `mailto:${EMAIL}`,
    icon: AtSign,
  },
];

const ICON_BUTTON = cn(
  buttonVariants({ variant: "ghost", size: "icon-sm" }),
  "size-10 rounded-full",
);

const MENU_ITEM =
  "flex items-center justify-between gap-3 rounded-md px-2.5 py-2 text-sm outline-none hover:bg-accent focus-visible:bg-accent [&>svg]:size-4 [&>svg]:text-muted-foreground";

export function BottomDock() {
  return (
    <div className="fixed right-2 bottom-2 z-50 flex flex-col items-end gap-2">
      <ScrollToTop
        className={cn(
          buttonVariants({ variant: "outline", size: "icon-sm" }),
          "size-9 rounded-full dark:bg-background",
        )}
      />
      <div className="flex h-14 items-center gap-1 rounded-2xl border bg-background/80 px-1.5 shadow-lg shadow-black/5 backdrop-blur-md">
        <Tooltip content="Home">
          <HomeButton className={ICON_BUTTON} />
        </Tooltip>
        <Divider />
        {SOCIAL.map(({ label, tooltip = label, href, icon: Icon }) => (
          <Tooltip key={label} content={tooltip}>
            <a
              href={href}
              aria-label={label}
              target="_blank"
              rel="noopener noreferrer"
              className={ICON_BUTTON}
            >
              <Icon className="size-5" />
            </a>
          </Tooltip>
        ))}
        <Divider />
        <ResumeMenu />
      </div>
    </div>
  );
}

const Divider = () => (
  <span aria-hidden="true" className="mx-0.5 h-6 w-px bg-border" />
);

function ResumeMenu() {
  return (
    <>
      <Tooltip content="Resume">
        <button
          type="button"
          aria-label="Resume"
          popoverTarget="resume-menu"
          className={ICON_BUTTON}
        >
          <FileUser className="size-5" />
        </button>
      </Tooltip>
      <div
        id="resume-menu"
        popover="auto"
        className="popover fixed inset-auto right-2 bottom-18 min-w-32 rounded-lg border bg-popover p-1 text-popover-foreground shadow-lg"
      >
        <PopoverLink href={resumeHref("ko")} className={MENU_ITEM}>
          CV-KO
          <FileDown />
        </PopoverLink>
        <PopoverLink href={resumeHref("en")} className={MENU_ITEM}>
          CV-EN
          <FileDown />
        </PopoverLink>
      </div>
    </>
  );
}
