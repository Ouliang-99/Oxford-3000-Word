import oxfordData from './oxford3000.json';
import translationsData from './translations.json';

export interface WordData {
  word: string;
  thai: string;
  phonetic: string;
  example: string;
  exampleThai: string;
  lessonId: number;
}

const thaiTranslations: Record<string, { 
  thai: string; 
  phonetic: string;
  example?: string;
  exampleThai?: string;
}> = translationsData;

const words = oxfordData as string[];
const WORDS_PER_LESSON = 100;

export const getLessons = () => {
  const lessons: WordData[][] = [];
  for (let i = 0; i < words.length; i += WORDS_PER_LESSON) {
    const lessonWords = words.slice(i, i + WORDS_PER_LESSON).map(word => ({
      word,
      thai: thaiTranslations[word]?.thai || `กำลังโหลด (${word})...`,
      phonetic: thaiTranslations[word]?.phonetic || "...",
      example: thaiTranslations[word]?.example || "",
      exampleThai: thaiTranslations[word]?.exampleThai || "",
      lessonId: Math.floor(i / WORDS_PER_LESSON) + 1
    }));
    lessons.push(lessonWords);
  }
  return lessons;
};

export const getLessonById = (id: number) => {
  const index = id - 1;
  const lessons = getLessons();
  return lessons[index] || [];
};

export const getAllWords = () => {
  return words.map((word, i) => ({
    word,
    thai: thaiTranslations[word]?.thai || word,
    phonetic: thaiTranslations[word]?.phonetic || "...",
    example: thaiTranslations[word]?.example || "",
    exampleThai: thaiTranslations[word]?.exampleThai || "",
    lessonId: Math.floor(i / WORDS_PER_LESSON) + 1
  }));
};
