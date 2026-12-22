import type { ProjectVideo, Visual } from "../types";
import { canAutoplayVideo } from "../utils/media";

type BrandedProps = {
  name: string;
  label?: string;
  className?: string;
};

const AUDIT_ROWS = [
  { name: "Contrast ratios", meta: "AA pass", state: "pass" },
  { name: "Focus order", meta: "A pass", state: "pass" },
  { name: "Alt text", meta: "3 findings", state: "warn" },
  { name: "Form labels", meta: "2 findings", state: "warn" },
];

/**
 * Concept visual for internal products that cannot show production UI.
 * Rendered as a composed audit report rather than an empty branded field.
 */
export function BrandedTile({ name, label = "Concept", className }: BrandedProps) {
  return (
    <div className={`branded-tile ${className ?? ""}`}>
      <span className="branded-tile-grid" aria-hidden="true" />
      <span className="branded-tile-glow" aria-hidden="true" />

      <div className="audit-tile" aria-hidden="true">
        <div className="audit-tile-bar">
          <span className="audit-tile-mark">{name.charAt(0)}</span>
          <span className="audit-tile-name">{name}</span>
          <span className="audit-tile-tag">{label}</span>
        </div>

        <div className="audit-tile-metrics">
          <div className="audit-metric">
            <span className="audit-metric-value">WCAG</span>
            <span className="audit-metric-label">2.2 coverage</span>
          </div>
          <div className="audit-metric">
            <span className="audit-metric-value">10</span>
            <span className="audit-metric-label">Nielsen heuristics</span>
          </div>
          <div className="audit-metric">
            <span className="audit-metric-value">~20s</span>
            <span className="audit-metric-label">Per audit</span>
          </div>
        </div>

        <ul className="audit-tile-rows">
          {AUDIT_ROWS.map((row) => (
            <li key={row.name} className="audit-row">
              <span className={`audit-row-dot audit-row-dot--${row.state}`} />
              <span className="audit-row-name">{row.name}</span>
              <span className="audit-row-meta">{row.meta}</span>
            </li>
          ))}
        </ul>

        <div className="audit-tile-foot">
          <span>Website</span>
          <span>Figma</span>
          <span>Report</span>
        </div>
      </div>
    </div>
  );
}

type FrameProps = {
  children: React.ReactNode;
  url?: string;
  className?: string;
};

export function BrowserFrame({ children, url, className }: FrameProps) {
  return (
    <div className={`browser-frame ${className ?? ""}`}>
      <div className="browser-frame-bar">
        <span className="browser-frame-dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        {url && <span className="browser-frame-url">{url}</span>}
      </div>
      <div className="browser-frame-screen">{children}</div>
    </div>
  );
}

type VisualValue = Visual | ProjectVideo;

export default function ProjectVisual({
  visual,
  name,
  className,
  autoPlay = true,
  preload = "none",
  videoRef,
}: {
  visual: VisualValue;
  name: string;
  className?: string;
  autoPlay?: boolean;
  preload?: "auto" | "metadata" | "none";
  videoRef?: React.Ref<HTMLVideoElement>;
}) {
  if (visual.type === "branded") {
    return <BrandedTile name={name} className={className} />;
  }

  if (visual.type === "video") {
    return (
      <video
        ref={videoRef}
        className={className}
        src={visual.src}
        poster={visual.poster}
        muted
        loop
        playsInline
        autoPlay={autoPlay && canAutoplayVideo()}
        preload={preload}
        aria-label={`${name} preview video`}
      />
    );
  }

  return (
    <img
      className={className}
      src={visual.src}
      alt={`${name} preview`}
      loading="lazy"
    />
  );
}
