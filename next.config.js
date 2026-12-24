const { PHASE_DEVELOPMENT_SERVER } = require("next/constants");

/** @returns {import("next").NextConfig} */
module.exports = (phase) => ({
  // A production build can run while Fast Refresh is serving development chunks.
  distDir: phase === PHASE_DEVELOPMENT_SERVER ? ".next-dev" : ".next",
});
