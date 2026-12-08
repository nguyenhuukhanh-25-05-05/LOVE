import "dotenv/config";
import { createRequire } from "node:module";
import type { PrismaClient } from "@prisma/client";

const require = createRequire(import.meta.url);

const usesPostgres = /^postgres(?:ql)?:\/\//i.test(process.env.DATABASE_URL ?? "");
const { PrismaClient: Client } = (usesPostgres
  ? require(".prisma/postgres-client")
  : require("@prisma/client")) as { PrismaClient: typeof PrismaClient };

export const prisma = new Client();
