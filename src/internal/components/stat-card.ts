import { createElement } from 'react';
import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import { withClass } from './with-class';

export type StatCardTone = 'brand' | 'info' | 'success' | 'warning' | 'danger' | 'neutral';

export type StatCardProps = Omit<ComponentPropsWithoutRef<'div'>, 'children'> & {
  /** Primary metric value, formatted with tabular numerals. */
  value: ReactNode;
  /** Concise metric title shown below the value. */
  label: ReactNode;
  /** Optional supporting context line. */
  description?: ReactNode;
  /** Left accent stripe role. Default `'brand'`. */
  tone?: StatCardTone;
};

/** Governed KPI / statistical summary tile with a subtle semantic accent bar and tabular numerals. */
export function StatCard({
  value,
  label,
  description,
  tone = 'brand',
  className,
  ...props
}: StatCardProps) {
  return createElement('div', {
    ...props,
    className: withClass('nidec-ui-stat-card', className),
    'data-tone': tone,
  },
  createElement('div', { className: 'nidec-ui-stat-card__value' }, value),
  createElement('div', { className: 'nidec-ui-stat-card__label' }, label),
  description === undefined ? null : createElement('div', { className: 'nidec-ui-stat-card__description' }, description));
}
