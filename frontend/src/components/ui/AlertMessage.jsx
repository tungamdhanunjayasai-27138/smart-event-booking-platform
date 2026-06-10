import { motion } from "framer-motion";
import { FiAlertTriangle, FiCheckCircle, FiInfo } from "react-icons/fi";

const toneMap = {
  danger: "border-red-400/30 bg-red-500/10 text-red-100",
  error: "border-red-400/30 bg-red-500/10 text-red-100",
  success: "border-emerald-400/30 bg-emerald-500/10 text-emerald-100",
  info: "border-sky-400/30 bg-sky-500/10 text-sky-100",
  warning: "border-amber-400/30 bg-amber-500/10 text-amber-100"
};

const iconMap = {
  danger: FiAlertTriangle,
  error: FiAlertTriangle,
  success: FiCheckCircle,
  info: FiInfo,
  warning: FiAlertTriangle
};

function AlertMessage({ type = "danger", message }) {
  if (!message) return null;
  const Icon = iconMap[type] || FiInfo;

  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      className={`mb-4 flex items-start gap-3 rounded-2xl border px-4 py-3 text-sm ${toneMap[type] || toneMap.info}`}
      role="alert"
    >
      <Icon className="mt-0.5 shrink-0" />
      <span>{message}</span>
    </motion.div>
  );
}

export default AlertMessage;
