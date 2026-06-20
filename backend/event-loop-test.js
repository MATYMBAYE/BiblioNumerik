const express = require("express");
const app = express();
const server = app.listen(5000, () => {
  console.log("Server listening...");
  console.log("Active handles:", process._getActiveHandles().map(h => h.constructor.name));
  server.close();
});
