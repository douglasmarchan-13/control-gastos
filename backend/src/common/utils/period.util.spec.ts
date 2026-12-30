import { countDays, fortnightPeriod, monthPeriod, previousPeriod, rangePeriod } from './period.util';

describe('period.util', () => {
  it('arma el mes completo y el anterior, cruzando año', () => {
    expect(monthPeriod('2028-02-10')).toMatchObject({ start: '2028-02-01', end: '2028-02-29', totalDays: 29 });
    const january = monthPeriod('2027-01-31');
    expect(january).toMatchObject({ label: 'enero 2027', half: null });
    expect(previousPeriod(january)).toMatchObject({ start: '2026-12-01', end: '2026-12-31' });
  });

  it('arma la quincena y la anterior', () => {
    const f = fortnightPeriod('2026-12-20');
    expect(f).toMatchObject({ half: 2, label: '2da quincena de diciembre 2026', totalDays: 16 });
    expect(previousPeriod(f)).toMatchObject({ start: '2026-12-01', end: '2026-12-15', half: 1 });
  });

  it('compara un rango con los mismos días anteriores', () => {
    const r = rangePeriod('2026-12-28', '2027-01-03');
    expect(r).toMatchObject({ totalDays: 7, label: '28 dic 2026 – 3 ene 2027' });
    expect(previousPeriod(r)).toMatchObject({ start: '2026-12-21', end: '2026-12-27', label: '21 dic – 27 dic 2026' });
  });

  it('cuenta los días incluyendo ambos extremos', () => {
    expect(countDays('2026-12-01', '2026-12-01')).toBe(1);
    expect(countDays('2026-12-02', '2026-12-01')).toBe(0);
  });
});
