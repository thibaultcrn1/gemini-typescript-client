"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.GeminiClient = void 0;
// TODO: Importez les types et utilitaires nécessaires
const node_https_1 = __importDefault(require("node:https"));
const node_url_1 = require("node:url");
const gemini_types_1 = require("../types/gemini.types");
const validators_1 = require("../utils/validators");
class GeminiClient {
    constructor(apiKey, modelName, debug) {
        this.apiKey = apiKey;
        this.modelName = modelName ?? gemini_types_1.model;
        this.baseUrl = "https://generativelanguage.googleapis.com/v1beta";
        this.stats = {
            totalRequests: 0,
            successfulRequests: 0,
            failedRequests: 0,
            averageResponseTime: 0,
        };
        this.debug = debug || false;
    }
    // Méthodes à implémenter :
    // 1. Méthode privée buildUrl
    // Paramètres : endpoint: string
    // Retour : string
    // Construit l'URL complète avec la clé API
    buildUrl(endpoint) {
        const normalizedEndpoint = endpoint.replace(/^\/+/, '');
        return `${this.baseUrl}/${normalizedEndpoint}?key=${this.apiKey}`;
    }
    // 2. Méthode publique async ask
    // Paramètres : options: RequestOptions
    // Retour : Promise<ApiResponse>
    // Envoie une requête à l'API Gemini
    // Gère les erreurs et met à jour les statistiques
    async ask(options) {
        const startTime = Date.now();
        this.stats.totalRequests += 1;
        if (!(0, validators_1.validateApiKey)(this.apiKey)) {
            this.stats.failedRequests += 1;
            const elapsed = (0, validators_1.calculateElapsedTime)(startTime);
            this.stats.averageResponseTime =
                (this.stats.averageResponseTime * (this.stats.totalRequests - 1) + elapsed) / this.stats.totalRequests;
            return { success: false, error: 'Invalid API key', code: 400 };
        }
        const url = this.buildUrl(`models/${this.modelName}:generateContent`);
        const config = options.config ?? (0, validators_1.createDefaultConfig)();
        const prompt = (0, validators_1.formatPrompt)(options.prompt);
        const contents = [];
        if (options.history?.length) {
            for (const msg of options.history) {
                const role = msg.role === gemini_types_1.MessageRole.USER ? 'user' : msg.role === gemini_types_1.MessageRole.MODEL ? 'model' : 'system';
                contents.push({ role, parts: [{ text: msg.content }] });
            }
        }
        contents.push({ role: 'user', parts: [{ text: prompt }] });
        try {
            const body = JSON.stringify({
                contents,
                generationConfig: config,
            });
            const parsedUrl = new node_url_1.URL(url);
            const responseText = await new Promise((resolve, reject) => {
                const req = node_https_1.default.request({
                    method: 'POST',
                    hostname: parsedUrl.hostname,
                    path: `${parsedUrl.pathname}${parsedUrl.search}`,
                    headers: {
                        'Content-Type': 'application/json',
                        'Content-Length': Buffer.byteLength(body),
                    },
                }, (res) => {
                    let data = '';
                    res.setEncoding('utf8');
                    res.on('data', (chunk) => (data += chunk));
                    res.on('end', () => {
                        const statusCode = res.statusCode ?? 500;
                        if (statusCode >= 200 && statusCode < 300)
                            return resolve(data);
                        return reject({ statusCode, data });
                    });
                });
                req.on('error', reject);
                req.write(body);
                req.end();
            });
            const json = JSON.parse(responseText);
            const text = json?.candidates?.[0]?.content?.parts?.map((p) => p?.text).filter(Boolean).join('') ??
                json?.candidates?.[0]?.content?.parts?.[0]?.text;
            const success = {
                success: true,
                data: text ?? '',
                metadata: {
                    model: this.modelName,
                    tokensUsed: json?.usageMetadata?.totalTokenCount ?? 0,
                    finishReason: json?.candidates?.[0]?.finishReason,
                },
            };
            this.stats.successfulRequests += 1;
            const elapsed = (0, validators_1.calculateElapsedTime)(startTime);
            this.stats.averageResponseTime =
                (this.stats.averageResponseTime * (this.stats.totalRequests - 1) + elapsed) / this.stats.totalRequests;
            return success;
        }
        catch (err) {
            this.stats.failedRequests += 1;
            const elapsed = (0, validators_1.calculateElapsedTime)(startTime);
            this.stats.averageResponseTime =
                (this.stats.averageResponseTime * (this.stats.totalRequests - 1) + elapsed) / this.stats.totalRequests;
            const code = typeof err?.statusCode === 'number' ? err.statusCode : 500;
            const error = typeof err?.data === 'string'
                ? err.data
                : err instanceof Error
                    ? err.message
                    : 'Request failed';
            if (this.debug)
                console.error(err);
            return { success: false, error, code };
        }
    }
    // 3. Méthode publique getStats
    // Retour : Statistics
    // Retourne une copie des statistiques
    getStats() {
        return { ...this.stats };
    }
    // 4. Méthode publique resetStats
    // Retour : void
    // Remet les statistiques à zéro
    resetStats() {
        this.stats = {
            totalRequests: 0,
            successfulRequests: 0,
            failedRequests: 0,
            averageResponseTime: 0,
        };
    }
    // 5. Getter modelInfo
    // Retour : string
    // Retourne "Model: {modelName}"
    get modelInfo() {
        return `Model: ${this.modelName}`;
    }
}
exports.GeminiClient = GeminiClient;
