import React from 'react';
import NoteItem from './NoteItem';
import './NoteList.css';

function NoteList({ notes, onEditNote, onDeleteNote }) {
  if (notes.length === 0) {
    return (
      <div className="empty-notes">
        <p>No sticky notes found. Create your first note!</p>
      </div>
    );
  }

  return (
    <div className="notes-grid">
      {notes.map((note) => (
        <NoteItem
          key={note.id}
          note={note}
          onEdit={onEditNote}
          onDelete={onDeleteNote}
        />
      ))}
    </div>
  );
}

export default NoteList;
