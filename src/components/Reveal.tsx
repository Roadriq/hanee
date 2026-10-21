import type { ReactNode, ElementType } from 'react';
import { useReveal, type RevealType } from '@/hooks/useReveal';

interface RevealProps {
  type?: RevealType;
  delay?: number;
  className?: string;
  children: ReactNode;
  as?: ElementType;
}

export default function Reveal({
  type = 'up',
  delay = 0,
  className = '',
  children,
  as: Tag = 'div',
}: RevealProps) {
  const { ref, className: revealClass } = useReveal<HTMLElement>(type, delay);
  return (
    <Tag ref={ref} className={`${revealClass} ${className}`}>
      {children}
    </Tag>
  );
}
