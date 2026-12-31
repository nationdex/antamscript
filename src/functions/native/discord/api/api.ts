import type { AntamClient } from "../../../../core";
import {
    AllowedArgTypePreset,
    AntamFunction,
    ArgType,
    FunctionType,
} from "../../../../structure";

type RouteBuilder = (...args: string[]) => string;
type RestMethod = "delete" | "get" | "patch" | "post" | "put";

export default new AntamFunction({
    name: "api",
    aliases: ["discordAPI"],
    description: "Makes a request to a Discord API route",
    type: FunctionType.Getter,
    output: ArgType.Unknown,
    brackets: true,
    args: [
        {
            name: "route name",
            description: "The discord.js Routes property, such as channel",
            type: ArgType.String,
            required: true,
            rest: false,
            save: false,
        },
        {
            name: "route method",
            description: "The REST method: get, post, put, patch, or delete",
            type: ArgType.String,
            required: true,
            rest: false,
            save: false,
        },
        {
            name: "route params and optional body",
            description:
                "Route parameters followed by an optional JSON object body",
            type: ArgType.Unknown,
            required: false,
            rest: true,
            save: false,
            allow: AllowedArgTypePreset.Any,
        },
    ],
    importModule: ["discord.js"],
    async transpile(ctx, [routeName, method, params]) {
        const code = this.code.fn<
            [
                typeof import("discord.js").Routes,
                AntamClient,
                string,
                string,
                unknown[],
            ]
        >(
            [
                "mod_discord_js.Routes",
                this.code.reserved("client"),
                routeName.code,
                method.code,
                params.code,
            ],
            async (routes, client, routeName, method, params) => {
                const routeBuilder = Object.hasOwn(routes, routeName)
                    ? routes[routeName as keyof typeof routes]
                    : undefined;
                if (typeof routeBuilder !== "function") {
                    throw new TypeError(
                        `Unknown Discord API route "${routeName}".`,
                    );
                }

                const routeParams = [...params];
                let body: unknown;
                const candidateBody = routeParams.at(-1);
                if (candidateBody === null) {
                    body = routeParams.pop();
                } else if (typeof candidateBody === "object") {
                    body = routeParams.pop();
                } else if (
                    typeof candidateBody === "string" &&
                    (candidateBody.trim() === "null" ||
                        ["{", "["].some((prefix) =>
                            candidateBody.trimStart().startsWith(prefix),
                        ))
                ) {
                    try {
                        body = JSON.parse(candidateBody);
                    } catch (error) {
                        throw new TypeError(
                            `Invalid JSON body for Discord API route "${routeName}".`,
                            {
                                cause: error,
                            },
                        );
                    }
                    routeParams.pop();
                }

                if (
                    routeParams.some(
                        (param) => param === null || param === undefined,
                    )
                ) {
                    throw new TypeError(
                        `Discord API route "${routeName}" received an undefined route parameter.`,
                    );
                }

                const routePath = Reflect.apply(
                    routeBuilder as RouteBuilder,
                    routes,
                    routeParams.map((param) => String(param)),
                );
                if (
                    typeof routePath !== "string" ||
                    !routePath.startsWith("/")
                ) {
                    throw new TypeError(
                        `Discord API route "${routeName}" produced an invalid path.`,
                    );
                }

                const verb = method.toLowerCase();
                if (!["delete", "get", "patch", "post", "put"].includes(verb)) {
                    throw new TypeError(
                        `Unsupported Discord REST method "${method}".`,
                    );
                }

                return client.rest[verb as RestMethod](
                    routePath as `/${string}`,
                    {
                        body,
                    },
                );
            },
        );
        return this.successJSON(
            ctx,
            { json: `await ${code}` },
            ArgType.Unknown,
        );
    },
});
