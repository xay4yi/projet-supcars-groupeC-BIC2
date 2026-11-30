const fs = require("node:fs");
const path = require("node:path");
const { projectDirectory } = require("./paths");

const environmentFile = path.join(projectDirectory, ".env");
if (fs.existsSync(environmentFile)) process.loadEnvFile(environmentFile);
