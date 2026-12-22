import { Suspense, useEffect, useRef, useState, type ComponentType, type LazyExoticComponent } from "react";

type SectionComponent = LazyExoticComponent<ComponentType<{ id?: string }>>;

type Props = {
  id: string;
  minHeight: number;
  component: SectionComponent;
};

/** Load below-the-fold sections shortly before they enter the viewport. */
export default function DeferredSection({ id, minHeight, component: Component }: Props) {
  const elementRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(
    () => typeof window !== "undefined" && !("IntersectionObserver" in window),
  );

  useEffect(() => {
    const element = elementRef.current;
    if (!element || !("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setReady(true);
        observer.disconnect();
      },
      { rootMargin: "700px 0px" },
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={elementRef}
      id={id}
      className="deferred-section-anchor"
      style={{ minHeight: ready ? undefined : minHeight }}
    >
      {ready && (
        <Suspense fallback={null}>
          <Component id={undefined} />
        </Suspense>
      )}
    </div>
  );
}
