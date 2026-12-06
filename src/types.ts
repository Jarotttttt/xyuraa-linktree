export type Locale = 'id' | 'en';
export type Localized<T = string> = Record<Locale, T>;

export type SkillCategory = 'web' | 'mobile' | 'languages' | 'automation' | 'bots' | 'system';
export type ProjectCategory = 'web' | 'mobile' | 'automation' | 'bots';
