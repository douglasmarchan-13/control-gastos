import { useMoney } from '../hooks/useMoney';

interface Props {
  icon: string;
  color: string;
  title: string;
  subtitle: string;
  amount: number;
  kind: 'expense' | 'income';
  onClick?: () => void;
}

export function TransactionRow({ icon, color, title, subtitle, amount, kind, onClick }: Props) {
  const money = useMoney();
  return (
    <li>
      <button className="tx" onClick={onClick}>
        <span className="tx__icon" style={{ background: `${color}22` }} aria-hidden>
          {icon}
        </span>
        <span className="tx__text">
          <span className="tx__title">{title}</span>
          <span className="tx__subtitle">{subtitle}</span>
        </span>
        <span className={`tx__amount tx__amount--${kind}`}>
          {kind === 'expense' ? '−' : '+'}
          {money(amount)}
        </span>
      </button>
    </li>
  );
}
