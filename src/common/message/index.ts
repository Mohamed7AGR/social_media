import { arMessage } from "./ar";
import { enMessage } from "./en";
import { langEnum } from "../enum";

const messages = {
  [langEnum.ARABIC]: arMessage,
  [langEnum.ENGLISH]: enMessage,
};

export const getMessage = (lang: langEnum, key: string, params: Record<string, string> = {}) => {
  const dict = messages[lang] || messages[langEnum.ENGLISH];
  let text = dict?.[key as keyof typeof dict] || messages[langEnum.ENGLISH]?.[key as keyof typeof messages[langEnum.ENGLISH]] || key;

  Object.entries(params).forEach(([k, v]) => {
    text = text.replaceAll(`{{${k}}}`, String(v));
  });
  return text;
};