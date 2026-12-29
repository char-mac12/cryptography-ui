// Entry point for the cryptography-guide-mcp command: serves the tools in
// src/mcp over stdio. Built into a single file by mcp/vite.config.ts.
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { createServer } from "../src/mcp/server";

declare const __MCP_VERSION__: string;

await createServer(__MCP_VERSION__).connect(new StdioServerTransport());
