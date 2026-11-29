// Single place for site-wide facts. Edit here, not in pages.
export const site = {
  name: 'Furqan',
  fullName: 'Muhammad Furqan Sheikh',
  tagline: 'Systems engineer.|Security by design.',
  intro: 'I build low-level, security-minded systems in C, C++ and Python.',
  email: 'furqansh.2oo6@gmail.com',
  github: 'https://github.com/Furqan-2006',
  // Shown on the home page. Keep to three short, true lines; edit when they change.
  currently: [
    { label: 'Lifeline', text: 'All 18 evaluation runs are done. Security experiments and analysis are next.', href: '/projects/lifeline/' },
    { label: 'Nexus', text: 'The headless prototype runs end to end. Closing the open items on its gate is next.', href: '/projects/nexus/' },
    { label: 'FlightOps', text: 'Planned for the winter break: a drone fleet platform in Go, using MAVLink and PX4 simulation.' },
  ] as { label: string; text: string; href?: string }[],
};
