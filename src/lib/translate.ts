type TranslationLanguage = "fr" | "en";

async function translateChunk(
  text: string,
  targetLanguage: TranslationLanguage
): Promise<string> {
  const params = new URLSearchParams({
    q: text,
    langpair: `ht|${targetLanguage}`,
  });

  const response = await fetch(
    `https://api.mymemory.translated.net/get?${params.toString()}`,
    {
      method: "GET",
      cache: "no-store",
    }
  );

  if (!response.ok) {
    throw new Error("Sèvis tradiksyon an pa disponib.");
  }

  const result = await response.json();

  if (
    result.responseStatus !== 200 ||
    !result.responseData?.translatedText
  ) {
    throw new Error(
      result.responseDetails || "Tradiksyon an echwe."
    );
  }

  return result.responseData.translatedText;
}

function splitText(text: string, maxLength = 450): string[] {
  const words = text.match(/\S+\s*/g) || [];
  const chunks: string[] = [];
  let current = "";

  for (const word of words) {
    if (current.length + word.length > maxLength && current) {
      chunks.push(current);
      current = "";
    }

    current += word;
  }

  if (current) {
    chunks.push(current);
  }

  return chunks;
}

export async function translateText(
  text: string,
  targetLanguage: TranslationLanguage
): Promise<string> {
  const cleanText = text.trim();

  if (!cleanText) return "";

  const chunks = splitText(cleanText);
  const translatedChunks: string[] = [];

  for (const chunk of chunks) {
    const translated = await translateChunk(
      chunk,
      targetLanguage
    );

    translatedChunks.push(translated);
  }

  return translatedChunks.join(" ");
}

export async function translateArticle(
  title: string,
  description: string,
  content: string
) {
  const titleFr = await translateText(title, "fr");
  const descriptionFr = await translateText(description, "fr");
  const contentFr = await translateText(content, "fr");

  const titleEn = await translateText(title, "en");
  const descriptionEn = await translateText(description, "en");
  const contentEn = await translateText(content, "en");

  return {
    title_fr: titleFr,
    description_fr: descriptionFr,
    content_fr: contentFr,
    title_en: titleEn,
    description_en: descriptionEn,
    content_en: contentEn,
  };
}