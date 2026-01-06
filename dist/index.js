"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
// TODO: Importez GeminiClient et les types nécessaires
const GeminiClient_1 = require("./models/GeminiClient");
const gemini_types_1 = require("./types/gemini.types");
// TODO: Créez une fonction principale async
async function main() {
    // 1. Initialisez le client avec votre clé API
    // const apiKey = "VOTRE_CLE_API"; // À remplacer
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
        throw new Error('Missing GEMINI_API_KEY in environment');
    }
    // 2. Créez une instance de GeminiClient avec le modèle "gemini-2.5-flash-lite"
    const client = new GeminiClient_1.GeminiClient(apiKey, 'gemini-2.5-flash-lite', true);
    // 3. Testez plusieurs requêtes avec différentes configurations
    const requests = [
        client.ask({ prompt: 'Say hello in one sentence.' }),
        client.ask({ prompt: 'Give me 3 catchy project names for a TypeScript Gemini client.', config: { temperature: 0.2, maxOutputTokens: 256 } }),
        client.ask({ prompt: 'Write a short haiku about types.', config: { temperature: 1.0, maxOutputTokens: 128 } }),
    ];
    const results = await Promise.all(requests);
    for (const res of results) {
        if ((0, gemini_types_1.isSuccessResponse)(res)) {
            console.log(res.data);
        }
        else {
            console.error(`Error (${res.code}): ${res.error}`);
        }
    }
    // 4. Affichez les statistiques
    console.log('Stats:', client.getStats());
}
// TODO: Appelez la fonction main
// Votre code ici dans index.ts
main().catch((err) => {
    console.error(err);
    process.exitCode = 1;
});
