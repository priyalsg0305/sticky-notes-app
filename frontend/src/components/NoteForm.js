import React, { useState, useEffect } from 'react';
import './NoteForm.css';

export const COLOR_OPTIONS = [
  { hex: '#FEF08A', label: 'Yellow' },
  { hex: '#DCFCE7', label: 'Green' },
  { hex: '#CFFAFE', label: 'Cyan' },
  { hex: '#E0E7FF', label: 'Indigo' },
  { hex: '#FCE7F3', label: 'Pink' },
  { hex: '#F3E8FF', label: 'Purple' },
  { hex: '#FFEDD5', label: 'Orange' },
  { hex: '#FFE4E6', label: 'Rose' },
];

function NoteForm({ currentNote, onSaveNote, onCancelEdit, isLoading }) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [color, setColor] = useState('#FEF08A');
  const [error, setError] = useState(null);

  useEffect(() => {
    if (currentNote) {
      setTitle(currentNote.title || '');
      setContent(currentNote.content || '');
      setColor(currentNote.color || '#FEF08A');
      setError(null);
    } else {
      setTitle('');
      setContent('');
      setColor('#FEF08A');
      setError(null);
    }
  }, [currentNote]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() && !content.trim()) {
      setError('Please enter a title or content for your sticky note.');
      return;
    }

    setError(null);
    await onSaveNote({
      id: currentNote?.id,
      title: title.trim(),
      content: content.trim(),
      color,
      pinned: currentNote?.pinned || false,
    });

    if (!currentNote) {
      setTitle('');
      setContent('');
      setColor('#FEF08A');
    }
  };

  return (
    <div className="note-form-card" style={{ borderTop: `6px solid ${color}` }}>
      <div className="note-form-header">
        <h2 className="form-title">
          {currentNote ? '✏️ Edit Sticky Note' : '📌 Create Sticky Note'}
        </h2>
        {currentNote && (
          <button
            type="button"
            className="btn-badge-editing"
            onClick={onCancelEdit}
          >
            Editing Note ✕
          </button>
        )}
      </div>

      {error && <div className="form-error-alert">{error}</div>}

      <form onSubmit={handleSubmit} className="note-form">
        <div className="form-group">
          <div className="label-row">
            <label htmlFor="note-title">Title</label>
            <span className="char-count">{title.length}/60</span>
          </div>
          <input
            id="note-title"
            type="text"
            className="form-input"
            placeholder="Title..."
            value={title}
            onChange={(e) => setTitle(e.target.value.slice(0, 60))}
            disabled={isLoading}
          />
        </div>

        <div className="form-group">
          <div className="label-row">
            <label htmlFor="note-content">Note Details</label>
            <span className="char-count">{content.length}/500</span>
          </div>
          <textarea
            id="note-content"
            className="form-textarea"
            rows={4}
            placeholder="Type your note content here..."
            value={content}
            onChange={(e) => setContent(e.target.value.slice(0, 500))}
            disabled={isLoading}
          />
        </div>

        <div className="form-group">
          <label className="color-label">🎨 Choose Color</label>
          <div className="color-picker-grid">
            {COLOR_OPTIONS.map((opt) => (
              <button
                key={opt.hex}
                type="button"
                className={`color-swatch ${color === opt.hex ? 'active' : ''}`}
                style={{ backgroundColor: opt.hex }}
                onClick={() => setColor(opt.hex)}
                title={opt.label}
              >
                {color === opt.hex && <span className="swatch-check">✓</span>}
              </button>
            ))}
          </div>
        </div>

        <div className="form-actions">
          <button
            type="submit"
            className={`btn-primary ${currentNote ? 'btn-update' : 'btn-add'}`}
            disabled={isLoading}
          >
            {currentNote ? 'Update Note' : 'Add Note'}
          </button>

          {(title || content || currentNote) && (
            <button
              type="button"
              className="btn-secondary"
              onClick={() => {
                setTitle('');
                setContent('');
                setColor('#FEF08A');
                setError(null);
                if (currentNote) onCancelEdit();
              }}
              disabled={isLoading}
            >
              {currentNote ? 'Cancel' : 'Clear'}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}

export default NoteForm;
