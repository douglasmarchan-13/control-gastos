import { eachDay, getFortnight, getPreviousFortnight, weekday } from './fortnight.util';

describe('fortnight.util', () => {
  it('detecta la primera quincena', () => {
    expect(getFortnight('2026-12-10')).toMatchObject({
      start: '2026-12-01',
      end: '2026-12-15',
      half: 1,
      totalDays: 15,
    });
  });

  it('detecta la segunda quincena con meses de distinto largo', () => {
    expect(getFortnight('2026-02-20')).toMatchObject({ start: '2026-02-16', end: '2026-02-28', totalDays: 13 });
    expect(getFortnight('2028-02-29')).toMatchObject({ end: '2028-02-29', totalDays: 14 });
    expect(getFortnight('2026-12-31')).toMatchObject({ start: '2026-12-16', end: '2026-12-31', totalDays: 16 });
  });

  it('obtiene la quincena anterior, cruzando año', () => {
    expect(getPreviousFortnight(getFortnight('2026-12-20')).start).toBe('2026-12-01');
    expect(getPreviousFortnight(getFortnight('2027-01-05'))).toMatchObject({
      start: '2026-12-16',
      end: '2026-12-31',
    });
  });

  it('itera días y calcula el día de la semana', () => {
    expect(eachDay('2026-12-30', '2027-01-02')).toEqual([
      '2026-12-30',
      '2026-12-31',
      '2027-01-01',
      '2027-01-02',
    ]);
    expect(weekday('2026-12-25')).toBe(5); // viernes
  });
});
