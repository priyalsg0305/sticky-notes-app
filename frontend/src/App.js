import React, { useState, useEffect } from 'react';
import axios from 'axios';
import NoteForm from './components/NoteForm';
import NoteList from './components/NoteList';
import './App.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

function App() {
  const [notes, setNotes] = useState([]);
  const [editingNote, setEditingNote] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchNotes = async () => {
    setIsLoading(true);
    try {
      const response = await axios.get(`${API_URL}/notes`);
      setNotes(response.data);
      setError(null);
    } catch (err) {
      setError('Failed to load notes from backend.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchNotes();
  }, []);

  const handleSaveNote = async (noteData) => {
    setIsLoading(true);
    try {
      if (noteData.id) {
        const res = await axios.put(`${API_URL}/notes/${noteData.id}`, noteData);
        setNotes(notes.map((n) => (n.id === res.data.id ? res.data : n)));
        setEditingNote(null);
      } else {
        const res = await axios.post(`${API_URL}/notes`, noteData);
        setNotes([res.data, ...notes]);
      }
    } catch (err) {
      setError('Failed to save note.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteNote = async (id) => {
    setIsLoading(true);
    try {
      await axios.delete(`${API_URL}/notes/${id}`);
      setNotes(notes.filter((n) => n.id !== id));
      if (editingNote?.id === id) setEditingNote(null);
    } catch (err) {
      setError('Failed to delete note.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>📌 Sticky Notes App</h1>
      </header>

      {error && <div className="error-banner">{error}</div>}

      <main className="main-layout">
        <aside className="sidebar">
          <NoteForm
            currentNote={editingNote}
            onSaveNote={handleSaveNote}
            onCancelEdit={() => setEditingNote(null)}
            isLoading={isLoading}
          />
        </aside>

        <section className="content">
          <NoteList
            notes={notes}
            onEditNote={(note) => setEditingNote(note)}
            onDeleteNote={handleDeleteNote}
          />
        </section>
      </main>
    </div>
  );
}

export default App;
