import { FiAward, FiSmile, FiTag, FiUsers } from "react-icons/fi";
import { motion } from "framer-motion";
import StatCard from "../ui/StatCard";
import { fadeUp, staggerContainer, viewportOnce } from "../../animations/variants";

const stats = [
  { label: "Tickets Sold", value: 10000, suffix: "+", icon: FiTag },
  { label: "Events Hosted", value: 500, suffix: "+", icon: FiAward },
  { label: "Organizers", value: 100, suffix: "+", icon: FiUsers },
  { label: "Satisfaction", value: 98, suffix: "%", icon: FiSmile }
];

function StatsSection() {
  return (
    <section className="page-shell py-20">
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        whileInView="visible"
        viewport={viewportOnce}
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        {stats.map((stat) => (
          <motion.div variants={fadeUp} key={stat.label}>
            <StatCard {...stat} />
          </motion.div>
        ))}
      </motion.div>
    </section>
  );
}

export default StatsSection;
