
export interface PinyinPair {
  char: string;
  pinyin: string;
}

export interface PinyinPro {
  pinyin: (text: string, options?: any) => string | string[];
}

declare global {
  interface Window {
    pinyinPro: PinyinPro;
  }
}
