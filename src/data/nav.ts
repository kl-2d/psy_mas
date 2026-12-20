export interface NavItem {
  href: string;
  /** Used on the home page so /script.js smooth-scrolls to the local anchor */
  homeHref?: string;
  label: string;
}

// Desktop header navigation (>768px). Dedicated subpages use canonical trailing-slash URLs.
export const navLinks: NavItem[] = [
  { href: '/#problems', homeHref: '#problems', label: 'С чем работаю' },
  { href: '/obo-mne/', label: 'Обо мне' },
  { href: '/ceny/', label: 'Цены' },
  { href: '/voprosy/', label: 'Вопросы' },
];

// Normalize pathnames so aria-current matching works across dev/build trailing-slash variations.
export const normalizePath = (pathname: string): string => {
  const clean = pathname.replace(/\/index\.html$/, '').replace(/\/+$/, '');
  return clean || '/';
};
