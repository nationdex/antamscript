import { existsSync, mkdirSync, writeFileSync } from "fs";
import { FunctionManager, EventsManager } from "../managers";
import { join, relative } from "path";
import { cwd } from "process";
import { ArgType, FunctionOutputType } from "../structure";

const toSrcPath = (absPath: string) =>
    relative(cwd(), absPath)
        .replace(/\\/g, "/")
        .replace(/^dist\//, "src/");

export default async function generateMetadata(
    functionsAbsolutePath: string,
    eventsAbsolutePath?: string,
    metadataFolder = "metadata",
) {
    // Ensure metadataFolder exists
    if (!existsSync(metadataFolder)) {
        mkdirSync(metadataFolder, { recursive: true });
    }

    // Paths file
    writeFileSync(
        join(metadataFolder, "paths.json"),
        JSON.stringify({
            function: toSrcPath(functionsAbsolutePath),
            event: eventsAbsolutePath
                ? toSrcPath(eventsAbsolutePath)
                : undefined,
        }),
    );

    // Functions metadata
    if (functionsAbsolutePath) {
        console.info(`Loading functions from ${functionsAbsolutePath}`);
        FunctionManager.load("Metadata", functionsAbsolutePath);
        const functionsData = FunctionManager.toJSON();
        // fix ArgType
        const reverse = (t: FunctionOutputType) => {
            // Preserve the original structure: if the input is an array, return an array of converted types;
            // if it's a single value, return the converted single value.
            const convert = (v: any) => {
                if (v == "void") return v;
                if (typeof v == "object") return v;
                return ArgType[v as any];
            };
            if (Array.isArray(t)) {
                return t.map(convert);
            }
            return convert(t);
        };
        functionsData.forEach((func) => {
            if (func.args) {
                func.args.forEach((arg) => {
                    arg.type = reverse(arg.type) as any;
                    if (arg.allow) {
                        arg.allow = reverse(arg.allow) as any;
                    }
                });
            }
            func.output = reverse(func.output) as any;
        });
        console.info(`Loaded ${functionsData.length} functions`);

        writeFileSync(
            join(metadataFolder, "functions.json"),
            JSON.stringify(functionsData),
        );
    }

    // Events metadata
    if (eventsAbsolutePath) {
        console.info(`Loading events from ${eventsAbsolutePath}`);
        EventsManager.load("Metadata", eventsAbsolutePath);
        const eventsData = EventsManager.toJSON("Metadata");
        console.info(`Loaded ${eventsData.length} events`);

        writeFileSync(
            join(metadataFolder, "events.json"),
            JSON.stringify(eventsData),
        );
    }

    console.info(
        `Metadata successfully generated into "${metadataFolder}" folder.`,
    );
}
