import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PrismaClient, type CefrLevel } from '@prisma/client';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const prisma = new PrismaClient();

interface WordRow {
  word: string;
  transcription: string;
  translation: string;
  level: CefrLevel;
  partOfSpeech?: string;
}

async function main() {
  const dataPath = path.resolve(__dirname, '../data/cefr-words.json');
  const raw = await readFile(dataPath, 'utf-8');
  const rows = JSON.parse(raw) as WordRow[];

  console.log(`Seeding ${rows.length} words...`);

  let processed = 0;
  for (const row of rows) {
    const data = {
      transcription: row.transcription,
      translation: row.translation,
      level: row.level,
      partOfSpeech: row.partOfSpeech ?? null,
    };
    await prisma.word.upsert({
      where: { word: row.word },
      update: data,
      create: { word: row.word, ...data },
    });
    processed++;
    if (processed % 500 === 0) console.log(`  ${processed}/${rows.length}...`);
  }

  console.log(`Seed complete: ${processed} words upserted.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
