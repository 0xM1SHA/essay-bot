import { config } from "../config";

export class YandexGPTService {
  async generate(prompt: string): Promise<string> {
    try {
      const response = await fetch(config.yandexApiUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Api-Key ${config.yandexApiKey}`
        },
        body: JSON.stringify({
          modelUri: `gpt://${config.yandexFolderId}/yandexgpt-lite`,
          completionOptions: {
            stream: false,
            temperature: 0.7,
            maxTokens: 2000
          },
          messages: [
            {
              role: "user",
              text: prompt
            }
          ]
        })
      });
      
      if (!response.ok) {
        throw new Error(`YandexGPT API error: ${response.status}`);
      }
      
      const data = await response.json();
      return data.result?.alternatives?.[0]?.message?.text || "";
    } catch (error) {
      console.error("YandexGPT error:", error);
      throw error;
    }
  }
}

export const yandexGpt = new YandexGPTService();