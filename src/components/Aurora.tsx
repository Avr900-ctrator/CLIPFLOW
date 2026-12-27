export default function Aurora() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div
        className="aurora-blob animate-aurora"
        style={{
          width: '45rem',
          height: '45rem',
          top: '-20%',
          left: '-10%',
          background: 'radial-gradient(circle, rgba(124,58,237,0.35), transparent 70%)',
        }}
      />
      <div
        className="aurora-blob animate-aurora"
        style={{
          width: '40rem',
          height: '40rem',
          top: '10%',
          right: '-15%',
          background: 'radial-gradient(circle, rgba(79,70,229,0.3), transparent 70%)',
          animationDelay: '-7s',
        }}
      />
      <div
        className="aurora-blob animate-aurora"
        style={{
          width: '35rem',
          height: '35rem',
          bottom: '-25%',
          left: '30%',
          background: 'radial-gradient(circle, rgba(6,182,212,0.22), transparent 70%)',
          animationDelay: '-14s',
        }}
      />
    </div>
  );
}
