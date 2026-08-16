import { NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';
import { getAllNotesFromCsv, saveNotesToCsv, Note } from '@/lib/csvStorage';

// GET /api/notes - Fetch all notes
export async function GET() {
  try {
    const notes = await getAllNotesFromCsv();
    return NextResponse.json(notes, { status: 200 });
  } catch (error) {
    console.error('Error fetching notes:', error);
    return NextResponse.json(
      { error: 'Failed to fetch notes from CSV storage' },
      { status: 500 }
    );
  }
}

// POST /api/notes - Create new note
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { title, content, color, pinned } = body;

    if (!title && !content) {
      return NextResponse.json(
        { error: 'Note title or content is required' },
        { status: 400 }
      );
    }

    const now = new Date().toISOString();
    const newNote: Note = {
      id: uuidv4(),
      title: (title || '').trim(),
      content: (content || '').trim(),
      color: color || '#FEF08A',
      createdAt: now,
      updatedAt: now,
      pinned: Boolean(pinned)
    };

    const notes = await getAllNotesFromCsv();
    // Insert new note at the beginning
    notes.unshift(newNote);
    await saveNotesToCsv(notes);

    return NextResponse.json(newNote, { status: 201 });
  } catch (error) {
    console.error('Error creating note:', error);
    return NextResponse.json(
      { error: 'Failed to create note' },
      { status: 500 }
    );
  }
}
