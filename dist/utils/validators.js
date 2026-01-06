"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.calculateElapsedTime = void 0;
exports.validateApiKey = validateApiKey;
exports.formatPrompt = formatPrompt;
exports.createDefaultConfig = createDefaultConfig;
exports.logMessages = logMessages;
exports.isMessage = isMessage;
exports.isErrorResponse = isErrorResponse;
exports.isMessageArray = isMessageArray;
exports.isUserMessage = isUserMessage;
exports.getProperty = getProperty;
exports.isStatKey = isStatKey;
exports.updateStat = updateStat;
// TODO: Importez les types nécessaires depuis gemini.types.ts
const gemini_types_1 = require("../types/gemini.types");
// TODO: Créez une fonction qui valide une clé API
// Nom : validateApiKey
// Paramètres : apiKey: string
// Retour : boolean
// La clé doit commencer par "AI" et faire au moins 20 caractères
// Votre code ici
function validateApiKey(apiKey) {
    const apiKeyPatern = /^AI.{18,}$/;
    return apiKeyPatern.test(apiKey);
}
// TODO: Créez une fonction qui formate un prompt
// Nom : formatPrompt
// Paramètres : prompt: string, maxLength?: number (défaut 1000)
// Retour : string
// Coupe le prompt si trop long et ajoute "..."
// Votre code ici
function formatPrompt(prompt, maxLength = 1000) {
    if (prompt.length > maxLength) {
        return prompt.slice(0, maxLength) + "...";
    }
    return prompt;
}
// TODO: Créez une fonction avec paramètres par défaut
// Nom : createDefaultConfig
// Paramètres : temperature?: number, maxTokens?: number
// Retour : GenerationConfig
// Valeurs par défaut : temperature = 0.7, maxTokens = 2048
// Votre code ici
function createDefaultConfig(temperature = 0.7, maxTokens = 2048) {
    return { temperature, maxOutputTokens: maxTokens };
}
// TODO: Créez une fonction fléchée qui calcule le temps écoulé
// Nom : calculateElapsedTime
// Paramètres : startTime: number
// Retour : number (en millisecondes)
// Votre code ici
const calculateElapsedTime = (startTime) => {
    return Date.now() - startTime;
};
exports.calculateElapsedTime = calculateElapsedTime;
// TODO: Créez une fonction avec rest parameters
// Nom : logMessages
// Paramètres : prefix: string, ...messages: string[]
// Retour : void
// Affiche chaque message avec le préfixe
// Votre code ici
function logMessages(prefix, ...messages) {
    messages.forEach(msg => {
        console.log(`${prefix}: ${msg}`);
    });
}
// TODO: Créez un type guard pour vérifier si une valeur est un Message
// Nom : isMessage
// Paramètre : value: unknown
// Retour : value is Message
// Vérifie la présence de role, content et timestamp
// Votre code ici
function isMessage(value) {
    if (typeof value !== "object" || value === null)
        return false;
    const v = value;
    const role = v.role;
    const hasValidRole = role === gemini_types_1.MessageRole.USER || role === gemini_types_1.MessageRole.MODEL || role === gemini_types_1.MessageRole.SYSTEM;
    return (hasValidRole &&
        typeof v.content === "string" &&
        typeof v.timestamp === "number" &&
        Number.isFinite(v.timestamp));
}
// TODO: Créez un type guard pour vérifier si c'est une ErrorResponse
// Nom : isErrorResponse
// Paramètre : response: ApiResponse
// Retour : response is ErrorResponse
// Vérifie success === false
// Votre code ici
function isErrorResponse(response) {
    return response.success === false;
}
// TODO: Créez un type guard pour vérifier un tableau de messages
// Nom : isMessageArray
// Paramètre : value: unknown
// Retour : value is Message[]
// Vérifie que c'est un tableau et que chaque élément est un Message
// Votre code ici
function isMessageArray(value) {
    return Array.isArray(value) && value.every(isMessage);
}
// TODO: Créez un type guard pour différencier les types de MessageRole
// Nom : isUserMessage
// Paramètre : message: Message
// Retour : boolean
// Vérifie si role === MessageRole.USER
// Votre code ici
function isUserMessage(message) {
    return message.role === gemini_types_1.MessageRole.USER;
}
// TODO: Créez une fonction générique qui récupère une propriété d'un objet
// Nom : getProperty
// Type générique : T, K extends keyof T
// Paramètres : obj: T, key: K
// Retour : T[K]
// Votre code ici
function getProperty(obj, key) {
    return obj[key];
}
const STAT_KEYS = ["totalRequests", "successfulRequests", "failedRequests", "averageResponseTime"];
// TODO: Créez une fonction qui vérifie si une clé existe dans Statistics
// Nom : isStatKey
// Paramètre : key: string
// Retour : key is keyof Statistics
// Votre code ici
function isStatKey(key) {
    return STAT_KEYS.includes(key);
}
// TODO: Créez une fonction qui met à jour une propriété des statistiques
// Nom : updateStat
// Type générique : K extends keyof Statistics
// Paramètres : stats: Statistics, key: K, value: Statistics[K]
// Retour : Statistics
// Retourne un nouvel objet avec la propriété mise à jour
// Votre code ici
function updateStat(stats, key, value) {
    return { ...stats, [key]: value };
}
