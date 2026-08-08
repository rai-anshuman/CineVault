import path from "node:path";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "@/generated/prisma/client";

/**
 * Resolve DATABASE_URL to an absolute path.
 *
 * The Prisma CLI resolves `file:./prisma/dev.db` relative to prisma.config.ts,
 * while the driver adapter resolves it relative to process.cwd(). Those agree
 * today, but pinning it here means a server action running from anywhere can
 * never quietly create a second, empty database file.
 */
function resolveDatabaseUrl(): string {
  const url = process.env.DATABASE_URL ?? "file:./prisma/dev.db";

  if (url === ":memory:" || url === "file::memory:") return ":memory:";

  const filePath = url.startsWith("file:") ? url.slice("file:".length) : url;

  // turbopackIgnore keeps the bundler from treating this as dynamic filesystem
  // access and tracing the entire project into the server output.
  return path.resolve(/* turbopackIgnore: true */ process.cwd(), filePath);
}

function createPrismaClient(): PrismaClient {
  const adapter = new PrismaBetterSqlite3({ url: resolveDatabaseUrl() });
  return new PrismaClient({ adapter });
}

// Next.js clears the module cache on every hot reload in development, which
// would otherwise open a new SQLite handle per edit. Stash the client on
// globalThis so dev reloads reuse one connection.
const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
};

export const prisma: PrismaClient = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
