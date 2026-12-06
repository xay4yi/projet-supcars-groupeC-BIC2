const path = require("node:path");

const projectDirectory = path.resolve(__dirname, "..", "..");
const buildDirectory = path.join(projectDirectory, "dist");

module.exports = { projectDirectory, buildDirectory };
