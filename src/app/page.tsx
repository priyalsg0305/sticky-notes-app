'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { NoteForm, NoteData } from '@/components/NoteForm';
import { NoteList } from '@/components/NoteList';
import { Note } from '@/lib/csvStorage';
import {
  StickyNote,
  RefreshCw,
  Sparkles,
  FileSpreadsheet,
  AlertCircle,
  CheckCircle2,
  X
} from 'lucide-react';

export default function HomePage() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [editingNote, setEditingNote] = useState<NoteData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const showNotification = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 3500);
  };

  // Fetch all notes from the CSV-backed API
  const fetchNotes = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/notes', { cache: 'no-store' });
      if (!response.ok) {
        throw new Error(`Failed to load notes (${response.status})`);
      }
      const data = await response.json();
      setNotes(data);
    } catch (err) {
      console.error('Fetch error:', err);
      setError(err instanceof Error ? err.message : 'Failed to connect to CSV backend');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNotes();
  }, [fetchNotes]);

  // Create or Update Note
  const handleSaveNote = async (noteData: NoteData) => {
    setIsLoading(true);
    setError(null);

    try {
      if (noteData.id) {
        // PUT update
        const response = await fetch(`/api/notes/${noteData.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: noteData.title,
            content: noteData.content,
            color: noteData.color,
            pinned: noteData.pinned
          })
        });

        if (!response.ok) {
          throw new Error('Failed to update note');
        }

        const updated = await response.json();
        setNotes((prev) => prev.map((n) => (n.id === updated.id ? updated : n)));
        setEditingNote(null);
        showNotification('Sticky note updated successfully!');
      } else {
        // POST create
        const response = await fetch('/api/notes', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: noteData.title,
            content: noteData.content,
            color: noteData.color,
            pinned: false
          })
        });

        if (!response.ok) {
          throw new Error('Failed to create note');
        }

        const newNote = await response.json();
        setNotes((prev) => [newNote, ...prev]);
        showNotification('New sticky note created!');
      }
    } catch (err) {
      console.error('Save error:', err);
      const message = err instanceof Error ? err.message : 'Error saving note to CSV';
      setError(message);
      showNotification(message, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  // Delete Note
  const handleDeleteNote = async (id: string) => {
    setIsLoading(true);
    try {
      const response = await fetch(`/api/notes/${id}`, {
        method: 'DELETE'
      });

      if (!response.ok) {
        throw new Error('Failed to delete note');
      }

      setNotes((prev) => prev.filter((n) => n.id !== id));
      if (editingNote?.id === id) {
        setEditingNote(null);
      }
      showNotification('Note deleted');
    } catch (err) {
      console.error('Delete error:', err);
      showNotification(err instanceof Error ? err.message : 'Failed to delete note', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  // Toggle Pin Note
  const handleTogglePin = async (note: Note) => {
    try {
      const updatedPinned = !note.pinned;
      const response = await fetch(`/api/notes/${note.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pinned: updatedPinned })
      });

      if (response.ok) {
        const updated = await response.json();
        setNotes((prev) => prev.map((n) => (n.id === updated.id ? updated : n)));
        showNotification(updatedPinned ? 'Note pinned to top' : 'Note unpinned');
      }
    } catch (err) {
      console.error('Pin error:', err);
    }
  };

  return (
    <div className="app-layout">
      {/* Toast notification */}
      {toast && (
        <div className={`toast-notification ${toast.type}`}>
          {toast.type === 'success' ? (
            <CheckCircle2 size={18} />
          ) : (
            <AlertCircle size={18} />
          )}
          <span>{toast.message}</span>
          <button
            type="button"
            className="toast-close"
            onClick={() => setToast(null)}
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* Header */}
      <header className="app-header">
        <div className="header-container">
          <div className="brand-group">
            <div className="brand-icon">
              <StickyNote size={28} className="text-amber-500" />
            </div>
            <div>
              <h1 className="brand-title">Sticky Notes</h1>
              <div className="brand-subtitle">
                <FileSpreadsheet size={13} /> Saved in Real CSV File Storage
              </div>
            </div>
          </div>

          <div className="header-actions">
            <div className="notes-counter">
              <span className="counter-number">{notes.length}</span>
              <span className="counter-label">
                {notes.length === 1 ? 'Note' : 'Notes'}
              </span>
            </div>

            <button
              type="button"
              className="btn-header-action"
              onClick={fetchNotes}
              title="Refresh notes list"
            >
              <RefreshCw size={16} className={isLoading ? 'animate-spin' : ''} />
              <span className="btn-label">Refresh</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="main-content">
        {error && (
          <div className="error-banner">
            <AlertCircle size={20} />
            <div className="error-text">
              <strong>Backend Storage Error:</strong> {error}
            </div>
            <button
              type="button"
              className="btn-retry"
              onClick={fetchNotes}
            >
              Retry
            </button>
          </div>
        )}

        {/* Responsive Dual Layout */}
        <div className="sticky-app-grid">
          {/* Left / Top Section: Form */}
          <section className="form-sidebar">
            <NoteForm
              currentNote={editingNote}
              onSaveNote={handleSaveNote}
              onCancelEdit={() => setEditingNote(null)}
              isLoading={isLoading}
            />

            {/* Quick Tips Box */}
            <div className="tips-card">
              <h3 className="tips-title">
                <Sparkles size={16} className="text-amber-500" /> Quick Tips
              </h3>
              <ul className="tips-list">
                <li>Click the 📍 pin icon on any note to keep it at the top.</li>
                <li>Filter notes by color using the dropdown control.</li>
                <li>Your notes auto-sync directly into local <code>data.csv</code>.</li>
              </ul>
            </div>
          </section>

          {/* Right / Main Section: Notes Display Grid */}
          <section className="notes-main-area">
            <NoteList
              notes={notes}
              onEditNote={(note) => {
                setEditingNote(note);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onDeleteNote={handleDeleteNote}
              onTogglePin={handleTogglePin}
              onNotify={(msg) => showNotification(msg)}
              onOpenCreateModal={() => {
                setEditingNote(null);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              isLoading={isLoading}
            />
          </section>
        </div>
      </main>

      {/* Footer */}
      <footer className="app-footer">
        <div className="footer-content">
          <p>© 2026 Sticky Notes Application — Fast CSV Storage & Responsive React Frontend</p>
        </div>
      </footer>
    </div>
  );
}
