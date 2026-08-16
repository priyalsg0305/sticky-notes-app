import React, { useState, useMemo } from 'react';
import { Note } from '@/lib/csvStorage';
import { NoteItem } from './NoteItem';
import { COLOR_OPTIONS } from './NoteForm';
import {
  Search,
  Filter,
  ArrowUpDown,
  LayoutGrid,
  List,
  StickyNote,
  Plus,
  X
} from 'lucide-react';
import './NoteList.css';

interface NoteListProps {
  notes: Note[];
  onEditNote: (note: Note) => void;
  onDeleteNote: (id: string) => void;
  onTogglePin?: (note: Note) => void;
  onNotify?: (message: string) => void;
  onOpenCreateModal?: () => void;
  isLoading: boolean;
}

export const NoteList: React.FC<NoteListProps> = ({
  notes,
  onEditNote,
  onDeleteNote,
  onTogglePin,
  onNotify,
  onOpenCreateModal,
  isLoading
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedColor, setSelectedColor] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'title'>('newest');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // Filtered and sorted notes
  const filteredNotes = useMemo(() => {
    return notes
      .filter((note) => {
        const matchesSearch =
          note.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          note.content.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesColor =
          selectedColor === 'ALL' || note.color === selectedColor;
        return matchesSearch && matchesColor;
      })
      .sort((a, b) => {
        // Pinned notes always come first
        if (a.pinned && !b.pinned) return -1;
        if (!a.pinned && b.pinned) return 1;

        if (sortBy === 'newest') {
          return (
            new Date(b.updatedAt || b.createdAt).getTime() -
            new Date(a.updatedAt || a.createdAt).getTime()
          );
        } else if (sortBy === 'oldest') {
          return (
            new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
          );
        } else if (sortBy === 'title') {
          return a.title.localeCompare(b.title);
        }
        return 0;
      });
  }, [notes, searchTerm, selectedColor, sortBy]);

  return (
    <div className="note-list-container">
      {/* Controls Bar */}
      <div className="list-controls-bar">
        {/* Search */}
        <div className="search-box">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            className="search-input"
            placeholder="Search sticky notes..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          {searchTerm && (
            <button
              type="button"
              className="btn-clear-search"
              onClick={() => setSearchTerm('')}
            >
              <X size={16} />
            </button>
          )}
        </div>

        {/* Filters and View Toggles */}
        <div className="controls-right">
          {/* Color filter */}
          <div className="color-filter-wrapper">
            <Filter size={16} className="control-icon" />
            <select
              className="control-select"
              value={selectedColor}
              onChange={(e) => setSelectedColor(e.target.value)}
            >
              <option value="ALL">All Colors ({notes.length})</option>
              {COLOR_OPTIONS.map((c) => (
                <option key={c.hex} value={c.hex}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          {/* Sort order */}
          <div className="sort-wrapper">
            <ArrowUpDown size={16} className="control-icon" />
            <select
              className="control-select"
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value as 'newest' | 'oldest' | 'title')
              }
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="title">Title A-Z</option>
            </select>
          </div>

          {/* View Mode */}
          <div className="view-mode-toggle">
            <button
              type="button"
              className={`btn-view ${viewMode === 'grid' ? 'active' : ''}`}
              onClick={() => setViewMode('grid')}
              title="Grid View"
            >
              <LayoutGrid size={18} />
            </button>
            <button
              type="button"
              className={`btn-view ${viewMode === 'list' ? 'active' : ''}`}
              onClick={() => setViewMode('list')}
              title="List View"
            >
              <List size={18} />
            </button>
          </div>
        </div>
      </div>

      {/* Results Header */}
      <div className="results-summary">
        <span className="results-count">
          {filteredNotes.length}{' '}
          {filteredNotes.length === 1 ? 'Sticky Note' : 'Sticky Notes'}
          {notes.length !== filteredNotes.length && ` (Filtered from ${notes.length})`}
        </span>
        {(searchTerm || selectedColor !== 'ALL') && (
          <button
            type="button"
            className="btn-reset-filters"
            onClick={() => {
              setSearchTerm('');
              setSelectedColor('ALL');
            }}
          >
            Reset Filters
          </button>
        )}
      </div>

      {/* Loading Skeleton */}
      {isLoading ? (
        <div className={`notes-grid ${viewMode}`}>
          {[1, 2, 3].map((i) => (
            <div key={i} className="note-skeleton-card">
              <div className="skeleton-title" />
              <div className="skeleton-text" />
              <div className="skeleton-text short" />
              <div className="skeleton-footer" />
            </div>
          ))}
        </div>
      ) : filteredNotes.length > 0 ? (
        <div className={`notes-grid ${viewMode}`}>
          {filteredNotes.map((note) => (
            <NoteItem
              key={note.id}
              note={note}
              onEdit={onEditNote}
              onDelete={onDeleteNote}
              onTogglePin={onTogglePin}
              onNotify={onNotify}
            />
          ))}
        </div>
      ) : (
        /* Empty State */
        <div className="empty-notes-state">
          <div className="empty-icon-circle">
            <StickyNote size={42} className="text-indigo-500" />
          </div>
          <h3 className="empty-title">
            {searchTerm || selectedColor !== 'ALL'
              ? 'No matching notes found'
              : 'Your canvas is empty!'}
          </h3>
          <p className="empty-description">
            {searchTerm || selectedColor !== 'ALL'
              ? 'Try adjusting your search terms or resetting color filters.'
              : 'Create your first sticky note to capture thoughts, ideas, and reminders.'}
          </p>
          {onOpenCreateModal && (
            <button
              type="button"
              className="btn-create-empty"
              onClick={onOpenCreateModal}
            >
              <Plus size={18} /> Create First Note
            </button>
          )}
        </div>
      )}
    </div>
  );
};
