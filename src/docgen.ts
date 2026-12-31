import { join } from "node:path";
import generateMetadata from "./utils/generateMetadata";

generateMetadata(
    join(__dirname, "functions/native"),
    join(__dirname, "events/native"),
);
