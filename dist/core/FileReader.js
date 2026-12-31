"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FileReader = void 0;
const node_fs_1 = require("node:fs");
const node_path_1 = require("node:path");
const parseData_1 = require("../utils/parseData");
class FileReader {
    static read(path) {
        const resolvedPath = (0, node_path_1.resolve)(path);
        if (resolvedPath.endsWith(".ass")) {
            return this.parseAntamScript((0, node_fs_1.readFileSync)(resolvedPath, "utf8"));
        }
        const exported = require(resolvedPath);
        const value = typeof exported === "object" &&
            exported !== null &&
            "default" in exported
            ? exported.default
            : exported;
        if (Array.isArray(value))
            return value;
        return [value];
    }
    static parseAntamScript(source) {
        const lines = source.replace(/\r\n?/g, "\n").split("\n");
        const commands = [];
        let index = 0;
        while (index < lines.length) {
            const header = lines[index].match(/^\s*@([A-Za-z_$][\w$]*)\s*\{\s*$/);
            if (!header) {
                if (lines[index].trim()) {
                    throw new SyntaxError(`Expected an @event{ block at line ${index + 1}.`);
                }
                index++;
                continue;
            }
            const type = header[1];
            const properties = {};
            let code;
            index++;
            for (; index < lines.length; index++) {
                const line = lines[index];
                if (line.trim() === "}")
                    break;
                if (code) {
                    code.push(line);
                    continue;
                }
                if (!line.trim())
                    continue;
                const property = line.match(/^\s*([A-Za-z_$][\w$]*)\s*:\s*(.*)$/);
                if (!property) {
                    throw new SyntaxError(`Expected a command property at line ${index + 1}.`);
                }
                if (property[1] === "code") {
                    code = property[2] ? [property[2]] : [];
                }
                else {
                    properties[property[1]] = (0, parseData_1.parseStringToData)(property[2].trim());
                }
            }
            if (index >= lines.length)
                throw new SyntaxError(`Unclosed @${type}{ block.`);
            if (!code)
                throw new SyntaxError(`Missing code property in @${type}{ block.`);
            commands.push({
                ...properties,
                type,
                code: code.join("\n").trimEnd(),
            });
            index++;
        }
        return commands;
    }
}
exports.FileReader = FileReader;
//# sourceMappingURL=FileReader.js.map