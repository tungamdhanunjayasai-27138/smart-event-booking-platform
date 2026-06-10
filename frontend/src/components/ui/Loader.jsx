function Loader({ message = "Loading..." }) {
  return (
    <div className="page-shell flex min-h-[55vh] flex-col items-center justify-center py-20 text-center">
      <div className="relative h-16 w-16">
        <div className="absolute inset-0 rounded-full border-2 border-white/10" />
        <div className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-accent" />
        <div className="absolute inset-4 rounded-full bg-accent/20 blur-md" />
      </div>
      <p className="mt-5 text-sm font-semibold text-muted">{message}</p>
    </div>
  );
}

export default Loader;
