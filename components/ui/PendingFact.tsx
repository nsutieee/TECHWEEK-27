import type { ReactNode } from 'react';
import { type Fact, PENDING_LABEL } from '../../content/facts';

interface PendingFactProps<T> {
  readonly fact: Fact<T>;
  readonly render: (value: T) => ReactNode;
}

/** The only way to print a festival fact: confirmed values render, pending ones read "To be announced". */
export function PendingFact<T>({ fact, render }: PendingFactProps<T>) {
  if (fact.status === 'confirmed') return <>{render(fact.value)}</>;
  return <span className="pending-fact">{PENDING_LABEL}</span>;
}
