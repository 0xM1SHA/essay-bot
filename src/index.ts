import Fastify from "fastify";
import { initDb } from "./db";
import { startBot } from "./bot";

const fastify = Fastify({ logger: true });

fastify.get("/health", async () => {
  return { status: "ok", timestamp: new Date().toISOString() };
});

async function main() {
  try {
    console.log("🚀 Starting application...");
    
    await initDb();
    console.log("✅ Database initialized");
    
    // Запускаем бот БЕЗ await (асинхронно)
    startBot().catch(err => console.error("Bot error:", err));
    console.log("✅ Bot started");
    
    const port = Number(process.env.PORT) || 8301;
    await fastify.listen({ port, host: "0.0.0.0" });
    
    console.log(`🚀 Server running on port ${port}`);
  } catch (error) {
    console.error("❌ Failed to start:", error);
    process.exit(1);
  }
}

main();