import { Button } from '@/components/ui/Button';
import { OutlineHeading } from '@/components/brand/OutlineHeading';
import { Blob } from '@/components/brand/Blob';

export function Hero() {
  return (
    <section className="section-pad relative overflow-hidden">
      <Blob className="-right-20 top-10 h-[34rem] w-[34rem]" />
      <div className="container-page grid items-center gap-10 md:grid-cols-2">
        <div>
          <h1>
            <OutlineHeading as="span" before="70+" outlined="Years" className="block text-h1" />
            <span className="block">Young, still ahead of the ad game.</span>
          </h1>
          <p className="mt-6 max-w-md font-hand text-tagline">
            Explore everything from Madras roots to modern advertising, disrupt with distinction.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button href="/about">Explore our journey</Button>
            <Button href="/membership" variant="ghost">Join the club</Button>
          </div>
        </div>
        {/* Replace with the approved hero collage (Ripon Building, palms, clapper, logo) */}
        <div className="aspect-[4/3] border-2 border-dashed border-ink bg-cream-dark" aria-hidden />
      </div>
    </section>
  );
}
