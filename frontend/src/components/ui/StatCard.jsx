import CountUp from "react-countup";

function StatCard({ label, value, suffix = "", icon: Icon }) {
  return (
    <div className="glass-panel rounded-2xl p-5">
      <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-white/10 text-accent">
        {Icon && <Icon size={22} />}
      </div>
      <div className="font-display text-3xl font-bold">
        <CountUp end={value} duration={2.2} enableScrollSpy scrollSpyOnce separator="," suffix={suffix} />
      </div>
      <p className="mt-2 text-sm text-muted">{label}</p>
    </div>
  );
}

export default StatCard;
