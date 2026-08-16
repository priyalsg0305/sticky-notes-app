import React, { useState } from 'react';
import './NoteItem.css';

function NoteItem({ note, onEdit, onDelete }) {
  const [isDeleting, setIsDeleting] = useState(false);

  const formatDate = (isoString) => {
    try {
      const date = new Date(isoString);
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return 'Recently';
    }
  };

  return (
    <div className="note-item-card" style={{ backgroundColor: note.color }}>
      <div className="note-item-header">
        <h3 className="note-item-title">{note.title || 'Untitled'}</h3>
      </div>

      <div className="note-item-content">
        <p className="note-text">{note.content}</p>
      </div>

      <div className="note-item-footer">
        <span className="note-timestamp">{formatDate(note.updatedAt || note.createdAt)}</span>
        <div className="note-actions">
          <button
            type="button"
            className="btn-icon btn-edit"
            onClick={() => onEdit(note)}
            title="Edit"
          >
            ✏️
          </button>
          <button
            type="button"
            className="btn-icon btn-delete"
            onClick={() => setIsDeleting(true)}
            title="Delete"
          >
            🗑️
          </button>
        </div>
      </div>

      {isDeleting && (
        <div className="delete-confirm-overlay">
          <div className="delete-confirm-dialog">
            <p className="confirm-text">Delete this note?</p>
            <div className="confirm-actions">
              <button
                type="button"
                className="btn-confirm-delete"
                onClick={() => onDelete(note.id)}
              >
                Yes, Delete
              </button>
              <button
                type="button"
                className="btn-cancel-delete"
                onClick={() => setIsDeleting(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default NoteItem;
