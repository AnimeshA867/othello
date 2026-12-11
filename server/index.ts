import EnhancedOthelloWebSocketServer from "./enhancedWebSocketServer";
import http from "http";

// Start the server
const parsedPort = process.env.PORT ? Number.parseInt(process.env.PORT, 10) : 3003;
const port = Number.isNaN(parsedPort) ? 3003 : parsedPort;

try {
  console.log(`Starting Othello server on port ${port}...`);

  // Create an HTTP server to handle the upgrade
  const httpServer = http.createServer((req, res) => {
    // Add CORS headers to all responses
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    res.setHeader(
      "Access-Control-Allow-Headers",
      "Content-Type, Authorization"
    );

    // Basic health check endpoint
    if (req.url === "/health") {
      res.writeHead(200);
      res.end("OK");
      return;
    }

    // Handle CORS preflight
    if (req.method === "OPTIONS") {
      res.writeHead(204);
      res.end();
      return;
    }

    // For all other requests, return a simple message
    res.writeHead(200, { "Content-Type": "text/plain" });
    res.end("Othello WebSocket Server is running");
  });

  // Attach WebSocket server before listening
  new EnhancedOthelloWebSocketServer(httpServer);

  // Start the HTTP server
  httpServer.listen(port, () => {
    console.log(`HTTP & WebSocket server started on port ${port}`);
    console.log(`NODE_ENV: ${process.env.NODE_ENV}`);
    console.log(`Host: ${process.env.HOST || "0.0.0.0"}`);
  });

  const shutdown = () => {
    console.log("Shutting down Othello server...");
    httpServer.close(() => process.exit(0));
  };
  process.on("SIGTERM", shutdown);
  process.on("SIGINT", shutdown);
} catch (error) {
  console.error("Failed to start Othello server:", error);
  process.exit(1);
}
