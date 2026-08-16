import React, { useState } from 'react';
import { Note } from '@/lib/csvStorage';
import {
  Edit3,
  Trash2,
  Pin,
  Copy,
  Check,
  Calendar,
  Clock,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import './NoteItem.css';

interface NoteItemProps {
  note: Note;
  onEdit: (note: Note) => void;
  onDelete: (id: string) => void;
  onTogglePin?: (note: Note) => void;
  onNotify?: (message: string) => void;
}

export const NoteItem: React.FC<NoteItemProps> = ({
  note,
  onEdit,
  onDelete,
  onTogglePin,
  onNotify
}) => {
  const [isDeleting, setIsDeleting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const formatDate = (isoString: string) => {
    try {
      const date = new Date(isoString);
      if (isNaN(date.getTime())) return 'Recently';
      
      const now = new Date();
      const diffMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));

      if (diffMinutes < 1) return 'Just now';
      if (diffMinutes < 60) return `${diffMinutes}m ago`;
      if (diffMinutes < 1440) return `${Math.floor(diffMinutes / 60)}h ago`;

      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
      });
    } catch {
      return 'Recently';
    }
  };

  const handleCopy = async () => {
    const textToCopy = `${note.title}\n\n${note.content}`;
    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      if (onNotify) onNotify('Note copied to clipboard!');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback
    }
  };

  const handleDeleteConfirm = () => {
    onDelete(note.id);
  };

  const isLongContent = note.content && note.content.length > 200;
  const displayContent = expanded || !isLongContent
    ? note.content
    : note.content.slice(0, 190) + '...';

  return (
    <div
      className={`note-item-card ${note.pinned ? 'pinned-note' : ''}`}
      style={{ backgroundColor: note.color }}
    >
      {/* Tape decoration */}
      <div className="note-tape" />

      {/* Header */}
      <div className="note-item-header">
        <h3 className="note-item-title">{note.title || 'Untitled Note'}</h3>
        <div className="note-item-badges">
          {onTogglePin && (
            <button
              type="button"
              className={`btn-pin ${note.pinned ? 'pinned' : ''}`}
              onClick={() => onTogglePin(note)}
              title={note.pinned ? 'Unpin note' : 'Pin note to top'}
              aria-label={note.pinned ? 'Unpin note' : 'Pin note to top'}
            >
              <Pin size={16} />
            </button>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="note-item-content">
        <p className="note-text">{displayContent}</p>

        {isLongContent && (
          <button
            type="button"
            className="btn-expand"
            onClick={() => setExpanded(!expanded)}
          >
            {expanded ? (
              <>
                Show Less <ChevronUp size={14} />
              </>
            ) : (
              <>
                Show More <ChevronDown size={14} />
              </>
            )}
          </button>
        )}
      </div>

      {/* Footer / Meta */}
      <div className="note-item-footer">
        <div className="note-timestamp" title={`Created: ${new Date(note.createdAt).toLocaleString()}`}>
          <Clock size={12} />
          <span>{formatDate(note.updatedAt || note.createdAt)}</span>
        </div>

        <div className="note-actions">
          <button
            type="button"
            className="btn-icon btn-copy"
            onClick={handleCopy}
            title="Copy content"
            aria-label="Copy content"
          >
            {copied ? <Check size={16} className="text-emerald-700" /> : <Copy size={16} />}
          </button>

          <button
            type="button"
            className="btn-icon btn-edit"
            onClick={() => onEdit(note)}
            title="Edit note"
            aria-label="Edit note"
          >
            <Edit3 size={16} />
          </button>

          <button
            type="button"
            className="btn-icon btn-delete"
            onClick={() => setIsDeleting(true)}
            title="Delete note"
            aria-label="Delete note"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      {/* Delete confirmation popup modal overlay */}
      {isDeleting && (
        <div className="delete-confirm-overlay">
          <div className="delete-confirm-dialog">
            <p className="confirm-text">Delete this sticky note?</p>
            <div className="confirm-actions">
              <button
                type="button"
                className="btn-confirm-delete"
                onClick={handleDeleteConfirm}
              >
                Delete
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
};
