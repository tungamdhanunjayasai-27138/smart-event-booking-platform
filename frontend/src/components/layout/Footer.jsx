import { Link } from "react-router-dom";
import { FiInstagram, FiLinkedin, FiMail, FiSend, FiTwitter } from "react-icons/fi";

const footerGroups = [
  { title: "Company", links: ["About", "Careers", "Press"] },
  { title: "Events", links: ["Concerts", "Hackathons", "Workshops"] },
  { title: "Support", links: ["Help Center", "Refunds", "Contact"] }
];

function Footer() {
  return (
    <footer className="relative border-t border-white/10 bg-surface/50">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-accent/60 to-transparent" />
      <div className="page-shell grid gap-10 py-14 lg:grid-cols-[1.3fr_1fr_1fr]">
        <div>
          <Link className="mb-5 inline-flex items-center gap-3" to="/">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-premium-gradient font-display text-lg font-black">
              TB
            </span>
            <span>
              <span className="block font-display text-lg font-bold">TicketBox</span>
              <span className="block text-xs uppercase tracking-[0.22em] text-muted">Premium event access</span>
            </span>
          </Link>
          <p className="max-w-md text-sm leading-7 text-muted">
            A modern event booking experience for concerts, hackathons, tech talks, workshops, festivals, and campus
            communities.
          </p>
          <div className="mt-6 flex gap-3">
            {[FiTwitter, FiInstagram, FiLinkedin, FiMail].map((Icon, index) => (
              <a className="icon-button" href="mailto:support@ticketbox.local" key={index} aria-label="Social link">
                <Icon />
              </a>
            ))}
          </div>
        </div>

        <div className="grid gap-8 sm:grid-cols-3 lg:col-span-1">
          {footerGroups.map((group) => (
            <div key={group.title}>
              <h3 className="font-display text-sm font-bold uppercase tracking-[0.2em] text-white">{group.title}</h3>
              <div className="mt-4 grid gap-3">
                {group.links.map((link) => (
                  <a className="text-sm text-muted transition hover:text-accent" href="#events" key={link}>
                    {link}
                  </a>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="glass-panel rounded-2xl p-5">
          <h3 className="font-display text-xl font-bold">Stay in the loop</h3>
          <p className="mt-2 text-sm leading-6 text-muted">Get launch drops, event reminders, and booking updates.</p>
          <form className="mt-5 flex gap-2" onSubmit={(event) => event.preventDefault()}>
            <input className="form-field" placeholder="Email address" type="email" />
            <button className="icon-button shrink-0 bg-accent/20 text-accent" type="submit" aria-label="Subscribe">
              <FiSend />
            </button>
          </form>
        </div>
      </div>
      <div className="border-t border-white/10 py-5">
        <div className="page-shell flex flex-col gap-2 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
          <span>Copyright 2026 TicketBox. All rights reserved.</span>
          <span>Built for smooth, secure event booking.</span>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
