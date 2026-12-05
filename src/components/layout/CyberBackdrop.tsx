export function CyberBackdrop() {
  return (
    <div
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#030712]"
      aria-hidden="true"
    >
      {/* Subtle grid */}
      <div className="cyber-grid-bg absolute inset-0 opacity-70" />

      {/* Top atmospheric blue/cyan radial lighting */}
      <div
        className="absolute -top-40 left-1/2 h-[540px] w-[860px] -translate-x-1/2 rounded-full opacity-35 blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(14,165,233,0.32) 0%, rgba(30,58,138,0.18) 45%, transparent 75%)',
        }}
      />

      {/* Bottom subtle horizon glow */}
      <div
        className="absolute -bottom-48 right-1/4 h-[380px] w-[620px] rounded-full opacity-20 blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(34,211,238,0.28) 0%, transparent 70%)',
        }}
      />
    </div>
  );
}
