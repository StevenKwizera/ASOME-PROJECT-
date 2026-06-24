const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'arms-db.json');

const ensureDataDir = () => {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
};

const emptyDb = () => ({
  version: 2,
  students: [],
  rooms: [],
  residences: [],
  floors: [],
  maintenance: [],
  workOrders: [],
  permissions: [],
  violations: [],
  sickbay: [],
  attendance: [],
  announcements: [],
  payments: [],
  fees: [],
  invoices: [],
  notifications: [],
  templates: [],
  comms: [],
  messages: [],
  waitingList: [],
  allocationHistory: [],
  roomApplications: [],
});

const loadDb = () => {
  ensureDataDir();
  if (!fs.existsSync(DB_FILE)) {
    const db = emptyDb();
    saveDb(db);
    return db;
  }
  try {
    const parsed = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
    return { ...emptyDb(), ...parsed, version: 2 };
  } catch {
    const db = emptyDb();
    saveDb(db);
    return db;
  }
};

const saveDb = (db) => {
  ensureDataDir();
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
};

module.exports = { loadDb, saveDb, DB_FILE, emptyDb };
