import { existsSync } from 'node:fs';
import { url } from './lib-url';

/** Link to the résumé, or null until public/resume.pdf exists. Checked at build time. */
export const resumeHref: string | null = existsSync('public/resume.pdf') ? url('/resume.pdf') : null;
