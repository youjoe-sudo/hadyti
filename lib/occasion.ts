export type Occasion = 'newyear' | 'birthday';

const PREFIX = 'occasion:';

/** The occasion is kept in the order's custom_entry slot (custom gifts use it for their entry file). */
export function occasionFromEntry(customEntry: string | null | undefined): Occasion {
  const v = (customEntry ?? '').trim();
  return v === `${PREFIX}birthday` ? 'birthday' : 'newyear';
}

export function occasionEntry(occ: Occasion): string {
  return `${PREFIX}${occ === 'birthday' ? 'birthday' : 'newyear'}`;
}

export const OCCASION_COPY: Record<Occasion, { title: string; kicker: string; line: string }> = {
  newyear: { title: 'Happy New Year', kicker: 'a gift for the new year', line: 'سنة جديدة تبدأ بيك' },
  birthday: { title: 'Happy Birthday', kicker: 'a gift for your birthday', line: 'كل سنة وانت طيب' },
};
