import app from "./app";
import { prisma } from "./lib/prisma";

const PORT = Number(process.env["PORT"]) || 5000;

async function bootstrap(): Promise<void> {
  await prisma.$connect();
  console.log("Database connected");

  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

bootstrap().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
