import React, { useState, useEffect } from 'react';
import { PlusCircle, Save, X, RotateCcw, Palette } from 'lucide-react';
import './NoteForm.css';

export interface NoteData {
  id?: string;
  title: string;
  content: string;
  color: string;
  pinned?: boolean;
}

interface NoteFormProps {
  currentNote: NoteData | null;
  onSaveNote: (note: NoteData) => Promise<void>;
  onCancelEdit: () => void;
  isLoading: boolean;
}

export const COLOR_OPTIONS = [
  { hex: '#FEF08A', name: 'Canary Yellow', label: 'Yellow' },
  { hex: '#DCFCE7', name: 'Mint Green', label: 'Green' },
  { hex: '#CFFAFE', name: 'Sky Cyan', label: 'Cyan' },
  { hex: '#E0E7FF', name: 'Soft Indigo', label: 'Indigo' },
  { hex: '#FCE7F3', name: 'Blush Pink', label: 'Pink' },
  { hex: '#F3E8FF', name: 'Lilac Purple', label: 'Purple' },
  { hex: '#FFEDD5', name: 'Peach Orange', label: 'Orange' },
  { hex: '#FFE4E6', name: 'Rose Red', label: 'Rose' },
];

export const NoteForm: React.FC<NoteFormProps> = ({
  currentNote,
  onSaveNote,
  onCancelEdit,
  isLoading,
}) => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [color, setColor] = useState('#FEF08A');
  const [error, setError] = useState<string | null>(null);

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

  const handleSubmit = async (e: React.FormEvent) => {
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

  const handleReset = () => {
    setTitle('');
    setContent('');
    setColor('#FEF08A');
    setError(null);
    if (currentNote) {
      onCancelEdit();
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
            title="Cancel editing mode"
          >
            Editing Note <X size={14} />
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
            placeholder="e.g. Shopping List, Meeting Idea..."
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
          <label className="color-label">
            <Palette size={16} /> Choose Paper Color
          </label>
          <div className="color-picker-grid">
            {COLOR_OPTIONS.map((opt) => (
              <button
                key={opt.hex}
                type="button"
                className={`color-swatch ${color === opt.hex ? 'active' : ''}`}
                style={{ backgroundColor: opt.hex }}
                onClick={() => setColor(opt.hex)}
                title={opt.name}
                aria-label={`Select ${opt.name}`}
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
            {currentNote ? (
              <>
                <Save size={18} /> Update Note
              </>
            ) : (
              <>
                <PlusCircle size={18} /> Add Note
              </>
            )}
          </button>

          {(title || content || currentNote) && (
            <button
              type="button"
              className="btn-secondary"
              onClick={handleReset}
              disabled={isLoading}
            >
              <RotateCcw size={16} /> {currentNote ? 'Cancel' : 'Clear'}
            </button>
          )}
        </div>
      </form>
    </div>
  );
};
