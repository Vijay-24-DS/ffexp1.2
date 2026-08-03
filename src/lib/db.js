import fs from 'fs';
import path from 'path';

const dataDir = path.join(process.cwd(), 'data');

function getFilePath(collection) {
  return path.join(dataDir, `${collection}.json`);
}

export function readData(collection) {
  try {
    const filePath = getFilePath(collection);
    const data = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error(`Error reading ${collection}:`, error);
    return [];
  }
}

export function writeData(collection, data) {
  try {
    const filePath = getFilePath(collection);
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
    return true;
  } catch (error) {
    console.error(`Error writing ${collection}:`, error);
    return false;
  }
}
