// Self-hosted brand marks in /public/brands (Simple Icons, CC0).
// Nothing is fetched from a third party at runtime: if a brand is not in the
// local set, `slug: null` renders a monogram chip instead of a broken image.

export type Brand = {
  /** File in /public/brands (without extension); null renders the monogram. */
  slug: string | null;
  color?: string;
};

export const TECH_BRANDS: Record<string, Brand> = {
  React: { slug: "react", color: "61DAFB" },
  TypeScript: { slug: "typescript", color: "3178C6" },
  Vite: { slug: "vite", color: "646CFF" },
  "Tailwind CSS": { slug: "tailwindcss", color: "06B6D4" },
  Tailwind: { slug: "tailwindcss", color: "06B6D4" },
  "Framer Motion": { slug: "framer", color: "0055FF" },
  Supabase: { slug: "supabase", color: "3FCF8E" },
  PostgreSQL: { slug: "postgresql", color: "4169E1" },
  "Cal.com": { slug: "caldotcom", color: "4F46E5" },
  Zapier: { slug: "zapier", color: "FF4F00" },
  Vercel: { slug: "vercel", color: "FFFFFF" },
  "Node.js": { slug: "nodedotjs", color: "5FA04E" },
  Node: { slug: "nodedotjs", color: "5FA04E" },
  Express: { slug: "express", color: "FFFFFF" },
  "Express.js": { slug: "express", color: "FFFFFF" },
  Java: { slug: null, color: "F89820" },
  JavaScript: { slug: "javascript", color: "F7DF1E" },
  "Spring Boot": { slug: "springboot", color: "6DB33F" },
  MySQL: { slug: "mysql", color: "4479A1" },
  GitHub: { slug: "github", color: "FFFFFF" },
  Postman: { slug: "postman", color: "FF6C37" },
  "IntelliJ IDEA": { slug: "intellijidea", color: "FFFFFF" },
  "VS Code": { slug: null, color: "007ACC" },
  "Claude API": { slug: "anthropic", color: "D97757" },
  Claude: { slug: "anthropic", color: "D97757" },
  "OpenAI API": { slug: null, color: "10A37F" },
  Playwright: { slug: null, color: "2EAD33" },
  "Google Maps": { slug: "googlemaps", color: "4285F4" },
  Git: { slug: "git", color: "F05032" },
  Docker: { slug: "docker", color: "2496ED" },
  "Next.js": { slug: "nextdotjs", color: "FFFFFF" },
  Figma: { slug: "figma", color: "F24E1E" },
  MongoDB: { slug: "mongodb", color: "47A248" },
  Redis: { slug: "redis", color: "FF4438" },
  AWS: { slug: null, color: "FF9900" },
};

export const COMPANY_BRANDS: Record<string, Brand> = {
  "Capgemini Design Practice": { slug: null, color: "0070AD" },
};
