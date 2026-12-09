"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { MONEY_HIDDEN_COOKIE } from "@/lib/admin/money-hidden";
import { cn } from "@/lib/utils";
import { PageHead } from "./TrackingBlocks";

/** The page heading with an eye button. Hidden amounts stay hidden, on reload too, until the eye is pressed again. */
export function MoneyVeil({ title, text, tabs, initiallyHidden, children }: { title: string; text: string; tabs: React.ReactNode; initiallyHidden: boolean; children: React.ReactNode }) {
  const [hidden, setHidden] = useState(initiallyHidden);
  const toggle = () => {
    const next = !hidden;
    setHidden(next);
    // The server reads this cookie, so a hidden page is blurred from the first paint and never flashes the numbers.
    document.cookie = `${MONEY_HIDDEN_COOKIE}=${next ? "1" : "0"}; path=/admin; max-age=31536000; samesite=lax`;
  };
  const Icon = hidden ? EyeOff : Eye;

  return (
    <div className="space-y-8">
      <PageHead
        title={title}
        text={text}
        action={
          <button
            type="button"
            onClick={toggle}
            aria-pressed={hidden}
            aria-label={hidden ? "Show amounts" : "Hide amounts"}
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-paper px-4 text-sm font-semibold hover:bg-ink/5"
          >
            <Icon aria-hidden className="size-5" /> {hidden ? "Show" : "Hide"}
          </button>
        }
      />
      {tabs}
      {/* inert stops tapping, selecting and screen readers from reaching amounts that are blurred away. */}
      <div inert={hidden} className={cn("space-y-8 transition-[filter] duration-200", hidden && "pointer-events-none select-none blur-xl")}>
        {children}
      </div>
    </div>
  );
}
