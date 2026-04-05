/**
 * Local JSON file-based storage engine.
 * Acts as a simple key-value store where each "collection" is a JSON file.
 * Reads on every get (simple), writes on every mutation. Good for dev/assessment.
 */

const fs = require("fs");
const path = require("path");

const DATA_DIR = path.join(__dirname, "../../data");

function filePath(collection) {
  return path.join(DATA_DIR, `${collection}.json`);
}

function readCollection(collection) {
  const fp = filePath(collection);
  if (!fs.existsSync(fp)) {
    fs.writeFileSync(fp, JSON.stringify([]));
    return [];
  }
  return JSON.parse(fs.readFileSync(fp, "utf8"));
}

function writeCollection(collection, data) {
  fs.writeFileSync(filePath(collection), JSON.stringify(data, null, 2));
}

const db = {
  /**
   * Find all documents matching an optional predicate
   */
  find(collection, predicate = null) {
    const data = readCollection(collection);
    if (!predicate) return data;
    return data.filter(predicate);
  },

  /**
   * Find first document matching predicate
   */
  findOne(collection, predicate) {
    const data = readCollection(collection);
    return data.find(predicate) || null;
  },

  /**
   * Insert a new document (returns inserted doc)
   */
  insert(collection, doc) {
    const data = readCollection(collection);
    data.push(doc);
    writeCollection(collection, data);
    return doc;
  },

  /**
   * Update matching documents (returns updated docs)
   */
  update(collection, predicate, changes) {
    const data = readCollection(collection);
    let updated = null;
    const newData = data.map((item) => {
      if (predicate(item)) {
        updated = { ...item, ...changes, updatedAt: new Date().toISOString() };
        return updated;
      }
      return item;
    });
    writeCollection(collection, newData);
    return updated;
  },

  /**
   * Delete matching documents (returns count deleted)
   */
  delete(collection, predicate) {
    const data = readCollection(collection);
    const before = data.length;
    const newData = data.filter((item) => !predicate(item));
    writeCollection(collection, newData);
    return before - newData.length;
  },

  /**
   * Count documents matching predicate
   */
  count(collection, predicate = null) {
    return this.find(collection, predicate).length;
  },
};

module.exports = db;
