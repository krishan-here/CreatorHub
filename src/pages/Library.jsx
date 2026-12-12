import { Plus, Search } from 'lucide-react';
import { useState } from 'react';

import IdeaEditorModal from '../components/library/IdeaEditorModal';
import IdeaList from '../components/library/IdeaList';

import { useEffect } from 'react';
import {
  createIdea,
  deleteIdea,
  getAllIdea,
  updateIdea,
} from '../services/idea.service';
import './Library.css';

function Library() {
  const [idea, setIdea] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedIdea, setSelectedIdea] = useState(null);

  const filteredIdeas = idea.filter((idea) =>
    idea.title.toLowerCase().includes(search.toLowerCase()),
  );

  function handleAddIdea() {
    setSelectedIdea(null);
    setIsModalOpen(true);
  }

  function handleEditIdea(idea) {
    setSelectedIdea(idea);
    setIsModalOpen(true);
  }

  const handleCreateIdea = async (formData) => {
    console.log('calling create');

    try {
      const newIdea = await createIdea({
        title: formData.title,
        description: formData.description,
        script: formData.script,
        status: formData.status,
      });

      setIdea((prev) => [newIdea, ...prev]);

      setIsModalOpen(false);
    } catch (error) {
      setError(error.message);
    }
  };

  const handleUpdateIdea = async (formData) => {
    try {
      const updatedIdea = await updateIdea(selectedIdea.id, {
        title: formData.title,
        description: formData.description,
        script: formData.script,
        status: formData.status,
      });

      setIdea((prev) =>
        prev.map((item) => (item.id === selectedIdea.id ? updatedIdea : item)),
      );

      setIsModalOpen(false);
    } catch (error) {
      setError(error.message);
    }
  };

  const handleDeleteIdea = async (id) => {
    try {
      await deleteIdea(id);

      setIdea((prev) => prev.filter((item) => item.id !== id));
      setIsModalOpen(false);
    } catch (error) {
      setError(error.message);
    }
  };

  useEffect(() => {
    const fetchIdea = async () => {
      try {
        setLoading(true);
        setError('');

        const data = await getAllIdea();
        setIdea(data);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchIdea();
  }, []);

  if (loading) {
    return (
      <div className='library'>
        <div className='library-header'>
          <div>
            <div className='skeleton skeleton-title' />
            <div className='skeleton skeleton-subtitle' />
          </div>

          <div className='skeleton skeleton-button' />
        </div>

        <div className='skeleton-search'>
          <div className='skeleton skeleton-search-icon' />
          <div className='skeleton skeleton-search-text' />
        </div>

        <div className='skeleton-idea-list'>
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              className='skeleton-idea-card'
              key={index}>
              <div className='skeleton-idea-top'>
                <div className='skeleton skeleton-idea-title' />
                <div className='skeleton skeleton-status' />
              </div>

              <div className='skeleton skeleton-description' />
              <div className='skeleton skeleton-description short' />

              <div className='skeleton-idea-footer'>
                <div className='skeleton skeleton-date' />
                <div className='skeleton skeleton-action' />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return <p>{error}</p>;
  }

  return (
    <div className='library'>
      <div className='library-header'>
        <div>
          <h1>Idea Library</h1>
          <p>Capture your ideas and develop them into idea.</p>
        </div>

        <button onClick={handleAddIdea}>
          <Plus size={18} />
          New Idea
        </button>
      </div>

      <div className='idea-search'>
        <Search size={18} />
        <input
          type='text'
          placeholder='Search your ideas...'
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <IdeaList
        ideas={filteredIdeas}
        onEdit={handleEditIdea}
      />

      {isModalOpen && (
        <IdeaEditorModal
          idea={selectedIdea}
          onClose={() => setIsModalOpen(false)}
          onSave={selectedIdea ? handleUpdateIdea : handleCreateIdea}
          onDelete={handleDeleteIdea}
        />
      )}
    </div>
  );
}

export default Library;
