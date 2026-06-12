import type { Word } from '@/types';

import styles from './WordCard.module.scss';

interface WordCardProps {
  word: Word;
}

export function WordCard({ word }: WordCardProps) {
  return (
    <article className={styles.card}>
      <div className={styles.head}>
        <h3 className={styles.word}>{word.word}</h3>
        {word.partOfSpeech && <span className={styles.pos}>{word.partOfSpeech}</span>}
      </div>
      <p className={styles.transcription}>{word.transcription}</p>
      <p className={styles.translation}>{word.translation}</p>
    </article>
  );
}
