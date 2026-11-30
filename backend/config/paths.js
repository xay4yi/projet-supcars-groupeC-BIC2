const path = require("node:path");

const projectDirectory = path.resolve(__dirname, "..", "..");
const buildDirectory = path.join(projectDirectory, "dist");
const uploadDirectory = process.env.UPLOAD_DIRECTORY
  ? path.resolve(process.env.UPLOAD_DIRECTORY)
  : path.join(projectDirectory, "storage", "uploads");

module.exports = { projectDirectory, buildDirectory, uploadDirectory };
