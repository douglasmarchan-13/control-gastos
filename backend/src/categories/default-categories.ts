import { CategoryKind } from './category.entity';

/** Categorías que se crean automáticamente en cada empresa nueva. */
export const buildDefaultCategories = () => [
  { name: 'Comida', icon: '🛒', color: '#22c55e', kind: CategoryKind.Essential },
  { name: 'Vivienda', icon: '🏠', color: '#3b82f6', kind: CategoryKind.Essential },
  { name: 'Servicios', icon: '💡', color: '#eab308', kind: CategoryKind.Essential },
  { name: 'Transporte', icon: '🚌', color: '#06b6d4', kind: CategoryKind.Essential },
  { name: 'Salud', icon: '💊', color: '#ef4444', kind: CategoryKind.Essential },
  { name: 'Educación', icon: '📚', color: '#8b5cf6', kind: CategoryKind.Essential },
  { name: 'Deudas', icon: '💳', color: '#64748b', kind: CategoryKind.Essential },
  { name: 'Ahorro', icon: '🐷', color: '#10b981', kind: CategoryKind.Essential },
  { name: 'Restaurantes', icon: '🍔', color: '#f97316', kind: CategoryKind.Discretionary },
  { name: 'Ocio', icon: '🎮', color: '#ec4899', kind: CategoryKind.Discretionary },
  { name: 'Compras', icon: '🛍️', color: '#d946ef', kind: CategoryKind.Discretionary },
  { name: 'Suscripciones', icon: '📺', color: '#a855f7', kind: CategoryKind.Discretionary },
  { name: 'Café y snacks', icon: '☕', color: '#a16207', kind: CategoryKind.Discretionary },
  { name: 'Otros', icon: '💸', color: '#94a3b8', kind: CategoryKind.Discretionary },
];
