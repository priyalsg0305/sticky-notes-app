import { NextResponse } from 'next/server';
import { getAllNotesFromCsv, saveNotesToCsv } from '@/lib/csvStorage';

interface Params {
  params: Promise<{ id: string }>;
}

// PUT /api/notes/:id - Update existing note
export async function PUT(request: Request, { params }: Params) {
  try {
    const resolvedParams = await params;
    const { id } = resolvedParams;
    const body = await request.json();
    const { title, content, color, pinned } = body;

    const notes = await getAllNotesFromCsv();
    const index = notes.findIndex(n => n.id === id);

    if (index === -1) {
      return NextResponse.json(
        { error: `Note with ID ${id} not found` },
        { status: 404 }
      );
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
    await saveNotesToCsv(notes);

    return NextResponse.json(updatedNote, { status: 200 });
  } catch (error) {
    console.error('Error updating note:', error);
    return NextResponse.json(
      { error: 'Failed to update note' },
      { status: 500 }
    );
  }
}

// DELETE /api/notes/:id - Delete note
export async function DELETE(request: Request, { params }: Params) {
  try {
    const resolvedParams = await params;
    const { id } = resolvedParams;

    const notes = await getAllNotesFromCsv();
    const index = notes.findIndex(n => n.id === id);

    if (index === -1) {
      return NextResponse.json(
        { error: `Note with ID ${id} not found` },
        { status: 404 }
      );
    }

    const filteredNotes = notes.filter(n => n.id !== id);
    await saveNotesToCsv(filteredNotes);

    return NextResponse.json(
      { message: 'Note deleted successfully', id },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error deleting note:', error);
    return NextResponse.json(
      { error: 'Failed to delete note' },
      { status: 500 }
    );
  }
}
