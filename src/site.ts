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
    { label: 'Mashq', text: 'Version 1 turns maths textbook pages into checked worksheets. A hosted version is next.', href: '/projects/mashq/' },
    { label: 'TRACE', text: 'The local assistant answers questions about code and fixes failing tests. The last checks before v1.0 are next.', href: '/projects/trace/' },
    { label: 'FlightOps', text: 'Planned for the winter break: a drone fleet platform in Go, using MAVLink and PX4 simulation.' },
  ] as { label: string; text: string; href?: string }[],
};
