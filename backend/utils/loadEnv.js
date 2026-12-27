// Import this first in app.js: other modules read process.env while they load.
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const backendDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

// Variables that are already set win, so host settings override both files.
dotenv.config({ path: path.join(backendDir, "config/config.env") });
dotenv.config({ path: path.join(backendDir, ".env") });
