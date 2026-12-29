export function AmbientBackdrop() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#06070a]">
      {/* Subtle warm obsidian radial glow pools */}
      <div
        className="absolute -top-48 left-1/2 h-[640px] w-[1100px] -translate-x-1/2 rounded-full opacity-35 blur-[130px]"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(245, 185, 66, 0.22) 0%, rgba(16, 185, 129, 0.08) 45%, transparent 72%)',
        }}
      />
      <div
        className="absolute top-[38%] -left-40 h-[520px] w-[520px] rounded-full opacity-25 blur-[120px]"
        style={{
          background:
            'radial-gradient(circle, rgba(16, 185, 129, 0.26) 0%, transparent 70%)',
        }}
      />
      <div
        className="absolute bottom-[-160px] right-[-100px] h-[540px] w-[540px] rounded-full opacity-20 blur-[130px]"
        style={{
          background:
            'radial-gradient(circle, rgba(245, 185, 66, 0.22) 0%, transparent 70%)',
        }}
      />

      {/* Dramatic diagonal cinematic light rays */}
      <div
        className="ambient-ray absolute -top-40 left-[12%] h-[920px] w-[220px] origin-top opacity-45 blur-3xl"
        style={{
          background:
            'linear-gradient(180deg, rgba(255, 224, 138, 0.14) 0%, rgba(245, 185, 66, 0.03) 55%, transparent 100%)',
        }}
      />
      <div
        className="ambient-ray-delayed absolute -top-56 right-[14%] h-[980px] w-[280px] origin-top opacity-40 blur-3xl"
        style={{
          background:
            'linear-gradient(180deg, rgba(52, 211, 153, 0.12) 0%, rgba(16, 185, 129, 0.03) 52%, transparent 100%)',
        }}
      />

      {/* Soft cinematic vignette */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 35%, transparent 35%, rgba(3, 4, 6, 0.72) 100%)',
        }}
      />

      {/* Ultra-subtle film grain */}
      <div className="film-grain absolute inset-0" />
    </div>
  );
}
