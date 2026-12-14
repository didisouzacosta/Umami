import { useMessages } from '@/components/hooks';
import styles from './Empty.module.css';

export interface EmptyProps {
  message?: string;
}

export function Empty({ message }: EmptyProps) {
  const { t, messages } = useMessages();

  return <div className={styles.compact}>{message || t(messages.noDataAvailable)}</div>;
}
