import { useEffect, useRef, useState, type ComponentType, type CSSProperties } from "react";

const NAMESPACE = "niraj-ag";
const CAL_LINK = "niraj-ag";

type CalWidget = ComponentType<{
  namespace: string;
  calLink: string;
  style?: CSSProperties;
}>;

/**
 * Inline Cal.com scheduler — the full booking page (all event types).
 *
 * Two-stage lazy loading:
 *   1. the element only mounts when it is near the viewport, and
 *   2. the Cal.com runtime itself is imported dynamically, so it never ships
 *      in the same chunk as the rest of the contact page.
 *
 * The container reserves its full height from the start, so the calendar never
 * shifts the layout when it appears.
 */
export default function CalEmbed() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [mounted, setMounted] = useState(false);
  const [Widget, setWidget] = useState<CalWidget | null>(null);

  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setMounted(true);
          observer.disconnect();
        }
      },
      { rootMargin: "400px 0px" }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!mounted) return;
    let cancelled = false;

    (async () => {
      const mod = await import("@calcom/embed-react");
      if (cancelled) return;

      const cal = await mod.getCalApi({ namespace: NAMESPACE });
      cal("ui", {
        theme: "dark",
        hideEventTypeDetails: false,
        cssVarsPerTheme: {
          dark: {
            "--cal-brand": "#5B8CFF",
            "--cal-brand-emphasis": "#7DA3FF",
            "--cal-brand-text": "#050505",
          },
          light: {
            "--cal-brand": "#5B8CFF",
            "--cal-brand-emphasis": "#4475E8",
            "--cal-brand-text": "#FFFFFF",
          },
        },
      });

      setWidget(() => mod.default as unknown as CalWidget);
    })();

    return () => {
      cancelled = true;
    };
  }, [mounted]);

  return (
    <div ref={containerRef} className="cal-embed">
      <div className="cal-embed-frame">
        {Widget ? (
          <Widget
            namespace={NAMESPACE}
            calLink={CAL_LINK}
            style={{ width: "100%", height: "100%", overflow: "scroll" }}
          />
        ) : (
          <div className="cal-skeleton" aria-hidden="true">
            <div className="cal-skeleton-row">
              <span className="cal-skeleton-chip" />
              <span className="cal-skeleton-chip" />
            </div>
            <div className="cal-skeleton-grid">
              {Array.from({ length: 12 }).map((_, i) => (
                <span key={i} />
              ))}
            </div>
            <div className="cal-skeleton-list">
              {Array.from({ length: 3 }).map((_, i) => (
                <span key={i} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
