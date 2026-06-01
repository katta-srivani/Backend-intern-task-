const { app } = require('./app');
const { connectDatabase } = require('./config/database');
const { env } = require('./config/env');

async function bootstrap() {
  await connectDatabase();

  app.listen(env.port, () => {
    console.log(`API running on http://localhost:${env.port}`);
  });
}

bootstrap().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});

