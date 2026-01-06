// TODO: Importez les types et utilitaires nécessaires
import https from 'node:https';
import { URL } from 'node:url';
import {
    Statistics,
    RequestOptions,
    ApiResponse,
    model,
    MessageRole,
    SuccessResponse,
} from '../types/gemini.types';
import { validateApiKey, formatPrompt, createDefaultConfig, calculateElapsedTime } from '../utils/validators';

export class GeminiClient {

    private apiKey: string;
    private modelName: string;
    private readonly baseUrl: string;
    private stats: Statistics;

    public debug: boolean;

    constructor(apiKey: string, modelName?: string, debug?: boolean) {
        this.apiKey = apiKey;
        this.modelName = modelName ?? model;
        this.baseUrl = "https://generativelanguage.googleapis.com/v1beta";
        this.stats = {
            totalRequests: 0,
            successfulRequests: 0,
            failedRequests: 0,
            averageResponseTime: 0,
        }
        this.debug = debug || false;
    }

    // Méthodes à implémenter :

    // 1. Méthode privée buildUrl
    // Paramètres : endpoint: string
    // Retour : string
    // Construit l'URL complète avec la clé API
    private buildUrl(endpoint: string): string {
        const normalizedEndpoint = endpoint.replace(/^\/+/, '');
        return `${this.baseUrl}/${normalizedEndpoint}?key=${this.apiKey}`;
    }

    // 2. Méthode publique async ask
    // Paramètres : options: RequestOptions
    // Retour : Promise<ApiResponse>
    // Envoie une requête à l'API Gemini
    // Gère les erreurs et met à jour les statistiques
    public async ask(options: RequestOptions): Promise<ApiResponse> {
        const startTime = Date.now();
        this.stats.totalRequests += 1;

        if (!validateApiKey(this.apiKey)) {
            this.stats.failedRequests += 1;
            const elapsed = calculateElapsedTime(startTime);
            this.stats.averageResponseTime =
                (this.stats.averageResponseTime * (this.stats.totalRequests - 1) + elapsed) / this.stats.totalRequests;
            return { success: false, error: 'Invalid API key', code: 400 };
        }

        const url = this.buildUrl(`models/${this.modelName}:generateContent`);
        const config = options.config ?? createDefaultConfig();
        const prompt = formatPrompt(options.prompt);

        const contents: Array<{ role: 'user' | 'model' | 'system'; parts: Array<{ text: string }> }> = [];
        if (options.history?.length) {
            for (const msg of options.history) {
                const role: 'user' | 'model' | 'system' =
                    msg.role === MessageRole.USER ? 'user' : msg.role === MessageRole.MODEL ? 'model' : 'system';
                contents.push({ role, parts: [{ text: msg.content }] });
            }
        }
        contents.push({ role: 'user', parts: [{ text: prompt }] });

        try {
            const body = JSON.stringify({
                contents,
                generationConfig: config,
            });

            const parsedUrl = new URL(url);
            const responseText = await new Promise<string>((resolve, reject) => {
                const req = https.request(
                    {
                        method: 'POST',
                        hostname: parsedUrl.hostname,
                        path: `${parsedUrl.pathname}${parsedUrl.search}`,
                        headers: {
                            'Content-Type': 'application/json',
                            'Content-Length': Buffer.byteLength(body),
                        },
                    },
                    (res) => {
                        let data = '';
                        res.setEncoding('utf8');
                        res.on('data', (chunk) => (data += chunk));
                        res.on('end', () => {
                            const statusCode = res.statusCode ?? 500;
                            if (statusCode >= 200 && statusCode < 300) return resolve(data);
                            return reject({ statusCode, data });
                        });
                    }
                );
                req.on('error', reject);
                req.write(body);
                req.end();
            });

            const json: any = JSON.parse(responseText);
            const text: string | undefined =
                json?.candidates?.[0]?.content?.parts?.map((p: any) => p?.text).filter(Boolean).join('') ??
                json?.candidates?.[0]?.content?.parts?.[0]?.text;

            const success: SuccessResponse = {
                success: true,
                data: text ?? '',
                metadata: {
                    model: this.modelName,
                    tokensUsed: json?.usageMetadata?.totalTokenCount ?? 0,
                    finishReason: json?.candidates?.[0]?.finishReason,
                },
            };

            this.stats.successfulRequests += 1;
            const elapsed = calculateElapsedTime(startTime);
            this.stats.averageResponseTime =
                (this.stats.averageResponseTime * (this.stats.totalRequests - 1) + elapsed) / this.stats.totalRequests;
            return success;
        } catch (err: any) {
            this.stats.failedRequests += 1;
            const elapsed = calculateElapsedTime(startTime);
            this.stats.averageResponseTime =
                (this.stats.averageResponseTime * (this.stats.totalRequests - 1) + elapsed) / this.stats.totalRequests;

            const code = typeof err?.statusCode === 'number' ? err.statusCode : 500;
            const error =
                typeof err?.data === 'string'
                    ? err.data
                    : err instanceof Error
                      ? err.message
                      : 'Request failed';

            if (this.debug) console.error(err);
            return { success: false, error, code };
        }
    }

    // 3. Méthode publique getStats
    // Retour : Statistics
    // Retourne une copie des statistiques
    public getStats(): Statistics {
        return { ...this.stats };
    }

    // 4. Méthode publique resetStats
    // Retour : void
    // Remet les statistiques à zéro
    public resetStats(): void {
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
    public get modelInfo(): string {
        return `Model: ${this.modelName}`;
    }

}