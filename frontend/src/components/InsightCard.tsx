import { CircleAlert, CircleCheck, Info, TriangleAlert } from 'lucide-react';
import { useMoney } from '../hooks/useMoney';
import type { Insight } from '../types';

const ICONS = {
  danger: CircleAlert,
  warning: TriangleAlert,
  info: Info,
  success: CircleCheck,
};

const LABELS = { danger: 'Alerta', warning: 'Atención', info: 'Consejo', success: 'Bien' };

/** El nivel se comunica con icono + etiqueta + color (nunca solo color). */
export function InsightCard({ insight, compact = false }: { insight: Insight; compact?: boolean }) {
  const money = useMoney();
  const Icon = ICONS[insight.level];
  return (
    <article data-testid={`recomendacion-${insight.id}`} className={`insight insight--${insight.level}${compact ? ' insight--compact' : ''}`}>
      <Icon size={22} className="insight__icon" aria-hidden />
      <div>
        <p className="insight__title">
          <span className="sr-only">{LABELS[insight.level]}: </span>
          {insight.title}
        </p>
        <p className="insight__message">{insight.message}</p>
        {!compact && insight.potentialSavings ? (
          <p className="insight__saving">Ahorro posible: {money(insight.potentialSavings)}</p>
        ) : null}
      </div>
    </article>
  );
}
