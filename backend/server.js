const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;
const CSV_FILE = path.join(__dirname, 'data.csv');
const CSV_HEADER = 'id,title,content,color,createdAt,updatedAt,pinned';

app.use(cors());
app.use(express.json());

// Helpers for CSV handling
function escapeCsvField(val) {
  if (val === null || val === undefined) return '""';
  const stringified = String(val);
  if (stringified.includes(',') || stringified.includes('"') || stringified.includes('\n') || stringified.includes('\r')) {
    return `"${stringified.replace(/"/g, '""')}"`;
  }
  return stringified;
}

function parseCsvRow(rowStr) {
  const result = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < rowStr.length; i++) {
    const char = rowStr[i];
    if (char === '"') {
      if (inQuotes && rowStr[i + 1] === '"') {
        current += '"';
        i++;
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

function parseCsvContent(content) {
  if (!content.trim()) return [];
  const lines = [];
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

  const notes = [];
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

function serializeNotesToCsv(notes) {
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

function ensureCsvExists() {
  // Create the CSV file with ONLY the header row if it does not exist yet.
  // No demo notes are seeded, so the app always starts empty.
  if (!fs.existsSync(CSV_FILE)) {
    fs.writeFileSync(CSV_FILE, CSV_HEADER + '\n', 'utf-8');
  }
}

// REST Endpoints
app.get('/api/notes', (req, res) => {
  try {
    ensureCsvExists();
    const content = fs.readFileSync(CSV_FILE, 'utf-8');
    const notes = parseCsvContent(content);
    res.json(notes);
  } catch (err) {
    console.error('Error fetching notes:', err);
    res.status(500).json({ error: 'Failed to read notes CSV' });
  }
});

app.post('/api/notes', (req, res) => {
  try {
    const { title, content, color, pinned } = req.body;
    if (!title && !content) {
      return res.status(400).json({ error: 'Note title or content is required' });
    }

    ensureCsvExists();
    const csvContent = fs.readFileSync(CSV_FILE, 'utf-8');
    const notes = parseCsvContent(csvContent);

    const now = new Date().toISOString();
    const newNote = {
      id: uuidv4(),
      title: (title || '').trim(),
      content: (content || '').trim(),
      color: color || '#FEF08A',
      createdAt: now,
      updatedAt: now,
      pinned: Boolean(pinned)
    };

    notes.unshift(newNote);
    fs.writeFileSync(CSV_FILE, serializeNotesToCsv(notes), 'utf-8');

    res.status(201).json(newNote);
  } catch (err) {
    console.error('Error creating note:', err);
    res.status(500).json({ error: 'Failed to create note' });
  }
});

app.put('/api/notes/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { title, content, color, pinned } = req.body;

    ensureCsvExists();
    const csvContent = fs.readFileSync(CSV_FILE, 'utf-8');
    const notes = parseCsvContent(csvContent);

    const index = notes.findIndex(n => n.id === id);
    if (index === -1) {
      return res.status(404).json({ error: `Note with id ${id} not found` });
    }

    const updatedNote = {
      ...notes[index],
      title: title !== undefined ? String(title).trim() : notes[index].title,
      content: content !== undefined ? String(content).trim() : notes[index].content,
      color: color || notes[index].color,
      pinned: pinned !== undefined ? Boolean(pinned) : notes[index].pinned,
      updatedAt: new Date().toISOString()
    };

    notes[index] = updatedNote;
    fs.writeFileSync(CSV_FILE, serializeNotesToCsv(notes), 'utf-8');

    res.json(updatedNote);
  } catch (err) {
    console.error('Error updating note:', err);
    res.status(500).json({ error: 'Failed to update note' });
  }
});

app.delete('/api/notes/:id', (req, res) => {
  try {
    const { id } = req.params;

    ensureCsvExists();
    const csvContent = fs.readFileSync(CSV_FILE, 'utf-8');
    const notes = parseCsvContent(csvContent);

    const index = notes.findIndex(n => n.id === id);
    if (index === -1) {
      return res.status(404).json({ error: `Note with id ${id} not found` });
    }

    const filtered = notes.filter(n => n.id !== id);
    fs.writeFileSync(CSV_FILE, serializeNotesToCsv(filtered), 'utf-8');

    res.json({ message: 'Note deleted successfully', id });
  } catch (err) {
    console.error('Error deleting note:', err);
    res.status(500).json({ error: 'Failed to delete note' });
  }
});

app.listen(PORT, () => {
  console.log(`Backend Express server listening on port ${PORT}`);
});
