import { createApp } from './app.js';
import { config } from './config/index.js';

const app = createApp();

const server = app.listen(config.port, '0.0.0.0', () => {
  console.log(`=======================================================`);
  console.log(`🚀 THEZAR REST API RUNNING ON http://0.0.0.0:${config.port}`);
  console.log(`🌍 Environment: ${config.nodeEnv}`);
  console.log(`🏥 Health check: http://0.0.0.0:${config.port}/health`);
  console.log(`📡 API Base:     http://0.0.0.0:${config.port}/api/v1`);
  console.log(`=======================================================`);
});

// Graceful shutdown handling
process.on('SIGTERM', () => {
  console.log('SIGTERM received. Closing HTTP server gracefully...');
  server.close(() => {
    console.log('HTTP server closed.');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('SIGINT received. Closing HTTP server gracefully...');
  server.close(() => {
    console.log('HTTP server closed.');
    process.exit(0);
  });
});

