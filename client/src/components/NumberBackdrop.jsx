// Faint tambola numbers behind the page. Purely decorative.
const NUMBERS = [
  [24, '8%', '12%'], [69, '10%', '38%'], [5, '2%', '66%'], [87, '14%', '88%'],
  [41, '84%', '16%'], [94, '88%', '62%'], [16, '76%', '86%'], [30, '93%', '36%'],
];

export default function NumberBackdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden select-none">
      {NUMBERS.map(([n, left, top]) => (
        <span key={n} className="absolute text-3xl font-extrabold text-ink/5" style={{ left, top }}>{n}</span>
      ))}
    </div>
  );
}
