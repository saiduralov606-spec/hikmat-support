// Foydalanuvchi sozlamalari (faqat shu qurilmada). Saqlash ishlamasa — standart qiymat.

const TEXT_SCALE_KEY = 'hikmat.textScale';
export const TEXT_SCALES = Object.freeze([1, 1.125, 1.25]);

export function createPrefs(storage) {
  const read = () => {
    try {
      const value = Number(storage && storage.getItem(TEXT_SCALE_KEY));
      return TEXT_SCALES.includes(value) ? value : 1;
    } catch {
      return 1;
    }
  };
  let textScale = read();
  return {
    get textScale() { return textScale; },
    setTextScale(value) {
      if (!TEXT_SCALES.includes(value)) return false;
      textScale = value;
      try { if (storage) storage.setItem(TEXT_SCALE_KEY, String(value)); } catch { /* saqlab bo'lmasa ham ishlaydi */ }
      return true;
    },
  };
}
