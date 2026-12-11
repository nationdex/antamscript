import clientReady from "./native/clientReady";
import interactionCreate from "./native/interactionCreate";
import messageCreate from "./native/messageCreate";

const nativeEvents = [clientReady, interactionCreate, messageCreate];

export default nativeEvents;
