import fs from 'fs/promises';
import fsSync from 'fs';
import path from 'path';

export interface Note {
  id: string;
  title: string;
  content: string;
  color: string;
  createdAt: string;
  updatedAt: string;
  pinned?: boolean;
}

const DATA_DIR = path.join(process.cwd(), 'data');
const CSV_PATH = path.join(DATA_DIR, 'notes.csv');
const BACKEND_DATA_DIR = path.join(process.cwd(), 'backend');
const BACKEND_CSV_PATH = path.join(BACKEND_DATA_DIR, 'data.csv');

const CSV_HEADER = 'id,title,content,color,createdAt,updatedAt,pinned';

export function escapeCsvField(val: string): string {
  if (val === null || val === undefined) return '""';
  const stringified = String(val);
  if (stringified.includes(',') || stringified.includes('"') || stringified.includes('\n') || stringified.includes('\r')) {
    return `"${stringified.replace(/"/g, '""')}"`;
  }
  return stringified;
}

export function parseCsvRow(rowStr: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < rowStr.length; i++) {
    const char = rowStr[i];
    if (char === '"') {
      if (inQuotes && rowStr[i + 1] === '"') {
        current += '"';
        i++; // skip escaped quote
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      result.push(current);
      current = '';
    } else {
      current += char;
    }
  }
  result.push(current);
  return result;
}

export function parseCsvContent(content: string): Note[] {
  if (!content.trim()) return [];
  const lines: string[] = [];
  let currentLine = '';
  let inQuotes = false;

  for (let i = 0; i < content.length; i++) {
    const char = content[i];
    if (char === '"') {
      if (inQuotes && content[i + 1] === '"') {
        currentLine += '""';
        i++;
      } else {
        inQuotes = !inQuotes;
        currentLine += '"';
      }
    } else if ((char === '\n' || char === '\r') && !inQuotes) {
      if (char === '\r' && content[i + 1] === '\n') {
        i++;
      }
      if (currentLine.trim()) {
        lines.push(currentLine);
      }
      currentLine = '';
    } else {
      currentLine += char;
    }
  }
  if (currentLine.trim()) {
    lines.push(currentLine);
  }

  if (lines.length === 0) return [];

  const notes: Note[] = [];
  // Skip header line at index 0
  for (let i = 1; i < lines.length; i++) {
    const fields = parseCsvRow(lines[i]);
    if (fields.length >= 6) {
      notes.push({
        id: fields[0] || '',
        title: fields[1] || '',
        content: fields[2] || '',
        color: fields[3] || '#FEF08A',
        createdAt: fields[4] || new Date().toISOString(),
        updatedAt: fields[5] || new Date().toISOString(),
        pinned: fields[6] === 'true'
      });
    }
  }
  return notes;
}

export function serializeNotesToCsv(notes: Note[]): string {
  const rows = notes.map(n => {
    return [
      escapeCsvField(n.id),
      escapeCsvField(n.title),
      escapeCsvField(n.content),
      escapeCsvField(n.color),
      escapeCsvField(n.createdAt),
      escapeCsvField(n.updatedAt),
      escapeCsvField(n.pinned ? 'true' : 'false')
    ].join(',');
  });
  return [CSV_HEADER, ...rows].join('\n') + '\n';
}

export async function ensureCsvFileExists(): Promise<string> {
  if (!fsSync.existsSync(DATA_DIR)) {
    await fs.mkdir(DATA_DIR, { recursive: true });
  }
  if (!fsSync.existsSync(CSV_PATH)) {
    // Initialize an EMPTY CSV file containing only the header row.
    // No sample/demo notes are seeded — users start with a clean board.
    await fs.writeFile(CSV_PATH, CSV_HEADER + '\n', 'utf-8');
  }

  // Also sync to backend/data.csv if possible
  try {
    if (!fsSync.existsSync(BACKEND_DATA_DIR)) {
      await fs.mkdir(BACKEND_DATA_DIR, { recursive: true });
    }
    const currentData = await fs.readFile(CSV_PATH, 'utf-8');
    await fs.writeFile(BACKEND_CSV_PATH, currentData, 'utf-8');
  } catch (err) {
    console.error('Failed to sync backend CSV:', err);
  }

  return CSV_PATH;
}

export async function getAllNotesFromCsv(): Promise<Note[]> {
  await ensureCsvFileExists();
  const rawContent = await fs.readFile(CSV_PATH, 'utf-8');
  return parseCsvContent(rawContent);
}

export async function saveNotesToCsv(notes: Note[]): Promise<void> {
  await ensureCsvFileExists();
  const csvContent = serializeNotesToCsv(notes);
  await fs.writeFile(CSV_PATH, csvContent, 'utf-8');
  try {
    if (!fsSync.existsSync(BACKEND_DATA_DIR)) {
      await fs.mkdir(BACKEND_DATA_DIR, { recursive: true });
    }
    await fs.writeFile(BACKEND_CSV_PATH, csvContent, 'utf-8');
  } catch {
    // ignore
  }
}
