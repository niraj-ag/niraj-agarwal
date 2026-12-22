import { useState } from "react";
import { COMPANY_BRANDS, TECH_BRANDS } from "../data/brands";

function useLogo(src: string | undefined) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) return { src: null, onError: () => {} };
  return {
    src,
    onError: () => setFailed(true),
  };
}

export function BrandLogo({
  name,
  size = 13,
}: {
  name: string;
  size?: number;
}) {
  const brand = TECH_BRANDS[name];
  const rawSrc = brand?.slug ? `/brands/${brand.slug}.svg` : undefined;
  const { src, onError } = useLogo(rawSrc);

  if (src) {
    return (
      <span className="brand-logo" aria-hidden="true">
        <img
          src={src}
          alt=""
          width={size}
          height={size}
          loading="lazy"
          decoding="async"
          onError={onError}
          style={{ width: size, height: size }}
        />
      </span>
    );
  }

  // Monogram chip — used for tools without a released brand mark (Java, AWS,
  // CI/CD, …). Deliberately styled so it reads as intentional, not as a
  // missing image, and never fabricates someone else's logo.
  return (
    <span
      className="brand-logo brand-logo-fallback"
      aria-hidden="true"
      style={{ width: size, height: size, fontSize: size * 0.5 }}
    >
      {name.charAt(0)}
    </span>
  );
}

export default function TechPill({ name }: { name: string }) {
  return (
    <span className="tech-pill">
      <BrandLogo name={name} size={13} />
      <span>{name}</span>
    </span>
  );
}

export function CompanyBadge({ name }: { name: string }) {
  const brand = COMPANY_BRANDS[name];
  const rawSrc = brand?.slug ? `/brands/${brand.slug}.svg` : undefined;
  const { src, onError } = useLogo(rawSrc);

  if (src) {
    return (
      <img
        className="company-logo"
        src={src}
        alt={`${name} logo`}
        width={16}
        height={16}
        loading="lazy"
        onError={onError}
      />
    );
  }

  return (
    <span className="company-monogram" aria-hidden="true" title={name}>
      {name.charAt(0)}
    </span>
  );
}
