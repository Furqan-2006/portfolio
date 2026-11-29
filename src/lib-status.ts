/** Display text for each project status. The allowed values are set in content.config.ts. */
export const statuses = {
  running: { label: 'running', hint: 'Works end to end today' },
  measured: { label: 'measured', hint: 'Evaluated, with recorded results' },
  'design-complete': { label: 'design complete', hint: 'Specified and reviewed; implementation not finished' },
  'in-progress': { label: 'in progress', hint: 'Being built' },
} as const;

export type Status = keyof typeof statuses;
