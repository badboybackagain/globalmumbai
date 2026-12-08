import type { IncomingMessage, ServerResponse } from 'node:http'

export function handleLeadsApi(req: IncomingMessage, res: ServerResponse): Promise<boolean>
