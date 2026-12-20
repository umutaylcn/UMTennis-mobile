// Native textTransform can follow Android's locale instead of the selected language.
export function uppercase(text: string, language: string) {
  return (language === "tr" ? text.replace(/i/g, "İ") : text).toUpperCase();
}
