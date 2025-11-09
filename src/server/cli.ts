#!/usr/bin/env node

import { startServer } from './index';

const port = parseInt(process.env.PORT || '4000', 10);
const contentDir = process.env.CONTENT_DIR || 'content';

startServer(contentDir, port).catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
