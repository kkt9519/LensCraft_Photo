export default function LoadingSpinner({ fullScreen = false, label = 'Loading...' }) {
  const spinner = (
    <div className="flex flex-col items-center justify-center gap-3">
      <div className="w-8 h-8 rounded-full border-2 border-beige-200 border-t-charcoal-900 animate-spin" />
      {label && <p className="text-xs uppercase tracking-[0.18em] text-charcoal-700/70">{label}</p>}
    </div>
  );

  if (fullScreen) {
    return <div className="min-h-screen bg-white flex items-center justify-center">{spinner}</div>;
  }

  return <div className="py-16 flex items-center justify-center">{spinner}</div>;
}
