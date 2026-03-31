import { yandexGpt } from "./yandex-gpt.service";
import { countRussianWords, isInRange, getCorrectionMessage } from "./word-counter.service";
import { config } from "../config";
import { egePrompt } from "../prompts/ege.prompt";
import { oge13_1Prompt } from "../prompts/oge_13_1.prompt";
import { oge13_2Prompt } from "../prompts/oge_13_2.prompt";
import { oge13_3Prompt } from "../prompts/oge_13_3.prompt";
import { itogPrompt } from "../prompts/itog.prompt";

export class EssayGenerator {
  async generate(type: string, sourceText: string | null, topic: string, works: string[]) {
    const typeConfig = config.essayTypes[type as keyof typeof config.essayTypes];
    
    if (!typeConfig) {
      throw new Error(`Unknown essay type: ${type}`);
    }
    
    let prompt = this.buildPrompt(type, sourceText, topic, works);
    let retries = 0;
    let lastContent = "";
    let lastWordCount = 0;
    
    while (retries <= config.maxRetries) {
      const content = await yandexGpt.generate(prompt);
      const wordCount = countRussianWords(content);
      
      if (isInRange(wordCount, typeConfig.targetMin, typeConfig.targetMax)) {
        return { content, wordCount, retries };
      }
      
      if (retries < config.maxRetries) {
        const correction = getCorrectionMessage(wordCount, typeConfig.targetMin, typeConfig.targetMax);
        prompt = `${prompt}\n\nВАЖНО: Предыдущая попытка ${correction} Пожалуйста, исправь.`;
      }
      
      lastContent = content;
      lastWordCount = wordCount;
      retries++;
    }
    
    return { content: lastContent, wordCount: lastWordCount, retries };
  }
  
  private buildPrompt(type: string, sourceText: string | null, topic: string, works: string[]): string {
    switch (type) {
      case "ege":
        return egePrompt(sourceText || "", topic, works);
      case "oge_13_1":
        return oge13_1Prompt(sourceText || "", topic);
      case "oge_13_2":
        return oge13_2Prompt(sourceText || "", topic);
      case "oge_13_3":
        return oge13_3Prompt(sourceText || "", topic, works);
      case "itog":
        return itogPrompt(topic, works);
      default:
        throw new Error(`Unknown essay type: ${type}`);
    }
  }
}

export const essayGeneratorService = new EssayGenerator();