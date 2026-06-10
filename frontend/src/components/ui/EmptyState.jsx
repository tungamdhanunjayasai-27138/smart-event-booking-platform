import { Link } from "react-router-dom";
import { FiSearch } from "react-icons/fi";

function EmptyState({ title = "Nothing here yet", message, actionLabel, actionTo }) {
  return (
    <div className="glass-panel rounded-2xl px-6 py-12 text-center">
      <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 text-accent">
        <FiSearch size={24} />
      </div>
      <h3 className="font-display text-2xl font-bold">{title}</h3>
      {message && <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-muted">{message}</p>}
      {actionLabel && actionTo && (
        <Link className="primary-button mt-6" to={actionTo}>
          {actionLabel}
        </Link>
      )}
    </div>
  );
}

export default EmptyState;
