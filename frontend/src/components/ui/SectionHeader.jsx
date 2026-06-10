import { motion } from "framer-motion";
import { fadeUp, viewportOnce } from "../../animations/variants";

function SectionHeader({ eyebrow, title, description, align = "left", action }) {
  const alignment = align === "center" ? "mx-auto text-center" : "";

  return (
    <motion.div
      variants={fadeUp}
      initial="hidden"
      whileInView="visible"
      viewport={viewportOnce}
      className={`mb-10 max-w-3xl ${alignment}`}
    >
      {eyebrow && <p className="mb-3 text-sm font-bold uppercase tracking-[0.28em] text-accent">{eyebrow}</p>}
      <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div>
          <h2 className="font-display text-3xl font-bold tracking-tight text-white md:text-5xl">{title}</h2>
          {description && <p className="mt-4 text-base leading-7 text-muted">{description}</p>}
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
    </motion.div>
  );
}

export default SectionHeader;
