import { useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import ProjectShowcaseCard from "../components/ProjectShowcaseCard";
import ProjectModal from "../components/ProjectModal";
import { workSections } from "../data/portfolio";
import type { Project } from "../types";


const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] as const },
  },
};

const listVariants = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.15,
    },
  },
};

export default function Work({ id }: { id?: string }) {
  const [selected, setSelected] = useState<Project | null>(null);
  let runningIndex = 0;
  const projectCount = workSections.reduce(
    (count, section) => count + section.items.length,
    0,
  );

  return (
    <section id={id} className="section">
      <motion.div
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.05 }}
        variants={listVariants}
      >
        <motion.span variants={fadeUp} className="section-label">
          Selected Work
        </motion.span>
        <motion.h2 variants={fadeUp} className="section-title">
          Built Products
        </motion.h2>
        <motion.p variants={fadeUp} className="section-description">
          Proof of work, not paragraphs. {projectCount} products — enterprise AI tooling
          and commercial platforms — each one built end-to-end.
        </motion.p>

        {workSections.map((section) => (
          <motion.section
            key={section.id}
            variants={fadeUp}
            className="work-group"
          >
            <header className="work-group-header">
              <div className="work-group-heading">
                <h3 className="work-group-label">{section.label}</h3>
                <span className="work-group-count">
                  {String(section.items.length).padStart(2, "0")}
                </span>
              </div>
              <p className="work-group-tagline">{section.tagline}</p>
            </header>

            <div className="work-list">
              {section.items.map((project) => (
                <ProjectShowcaseCard
                  key={project.id}
                  project={project}
                  index={runningIndex++}
                  onOpen={setSelected}
                />
              ))}
            </div>
          </motion.section>
        ))}

        <motion.div variants={fadeUp} className="work-closing">
          <p className="work-closing-text">
            That's the short of it — real products, shipped end-to-end. I'd
            rather talk about what you're building than summarize it here.
          </p>
          <div className="work-closing-actions">
            <Link to="/contact" className="btn btn-accent">
              Book a Call
            </Link>
            <Link to="/#contact" className="btn btn-ghost">
              Prefer Email?
            </Link>
          </div>
        </motion.div>
      </motion.div>

      <AnimatePresence>
        {selected && (
          <ProjectModal
            key={selected.id}
            project={selected}
            onClose={() => setSelected(null)}
          />
        )}
      </AnimatePresence>
    </section>
  );
}
