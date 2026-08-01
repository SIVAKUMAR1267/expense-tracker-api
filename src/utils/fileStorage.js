const fs = require('fs');
const path = require('path');

let DATA_FILE = path.join(__dirname, '../../expenses.json');

function setDataFile(filePath) {
  DATA_FILE = filePath;
}

function getDataFile() {
  return DATA_FILE;
}

function readExpenses() {
  try {
    const data = fs.readFileSync(DATA_FILE, 'utf-8');
    return JSON.parse(data);
  } catch {
    return [];
  }
}

function writeExpenses(expenses) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(expenses, null, 2));
}

module.exports = { readExpenses, writeExpenses, setDataFile, getDataFile };
