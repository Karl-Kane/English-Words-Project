/**
 * Сборка server/data/cefr-words.json из открытых источников:
 *
 *  1. Oxford 3000/5000 (CEFR-уровень + IPA + часть речи):
 *     https://raw.githubusercontent.com/tyypgzl/Oxford-5000-words/main/full-word.json
 *  2. FreeDict eng-rus (русские переводы, данные Викисловаря, свободная лицензия):
 *     https://download.freedict.org/dictionaries/eng-rus/2025.11.23/freedict-eng-rus-2025.11.23.src.tar.xz
 *     (распаковать, нужен файл eng-rus.tei)
 *  3. server/data/c2-extra.json — курируемый вручную список C2
 *     (в Oxford-датасете уровня C2 нет).
 *
 * Запуск:
 *   node scripts/build-dictionary.mjs <path-to-oxford.json> <path-to-eng-rus.tei>
 */
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_PATH = path.join(__dirname, '../data/cefr-words.json');
const C2_EXTRA_PATH = path.join(__dirname, '../data/c2-extra.json');

const MAX_PER_LEVEL = 500;
const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

const [oxfordPath, teiPath] = process.argv.slice(2);
if (!oxfordPath || !teiPath) {
  console.error('Usage: node scripts/build-dictionary.mjs <oxford.json> <eng-rus.tei>');
  process.exit(1);
}

// Часть речи Oxford → тег <pos> во FreeDict (для точного матчинга перевода)
const POS_MAP = {
  noun: 'n',
  verb: 'v',
  adjective: 'adj',
  adverb: 'adv',
  preposition: 'prep',
  conjunction: 'conj',
  pronoun: 'pron',
  exclamation: 'interj',
  determiner: 'det',
  number: 'num',
  'modal verb': 'v',
  'auxiliary verb': 'v',
};

// ---------- 1. Парсим TEI: word(+pos) -> перевод ----------
console.log('Parsing FreeDict TEI...');
const tei = readFileSync(teiPath, 'utf8');
const translations = new Map();

const entryRe = /<entry>([\s\S]*?)<\/entry>/g;
let entryMatch;
let teiEntries = 0;
while ((entryMatch = entryRe.exec(tei)) !== null) {
  const block = entryMatch[1];
  const orth = /<orth>([^<]+)<\/orth>/.exec(block)?.[1]?.trim().toLowerCase();
  if (!orth) continue;
  const pos = /<pos>([^<]+)<\/pos>/.exec(block)?.[1]?.trim() ?? '';

  const quotes = [];
  const quoteRe = /<quote>([^<]+)<\/quote>/g;
  let q;
  while ((q = quoteRe.exec(block)) !== null && quotes.length < 4) {
    // Убираем знаки ударения (combining acute) — в UI они выглядят шумно
    const t = q[1].normalize('NFC').replace(/́/g, '').trim();
    if (t && t.length <= 40 && !quotes.includes(t)) quotes.push(t);
  }
  if (quotes.length === 0) continue;

  const translation = quotes.slice(0, 3).join(', ');
  teiEntries++;
  if (!translations.has(`${orth}|${pos}`)) translations.set(`${orth}|${pos}`, translation);
  if (!translations.has(orth)) translations.set(orth, translation);
}
console.log(`  TEI entries with translations: ${teiEntries}`);

// ---------- 2. Oxford: слово -> уровень/IPA/pos (дедуп по слову) ----------
console.log('Parsing Oxford wordlist...');
const oxford = JSON.parse(readFileSync(oxfordPath, 'utf8'));
const levelRank = Object.fromEntries(LEVELS.map((l, i) => [l, i]));
const byWord = new Map();

for (const row of oxford) {
  const v = row?.value;
  if (!v?.word || !v?.level) continue;
  const level = String(v.level).toUpperCase();
  if (!(level in levelRank)) continue;
  const ipa = v.phonetics?.uk || v.phonetics?.us;
  if (!ipa) continue;

  const word = v.word.trim().toLowerCase();
  const prev = byWord.get(word);
  // Слово может входить в список несколько раз (noun/verb) — берём самый ранний уровень
  if (!prev || levelRank[level] < levelRank[prev.level]) {
    byWord.set(word, { word, level, ipa, pos: v.type ?? null });
  }
}
console.log(`  Unique Oxford words: ${byWord.size}`);

// ---------- 3. Соединяем, считаем покрытие ----------
const perLevel = Object.fromEntries(LEVELS.map((l) => [l, []]));
let missing = 0;
for (const e of byWord.values()) {
  const fdPos = POS_MAP[e.pos] ?? '';
  const translation = translations.get(`${e.word}|${fdPos}`) ?? translations.get(e.word);
  if (!translation) {
    missing++;
    continue;
  }
  perLevel[e.level].push({
    word: e.word,
    transcription: e.ipa,
    translation,
    level: e.level,
    partOfSpeech: e.pos,
  });
}
console.log(`  Words without RU translation (skipped): ${missing}`);

// ---------- 4. Подмешиваем курируемый C2 ----------
const c2extra = JSON.parse(readFileSync(C2_EXTRA_PATH, 'utf8'));
for (const e of c2extra) {
  if (!perLevel.C2.some((x) => x.word === e.word)) perLevel.C2.push(e);
}

// ---------- 5. Сэмплируем до MAX_PER_LEVEL и пишем результат ----------
const result = [];
for (const level of LEVELS) {
  let list = perLevel[level].sort((a, b) => a.word.localeCompare(b.word));
  if (list.length > MAX_PER_LEVEL) {
    // Равномерная выборка по алфавитному списку — без перекоса в букву "a"
    const sampled = [];
    for (let i = 0; i < MAX_PER_LEVEL; i++) {
      sampled.push(list[Math.floor((i * list.length) / MAX_PER_LEVEL)]);
    }
    list = sampled;
  }
  console.log(`  ${level}: ${list.length} words`);
  result.push(...list);
}

writeFileSync(OUT_PATH, JSON.stringify(result, null, 1) + '\n', 'utf8');
console.log(`Done. Total ${result.length} words -> ${path.relative(process.cwd(), OUT_PATH)}`);
