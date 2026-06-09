// Wipes all rows (keeps the schema). Dev utility to get a clean slate.
import { prisma } from '../src/db.js'

async function main() {
  await prisma.vote.deleteMany()
  await prisma.drop.deleteMany()
  await prisma.round.deleteMany()
  await prisma.submission.deleteMany()
  await prisma.authNonce.deleteMany()
  await prisma.user.deleteMany()
  console.log('db cleared ✓ — pool, votes, rounds, users all empty')
}

main().then(() => prisma.$disconnect()).catch((e) => { console.error(e); prisma.$disconnect(); process.exit(1) })
