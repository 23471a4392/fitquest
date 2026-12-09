import path from 'node:path';
import { createFitQuestServer } from './apiServer.mjs';

const port = Number(process.env.FITQUEST_API_PORT || 8787);
const host = process.env.FITQUEST_API_HOST || '127.0.0.1';
const dataFilePath = path.resolve(process.cwd(), 'server/data/fitquest-db.json');

const server = createFitQuestServer({ dataFilePath });

server.listen(port, host, () => {
  console.log(`FitQuest API server listening on http://${host}:${port}`);
});
