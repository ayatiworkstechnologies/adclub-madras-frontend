import { Button } from '@/components/ui/Button';
import { SectionWrapper } from '@/components/layout/SectionWrapper';

export function MaddysBanner() {
  return (
    <SectionWrapper tone="green">
      <div className="max-w-2xl">
        <h2>
          Where creativity <span className="outline-text" style={{ WebkitTextStroke: '2px #fff' }}>earns</span> recognition.
        </h2>
        <p className="mt-6">
          For over four decades, MADDYs has celebrated excellence in advertising, recognising outstanding creative
          ideas and the talent behind them.
        </p>
        <Button href="/maddys" className="mt-6">Explore MADDYs</Button>
      </div>
    </SectionWrapper>
  );
}
