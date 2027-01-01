import "dotenv/config";
import OpenAI from "openai";


if (!process.env.OPENROUTER_API_KEY) {
    throw new Error("OPENROUTER_API_KEY is missing");
}


export const openRouter = new OpenAI({
    baseURL: "https://openrouter.ai/api/v1",
    apiKey: process.env.OPENROUTER_API_KEY,
    timeout: 30000,
    maxRetries: 1
});


export const model = process.env.OPENROUTER_MODEL || "openrouter/free";