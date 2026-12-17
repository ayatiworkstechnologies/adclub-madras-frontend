'use client';

import { useEffect, useEffectEvent, useRef } from 'react';

/**
 * Runs when the user comes back to a page Next.js kept alive in the background.
 * Its state is as they left it, so anything loaded from the server may be old.
 */
export function useOnReturn(refresh: () => void) {
  const shownBefore = useRef(false);
  const onReturn = useEffectEvent(refresh);
  useEffect(() => {
    if (shownBefore.current) onReturn();
    shownBefore.current = true;
  }, []);
}
