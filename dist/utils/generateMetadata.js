"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = generateMetadata;
const fs_1 = require("fs");
const managers_1 = require("../managers");
const path_1 = require("path");
const process_1 = require("process");
const structure_1 = require("../structure");
const toSrcPath = (absPath) => (0, path_1.relative)((0, process_1.cwd)(), absPath)
    .replace(/\\/g, "/")
    .replace(/^dist\//, "src/");
async function generateMetadata(functionsAbsolutePath, eventsAbsolutePath, metadataFolder = "metadata") {
    // Ensure metadataFolder exists
    if (!(0, fs_1.existsSync)(metadataFolder)) {
        (0, fs_1.mkdirSync)(metadataFolder, { recursive: true });
    }
    // Paths file
    (0, fs_1.writeFileSync)((0, path_1.join)(metadataFolder, "paths.json"), JSON.stringify({
        function: toSrcPath(functionsAbsolutePath),
        event: eventsAbsolutePath
            ? toSrcPath(eventsAbsolutePath)
            : undefined,
    }));
    // Functions metadata
    if (functionsAbsolutePath) {
        console.info(`Loading functions from ${functionsAbsolutePath}`);
        managers_1.FunctionManager.load("Metadata", functionsAbsolutePath);
        const functionsData = managers_1.FunctionManager.toJSON();
        // fix ArgType
        const reverse = (t) => {
            // Preserve the original structure: if the input is an array, return an array of converted types;
            // if it's a single value, return the converted single value.
            const convert = (v) => {
                if (v == "void")
                    return v;
                if (typeof v == "object")
                    return v;
                return structure_1.ArgType[v];
            };
            if (Array.isArray(t)) {
                return t.map(convert);
            }
            return convert(t);
        };
        functionsData.forEach((func) => {
            if (func.args) {
                func.args.forEach((arg) => {
                    arg.type = reverse(arg.type);
                    if (arg.allow) {
                        arg.allow = reverse(arg.allow);
                    }
                });
            }
            func.output = reverse(func.output);
        });
        console.info(`Loaded ${functionsData.length} functions`);
        (0, fs_1.writeFileSync)((0, path_1.join)(metadataFolder, "functions.json"), JSON.stringify(functionsData));
    }
    // Events metadata
    if (eventsAbsolutePath) {
        console.info(`Loading events from ${eventsAbsolutePath}`);
        managers_1.EventsManager.load("Metadata", eventsAbsolutePath);
        const eventsData = managers_1.EventsManager.toJSON("Metadata");
        console.info(`Loaded ${eventsData.length} events`);
        (0, fs_1.writeFileSync)((0, path_1.join)(metadataFolder, "events.json"), JSON.stringify(eventsData));
    }
    console.info(`Metadata successfully generated into "${metadataFolder}" folder.`);
}
//# sourceMappingURL=generateMetadata.js.map