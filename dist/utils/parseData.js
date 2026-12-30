"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.parseStringToData = parseStringToData;
function parseStringToData(data) {
    if (data === "")
        return data;
    if (/^-?\d+n$/.test(data))
        return BigInt(data.slice(0, -1));
    if (/^-?\d+$/.test(data)) {
        const integer = Number(data);
        return (Number.isSafeInteger(integer) ? integer : BigInt(data));
    }
    if (data === "null")
        return null;
    if (data === "undefined")
        return undefined;
    if (data === "true" || data === "false")
        return (data === "true");
    const numeric = Number(data);
    if (data.trim() !== "" && Number.isFinite(numeric))
        return numeric;
    try {
        return JSON.parse(data);
    }
    catch {
        return data;
    }
}
//# sourceMappingURL=parseData.js.map