import fs from "fs";
import path from "path";

const dataDir = path.join(process.cwd(), ".data");
const dbPath = path.join(dataDir, "db.json");
const backupsDir = path.join(dataDir, "backups");

if (!fs.existsSync(dbPath)) {
  console.error("No .data/db.json file found to back up.");
  process.exit(1);
}

fs.mkdirSync(backupsDir, { recursive: true });
const stamp = new Date().toISOString().replace(/[:.]/g, "-");
const dest = path.join(backupsDir, `db-backup-${stamp}.json`);
fs.copyFileSync(dbPath, dest);
console.log(`Created database backup: ${dest}`);
