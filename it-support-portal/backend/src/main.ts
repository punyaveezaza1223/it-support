import { app } from "./app";
import { prisma } from "./config/database";
import { env } from "./config/env";

const start = async (): Promise<void> => {
  await prisma.$connect();

  app.listen(env.port, () => {
    console.log(`Backend listening on port ${env.port}`);
  });
};

void start();
