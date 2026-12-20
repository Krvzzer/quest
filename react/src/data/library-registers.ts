export type JapaneseRegister = "casual" | "polite";

export interface RegisterVariant {
  japanese: string;
  reading: string;
  meaning?: string;
}

export interface LibraryRegisterEntry {
  japanese: string;
  reading: string;
  casual?: RegisterVariant;
  polite?: RegisterVariant;
  recommendedRegister?: JapaneseRegister;
  registerNote?: string;
}

/**
 * Carefully reviewed register examples keyed by the existing curriculum item IDs.
 * Keep this data in React: the original Japanese engine and curriculum stay untouched.
 */
export const LIBRARY_REGISTER_ENTRIES: Record<string, LibraryRegisterEntry> = {
  "d:おげんきですか？": {
    japanese: "元気ですか？",
    reading: "げんきですか？",
    casual: {
      japanese: "元気？",
      reading: "げんき？",
      meaning: "¿Todo bien? / ¿Cómo estás?",
    },
    polite: {
      japanese: "元気ですか？",
      reading: "げんきですか？",
      meaning: "¿Cómo estás?",
    },
    recommendedRegister: "polite",
    registerNote:
      "Si todavía no hay confianza, la forma amable es una opción más segura. Entre amigos, 元気？ suena más natural.",
  },
  "d:ありがとうございます。": {
    japanese: "ありがとうございます。",
    reading: "ありがとうございます。",
    casual: {
      japanese: "ありがとう。",
      reading: "ありがとう。",
      meaning: "Gracias.",
    },
    polite: {
      japanese: "ありがとうございます。",
      reading: "ありがとうございます。",
      meaning: "Muchas gracias.",
    },
    recommendedRegister: "polite",
    registerNote:
      "ありがとう es cotidiano y natural; ありがとうございます añade cortesía y funciona muy bien en tiendas y con personas que no conocés.",
  },
  "d:おはようございます。": {
    japanese: "おはようございます。",
    reading: "おはようございます。",
    casual: {
      japanese: "おはよう。",
      reading: "おはよう。",
      meaning: "Buen día.",
    },
    polite: {
      japanese: "おはようございます。",
      reading: "おはようございます。",
      meaning: "Buen día.",
    },
    recommendedRegister: "polite",
    registerNote:
      "Con amigos y familia suele bastar おはよう. La forma amable encaja con compañeros, gente que no conocés bien y muchos entornos de trabajo.",
  },
  "w:みず": {
    japanese: "水",
    reading: "みず",
  },
  "w:いえ": { japanese: "家", reading: "いえ" },
  "w:ねこ": { japanese: "猫", reading: "ねこ" },
  "w:いぬ": { japanese: "犬", reading: "いぬ" },
  "w:ほん": { japanese: "本", reading: "ほん" },
  "w:やま": { japanese: "山", reading: "やま" },
  "w:さくら": { japanese: "桜", reading: "さくら" },
  "w:よる": { japanese: "夜", reading: "よる" },
  "w:にほん": { japanese: "日本", reading: "にほん" },
};
