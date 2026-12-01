import { cn } from '@/lib/utils/cn';

/** Organic background shape used behind illustrations. Decorative only. */
export function Blob({ className, color = 'var(--yellow)' }: { className?: string; color?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 200 200"
      className={cn('pointer-events-none absolute -z-10', className)}
    >
      <path
        fill={color}
        d="M44.7,-58.4C57.4,-48.2,66.6,-33.4,70.5,-17.1C74.4,-0.8,73,17,64.6,30.4C56.2,43.8,40.8,52.8,24.7,59.4C8.6,66,-8.2,70.2,-23.7,66.1C-39.2,62,-53.4,49.6,-61.6,34.2C-69.8,18.8,-72,0.4,-67.2,-15.4C-62.4,-31.2,-50.6,-44.4,-37.3,-54.5C-24,-64.6,-12,-71.6,2.1,-74C16.2,-76.4,32,-68.6,44.7,-58.4Z"
        transform="translate(100 100)"
      />
    </svg>
  );
}
