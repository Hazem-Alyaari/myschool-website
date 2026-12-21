"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export type JumpNavItem = {
  id: string;
  anchor: string;
};

type JumpNavProps = {
  items: readonly JumpNavItem[];
  labels: Record<string, string>;
  ariaLabel: string;
};

function revealLink(link: Element | null) {
  const strip = link?.closest("ul");
  if (!strip || !link) return;
  const bounds = strip.getBoundingClientRect();
  const item = link.getBoundingClientRect();
  if (item.left < bounds.left + 3 || item.right > bounds.right - 3) {
    strip.scrollBy({ left: item.left - bounds.left + (item.width - bounds.width) / 2 });
  }
}

/**
 * Sticky same-page jump navigation with IntersectionObserver active state.
 * Content remains fully visible without JavaScript.
 */
export function JumpNav({ items, labels, ariaLabel }: JumpNavProps) {
  const list = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState<string>(items[0]?.anchor ?? "");

  useEffect(() => {
    const strip = list.current;
    if (strip && !strip.matches(":focus-within")) {
      revealLink(strip.querySelector('[aria-current="location"]'));
    }
  }, [active]);

  useEffect(() => {
    const sections = items
      .map((item) => document.getElementById(item.anchor))
      .filter((el): el is HTMLElement => Boolean(el));

    if (sections.length === 0) {
      return;
    }

    // Observe a narrow band below the sticky header, even on wide, short screens.
    let observer: IntersectionObserver;
    function observe() {
      observer?.disconnect();
      observer = new IntersectionObserver(
        (entries) => {
          const section = entries.find((entry) => entry.isIntersecting);
          if (section) setActive(section.target.id);
        },
        { rootMargin: `-155px 0px -${Math.max(0, window.innerHeight - 175)}px 0px` },
      );
      sections.forEach((section) => observer.observe(section));
    }
    observe();
    window.addEventListener("resize", observe);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", observe);
    };
  }, [items]);

  return (
    <nav
      aria-label={ariaLabel}
      className="sticky top-[var(--header-height)] z-40 border-b border-border/80 bg-background/90 backdrop-blur-md"
    >
      <div className="mx-auto max-w-[var(--container-max)] px-[var(--container-padding)]">
        <ul ref={list} className="flex gap-2 overflow-x-auto overscroll-x-contain px-1 py-2 [scrollbar-width:thin] [scrollbar-color:var(--primary)_transparent]">
          {items.map((item) => {
            const isActive = active === item.anchor;
            return (
              <li key={item.id} className="shrink-0">
                <a
                  href={`#${item.anchor}`}
                  onFocus={(event) => revealLink(event.currentTarget)}
                  aria-current={isActive ? "location" : undefined}
                  className={cn(
                    "inline-flex rounded-full border px-3.5 py-1.5 text-sm whitespace-nowrap transition-colors duration-200",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    isActive
                      ? "border-primary/30 bg-accent text-accent-foreground"
                      : "border-border bg-surface text-muted-foreground hover:border-primary/25 hover:text-foreground",
                  )}
                >
                  {labels[item.id]}
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}
