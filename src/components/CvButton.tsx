import { ExternalLink, FileText } from "lucide-react";
import { CV_UI, CV_URL } from "@/data/portfolio";

// Hero button to the CV on Google Drive. Server component: it is a plain anchor, so it works
// without JavaScript. While CV_URL is empty it renders without an href and with aria-disabled,
// so it is neither a dead link nor a tab stop; the hover effects still play.
export function CvButton() {
  const isReady = CV_URL !== "";

  return (
    <a
      href={isReady ? CV_URL : undefined}
      target={isReady ? "_blank" : undefined}
      rel={isReady ? "noopener noreferrer" : undefined}
      aria-disabled={isReady ? undefined : "true"}
      title={isReady ? undefined : CV_UI.soon}
      className="cv-button group rounded px-5 py-3 text-sm text-ink-muted"
    >
      <FileText className="cv-icon h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
      <span>{CV_UI.label}</span>
      <ExternalLink className="cv-external h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
      <span className="sr-only">{isReady ? CV_UI.newTab : CV_UI.soon}</span>
    </a>
  );
}
