import { lstatSync, readdirSync } from "fs";
import { join, resolve } from "path";

export default function readdir(path: string): string[] {
    const arr = new Array<string>();
    path = resolve(path);

    for (const file of readdirSync(path)) {
        const p = join(path, file);
        const stats = lstatSync(p);
        if (stats.isDirectory()) arr.push(...readdir(p));
        else arr.push(p);
    }

    return arr;
}
