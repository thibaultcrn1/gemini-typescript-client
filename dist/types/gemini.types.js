"use strict";
// TODO: Définissez les types suivants avec des annotations explicites
Object.defineProperty(exports, "__esModule", { value: true });
exports.TempLevel = exports.MessageRole = exports.model = void 0;
exports.isSuccessResponse = isSuccessResponse;
// 2. Type pour le nom du modèle avec inférence
// Initialisez une variable avec "gemini-2.5-flash-lite"
// Votre code ici
exports.model = "gemini-2.5-flash-lite";
// 4. Export des types
// TODO: Créez un enum pour les rôles de messages
// Valeurs possibles : USER, MODEL, SYSTEM
// Votre code ici
var MessageRole;
(function (MessageRole) {
    MessageRole["USER"] = "USER";
    MessageRole["MODEL"] = "MODEL";
    MessageRole["SYSTEM"] = "SYSTEM";
})(MessageRole || (exports.MessageRole = MessageRole = {}));
// TODO: Créez un enum pour les niveaux de température
// LOW = 0.2, MEDIUM = 0.7, HIGH = 1.0
// Votre code ici
var TempLevel;
(function (TempLevel) {
    TempLevel[TempLevel["LOW"] = 0.2] = "LOW";
    TempLevel[TempLevel["MEDIUM"] = 0.7] = "MEDIUM";
    TempLevel[TempLevel["HIGH"] = 1] = "HIGH";
})(TempLevel || (exports.TempLevel = TempLevel = {}));
// TODO: Créez une fonction de casting pour vérifier si une réponse est un succès
// Fonction : isSuccessResponse(response: ApiResponse): response is SuccessResponse
// Votre code ici
function isSuccessResponse(response) {
    return response.success === true;
}
