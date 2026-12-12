'use client';

import { useEffect } from 'react';

export default function JournalInteractions() {
  useEffect(() => {
    // Each document owns its carousel, dialogs and reader state. Story links
    // use document navigation so the native blue wipe works between routes.
    void import('../lib/journal-browser.mjs');
  }, []);
  return null;
}
