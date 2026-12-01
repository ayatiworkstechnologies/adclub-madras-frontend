/** Torn-paper style section divider. Decorative only. */
export function TornDivider({ fill = 'var(--green)', flip = false }: { fill?: string; flip?: boolean }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 1440 60"
      preserveAspectRatio="none"
      className={`block h-10 w-full md:h-14 ${flip ? 'rotate-180' : ''}`}
    >
      <path
        fill={fill}
        d="M0,30 L40,22 L90,34 L150,20 L210,36 L280,24 L350,38 L420,22 L500,34 L570,20 L650,36 L730,24 L810,38 L890,22 L970,34 L1050,20 L1130,36 L1210,24 L1290,38 L1370,22 L1440,30 L1440,60 L0,60 Z"
      />
    </svg>
  );
}
