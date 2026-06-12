import styles from './Loader.module.scss';

interface LoaderProps {
  fullscreen?: boolean;
}

export function Loader({ fullscreen = false }: LoaderProps) {
  const spinner = <span className={styles.spinner} role="status" aria-label="Загрузка" />;

  if (fullscreen) {
    return <div className={styles.fullscreen}>{spinner}</div>;
  }
  return spinner;
}
