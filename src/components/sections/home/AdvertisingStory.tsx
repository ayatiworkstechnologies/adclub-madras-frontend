import type { AdvertisingStoryContent } from '@/types/homepage';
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
 * artboard, used by both sections at >=1024px.
 */
export function AdvertisingStory({ content }: { content: AdvertisingStoryContent }) {
  return (
    <div className="@container relative isolate overflow-x-clip">
      <div className="[--dp:calc(min(100cqw,1440px)/1440)]">
        <AdvertisingDNA content={content.advertisingDna} />
        <Maddys content={content.maddys} greenBand={content.decorativeAssets.greenBand} />
      </div>
    </div>
  );
}
