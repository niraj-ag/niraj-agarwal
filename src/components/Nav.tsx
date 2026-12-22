import { useCallback, useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";

// Section anchors are real routes ("/#work"), so they work from /contact too.
const sectionItems = [
  { label: "The Builder", hash: "builder" },
  { label: "Work", hash: "work" },
  { label: "Chapter", hash: "chapter" },
  { label: "Toolkit", hash: "tools" },
];

function scrollToSection(hash: string) {
  const target = document.getElementById(hash);
  if (!target) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  target.scrollIntoView({
    behavior: reduce ? "auto" : "smooth",
    block: "start",
  });
  history.replaceState(null, "", `#${hash}`);
}

function SectionLink({
  hash,
  className,
  onNavigate,
  children,
}: {
  hash: string;
  className: string;
  onNavigate?: () => void;
  children: React.ReactNode;
}) {
  const { pathname } = useLocation();

  return (
    <Link
      to={`/#${hash}`}
      className={className}
      onClick={(event) => {
        onNavigate?.();
        // Already home: scroll in place instead of remounting the page.
        if (pathname === "/") {
          event.preventDefault();
          scrollToSection(hash);
        }
      }}
    >
      {children}
    </Link>
  );
}

export default function Nav() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement | null>(null);
  const drawerRef = useRef<HTMLDivElement | null>(null);

  const closeMobileMenu = useCallback(() => setMobileMenuOpen(false), []);

  // Drawer: lock scroll, move focus in, trap Tab, close on Escape, restore.
  useEffect(() => {
    if (!mobileMenuOpen) return;

    // The toggle stays mounted whether or not the drawer is open, so this
    // node is stable for the lifetime of the effect.
    const toggle = toggleRef.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const drawer = drawerRef.current;
    const focusable = Array.from(
      drawer?.querySelectorAll<HTMLElement>("a[href], button") ?? []
    );
    focusable[0]?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setMobileMenuOpen(false);
        return;
      }
      if (event.key !== "Tab" || focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      toggle?.focus();
    };
  }, [mobileMenuOpen]);

  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>

      <header className="nav">
        <div className="nav-inner">
          <Link to="/" className="nav-logo" aria-label="Niraj — home">
            NIRAJ
          </Link>

          {/* Desktop navigation */}
          <nav className="nav-right" aria-label="Primary">
            <ul className="nav-links">
              {sectionItems.map((item) => (
                <li key={item.label}>
                  <SectionLink hash={item.hash} className="nav-link">
                    {item.label}
                  </SectionLink>
                </li>
              ))}
              <li>
                <NavLink
                  to="/contact"
                  className={({ isActive }) =>
                    `nav-link${isActive ? " nav-link--active" : ""}`
                  }
                >
                  Contact
                </NavLink>
              </li>
            </ul>
            <Link to="/contact" className="nav-cta">
              Book a Call
            </Link>
          </nav>

          {/* Mobile toggle */}
          <button
            ref={toggleRef}
            type="button"
            className={`nav-mobile-toggle ${mobileMenuOpen ? "active" : ""}`}
            onClick={() => setMobileMenuOpen((open) => !open)}
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-drawer"
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </header>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            ref={drawerRef}
            id="mobile-drawer"
            className="nav-mobile-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Site navigation"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <nav aria-label="Mobile">
              {sectionItems.map((item, i) => (
                <motion.div
                  key={item.label}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.05 * i, duration: 0.3 }}
                >
                  <SectionLink
                    hash={item.hash}
                    className="nav-link"
                    onNavigate={closeMobileMenu}
                  >
                    {item.label}
                  </SectionLink>
                </motion.div>
              ))}
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 * sectionItems.length, duration: 0.3 }}
              >
                <NavLink
                  to="/contact"
                  className="nav-link"
                  onClick={closeMobileMenu}
                >
                  Contact
                </NavLink>
              </motion.div>
            </nav>

            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.28, duration: 0.3 }}
            >
              <Link
                to="/contact"
                onClick={closeMobileMenu}
                className="nav-mobile-cta btn btn-accent"
              >
                Book a Call
              </Link>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
