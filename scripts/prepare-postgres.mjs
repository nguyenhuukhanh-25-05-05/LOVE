import { readFile, writeFile } from 'node:fs/promises'

const source = await readFile(new URL('../prisma/schema.prisma', import.meta.url), 'utf8')
const models = source.match(/^model\s+\w+\s+\{/gm) ?? []
const mappings = source.match(/^[ \t]*@@map\(/gm) ?? []
if (!models.length || models.length !== mappings.length) {
  throw new Error('Every model must have a table mapping for the PostgreSQL schema.')
}

const postgres = '// Generated from prisma/schema.prisma by scripts/prepare-postgres.mjs.\n' + source
  .replace(/(generator client \{)/, '$1\n  output = "../../node_modules/.prisma/postgres-client"')
  .replace(/datasource db \{[^}]*\}/, `datasource db {
  provider  = "postgresql"
  url       = env("DATABASE_URL")
  directUrl = env("DIRECT_URL")
  schemas   = ["internal_app"]
}`)
  .replace(/^([ \t]*)@@map\(/gm, '$1@@schema("internal_app")\n$1@@map(')

await writeFile(new URL('../prisma/postgres/schema.prisma', import.meta.url), postgres)
