import type { IncomingMessage, ServerResponse } from "node:http";

export function createLaCaisseMiddleware(options?: {
  mode?: string;
  jwt?: string;
  allowOrders?: boolean;
  log?: (message: string) => void;
}): (req: IncomingMessage, res: ServerResponse, next: () => void) => void;
