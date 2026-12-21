import { z } from 'zod';

// Zod tests whether `new Function` works, to compile faster checks. The site's Content
// Security Policy forbids eval, so in the browser that test is reported as a policy
// violation. The forms are small: check them without it.
z.config({ jitless: true });

export { z };
