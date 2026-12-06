import { describe, expect, it } from 'vitest';
import { PROJECTS } from './projects';
import { SKILL_GROUP_ORDER, SKILL_TABS, SKILLS_DATA } from './skills';

describe('SKILLS_DATA', () => {
  it('id unik', () => expect(new Set(SKILLS_DATA.map((s) => s.id)).size).toBe(SKILLS_DATA.length));
  it('tiap skill punya kategori valid dan teks di kedua bahasa', () => {
    for (const s of SKILLS_DATA) {
      expect(s.categories.length).toBeGreaterThan(0);
      for (const c of s.categories) expect(SKILL_GROUP_ORDER.includes(c)).toBe(true);
      expect(s.summary.id.length).toBeGreaterThan(0);
      expect(s.summary.en.length).toBeGreaterThan(0);
      expect(s.useCases.id.length).toBeGreaterThan(0);
      expect(s.useCases.en.length).toBe(s.useCases.id.length);
    }
  });
  it('tiap grup kategori punya minimal satu skill', () => {
    for (const g of SKILL_GROUP_ORDER) expect(SKILLS_DATA.some((s) => s.categories.includes(g))).toBe(true);
  });
  it('tab mencakup semua grup + "all"', () => expect(SKILL_TABS.length).toBe(SKILL_GROUP_ORDER.length + 1));
});

describe('PROJECTS', () => {
  it('id unik', () => expect(new Set(PROJECTS.map((p) => p.id)).size).toBe(PROJECTS.length));
});
