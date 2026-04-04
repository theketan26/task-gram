// Vercel serverless entry point
// Exports the Express app (no listen() call — Vercel handles that)
module.exports = require("./dist/app").default;
