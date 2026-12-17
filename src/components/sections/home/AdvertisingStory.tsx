import { cn } from '@/lib/utils/cn';
import type { StorySections } from '@/types/homepage';
import { AdvertisingDNA } from './AdvertisingDNA';
import { Maddys } from './Maddys';

/**
 * Advertising DNA + MADDYS Recognition as one continuous sheet of paper.
 *
 * Shared layers live here: the `--dp` unit and the stacking context
 * (`isolate`) that lets the green band (rendered by MADDYS at -z-20) and the
 * torn yellow paper (-z-10) sit beneath the content of *both* sections, so
 * there is no rectangular seam between them. The paper itself comes from the
 * page-level `.paper-tile` sheet. `--dp` is one design pixel of the 1440
 * artboard, used by both sections at >=1024px. When only one of the two is
 * published, the shared green artwork is cut off at the edge of the story.
 */
export function AdvertisingStory({ content }: { content: StorySections }) {
  const { advertisingDna, maddys, decorativeAssets } = content;
  return (
    <div className={cn('@container relative isolate', advertisingDna && maddys ? 'overflow-x-clip' : 'overflow-clip')}>
      <div className="[--dp:calc(min(100cqw,1440px)/1440)]">
        {advertisingDna && <AdvertisingDNA content={advertisingDna} />}
        {maddys && <Maddys content={maddys} greenBand={decorativeAssets.greenBand} />}
      </div>
    </div>
  );
}
