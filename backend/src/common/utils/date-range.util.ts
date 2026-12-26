import { Between, LessThanOrEqual, MoreThanOrEqual } from 'typeorm';
import { DateRangeQueryDto } from '../dto/date-range-query.dto';

/** Convierte un rango opcional from/to en un operador de TypeORM para columnas DATE. */
export function dateRangeWhere({ from, to }: DateRangeQueryDto) {
  if (from && to) return Between(from, to);
  if (from) return MoreThanOrEqual(from);
  if (to) return LessThanOrEqual(to);
  return undefined;
}
