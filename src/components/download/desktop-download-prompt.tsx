import { getWindowsAppDownload } from "@/config/downloads";
import { DesktopDownloadBar } from "@/components/download/desktop-download-bar";

/** Site-wide desktop prompt — renders only when a Windows installer is available. */
export function DesktopDownloadPrompt() {
  const windows = getWindowsAppDownload();
  if (!windows) {
    return null;
  }

  return <DesktopDownloadBar href={windows.href} fileName={windows.fileName} />;
}
