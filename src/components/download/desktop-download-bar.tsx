"use client";

import { useEffect, useState } from "react";
import { Download, Monitor, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { buttonClassName } from "@/components/ui/button";

const DISMISS_KEY = "binaaschool-desktop-download-bar-dismissed";

type DesktopDownloadBarProps = {
  href: string;
  fileName: string;
};

function isWindowsDesktop(): boolean {
  if (typeof window === "undefined") {
    return false;
  }

  const ua = navigator.userAgent;
  const isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(ua);
  if (isMobile) {
    return false;
  }

  if (/Windows/i.test(ua)) {
    return true;
  }

  return /^Win/i.test(navigator.platform);
}

export function DesktopDownloadBar({ href, fileName }: DesktopDownloadBarProps) {
  const t = useTranslations("DownloadApp.desktopPrompt");
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      if (sessionStorage.getItem(DISMISS_KEY) === "1") {
        return;
      }
    } catch {
      // sessionStorage may be unavailable
    }

    if (!isWindowsDesktop()) return;
    const frame = requestAnimationFrame(() => setVisible(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (!visible) {
      return;
    }

    document.body.style.paddingBottom = "5.5rem";
    return () => {
      document.body.style.removeProperty("padding-bottom");
    };
  }, [visible]);

  if (!visible) {
    return null;
  }

  const dismiss = () => {
    try {
      sessionStorage.setItem(DISMISS_KEY, "1");
    } catch {
      // ignore
    }
    setVisible(false);
  };

  return (
    <div
      role="region"
      aria-label={t("ariaLabel")}
      className="fixed inset-x-0 bottom-0 z-[60] border-t border-border bg-surface/95 p-3 shadow-[var(--shadow-lg)] backdrop-blur-md"
    >
      <div className="mx-auto flex max-w-3xl items-center gap-3">
        <a
          href={href}
          download={fileName}
          className={buttonClassName({
            variant: "primary",
            size: "lg",
            className: "min-w-0 flex-1 sm:flex-none",
          })}
        >
          <Monitor className="size-4 shrink-0" aria-hidden />
          <span className="truncate">{t("cta")}</span>
          <Download className="size-4 shrink-0 opacity-80" aria-hidden />
        </a>
        <p className="hidden min-w-0 flex-1 text-sm leading-snug text-muted-foreground sm:block">
          {t("hint")}
        </p>
        <button
          type="button"
          onClick={dismiss}
          className={buttonClassName({
            variant: "ghost",
            size: "md",
            className: "shrink-0 px-2.5",
          })}
          aria-label={t("dismiss")}
        >
          <X className="size-4" aria-hidden />
        </button>
      </div>
      <p className="mx-auto mt-1.5 max-w-3xl text-center text-[0.7rem] leading-snug text-muted-foreground sm:hidden">
        {t("hint")}
      </p>
    </div>
  );
}
