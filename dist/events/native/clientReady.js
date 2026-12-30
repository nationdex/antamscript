"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const DiscordEventHandler_1 = require("../../discordjs/DiscordEventHandler");
exports.default = new DiscordEventHandler_1.DiscordEventHandler({
    name: "clientReady",
    description: "This event is fired when the bot becomes ready",
    listener: async function () {
        console.info(`Ready on client ${this.user.displayName}`);
    },
});
//# sourceMappingURL=clientReady.js.map