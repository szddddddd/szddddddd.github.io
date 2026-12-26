export type Locale = 'en' | 'zh';

type Pair = Readonly<Record<Locale, string>>;

export const pagePaths = {
  home: { en: '/', zh: '/zh/' },
  projects: { en: '/projects/', zh: '/zh/projects/' },
  publications: { en: '/publications/', zh: '/zh/publications/' },
  notes: { en: '/notes/', zh: '/zh/notes/' },
  humanities: { en: '/humanities/', zh: '/zh/humanities/' },
  about: { en: '/about/', zh: '/zh/about/' },
  coursework: { en: '/coursework/', zh: '/zh/coursework/' },
} as const satisfies Record<string, Pair>;

export type PageKey = keyof typeof pagePaths;
export type RouteId = Exclude<PageKey, 'coursework'>;

const labels: Record<RouteId, Pair> = {
  home: { en: 'Home', zh: '首页' },
  projects: { en: 'Projects', zh: '项目' },
  publications: { en: 'Reports', zh: '报告' },
  notes: { en: 'Notes', zh: '笔记' },
  humanities: { en: 'Essays', zh: '人文' },
  about: { en: 'About', zh: '关于' },
};

export const primaryRoutes = (Object.keys(labels) as RouteId[]).map(id => ({
  id, label: labels[id], path: pagePaths[id],
}));

export function getPath(locale: Locale, page: PageKey) {
  return pagePaths[page][locale];
}

export function getLocaleFromPath(pathname: string): Locale {
  return /^\/zh(?:\/|$)/.test(pathname) ? 'zh' : 'en';
}

export function getOppositeLocale(locale: Locale): Locale {
  return locale === 'en' ? 'zh' : 'en';
}
