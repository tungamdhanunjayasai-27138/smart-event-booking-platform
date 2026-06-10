import { motion } from "framer-motion";
import SectionHeader from "../ui/SectionHeader";
import { categoryCards } from "../../utils/eventAssets";
import { fadeUp, staggerContainer, viewportOnce } from "../../animations/variants";

function CategorySection({ onSelectCategory }) {
  return (
    <section className="page-shell py-20">
      <SectionHeader
        eyebrow="Browse by category"
        title="Find the room that matches your energy"
        description="From technical festivals to workshops and conferences, every category is designed as a fast path into discovery."
        align="center"
      />
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        whileInView="visible"
        viewport={viewportOnce}
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
      >
        {categoryCards.map((category) => {
          const Icon = category.icon;
          return (
            <motion.button
              key={category.name}
              variants={fadeUp}
              whileHover={{ scale: 1.03 }}
              className="group relative overflow-hidden rounded-2xl border border-white/10 bg-card/70 p-6 text-left transition hover:border-accent/50 hover:shadow-glow"
              onClick={() => onSelectCategory?.(category.name)}
              type="button"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-primary/0 via-secondary/0 to-accent/0 opacity-0 transition group-hover:from-primary/10 group-hover:via-secondary/10 group-hover:to-accent/10 group-hover:opacity-100" />
              <div className="relative">
                <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-white/10 text-accent">
                  <Icon size={24} />
                </div>
                <h3 className="font-display text-2xl font-bold">{category.name}</h3>
                <p className="mt-2 text-sm leading-6 text-muted">{category.description}</p>
              </div>
            </motion.button>
          );
        })}
      </motion.div>
    </section>
  );
}

export default CategorySection;
