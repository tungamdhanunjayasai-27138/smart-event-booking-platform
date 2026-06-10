import { motion } from "framer-motion";
import { scaleIn, viewportOnce } from "../../animations/variants";

function GlassCard({ children, className = "", animate = true }) {
  const Component = animate ? motion.div : "div";
  const animationProps = animate
    ? {
        variants: scaleIn,
        initial: "hidden",
        whileInView: "visible",
        viewport: viewportOnce
      }
    : {};

  return (
    <Component className={`glass-panel rounded-2xl ${className}`} {...animationProps}>
      {children}
    </Component>
  );
}

export default GlassCard;
