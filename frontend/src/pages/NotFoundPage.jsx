import { Link } from "react-router-dom";

function NotFoundPage() {
  return (
    <div className="page-shell grid min-h-screen place-items-center pt-24 text-center">
      <div className="glass-panel max-w-2xl rounded-3xl p-10">
        <p className="text-sm font-bold uppercase tracking-[0.28em] text-accent">404</p>
        <h1 className="mt-4 font-display text-5xl font-black">This event does not exist</h1>
        <p className="mx-auto mt-4 max-w-md text-muted">
          The page may have moved, or the ticket link may no longer be active.
        </p>
        <Link className="primary-button mt-8" to="/">
          Back to Home
        </Link>
      </div>
    </div>
  );
}

export default NotFoundPage;
