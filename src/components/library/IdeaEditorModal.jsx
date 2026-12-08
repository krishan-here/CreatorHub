import { Maximize2, Minimize2, Trash2, X } from 'lucide-react';
import { useState } from 'react';

import { IDEA_STATUSES } from '../../constants/constants';
import './IdeaEditorModal.css';

function IdeaEditorModal({ idea, onClose, onSave, onDelete }) {
  const [title, setTitle] = useState(idea?.title || '');
  const [script, setScript] = useState(idea?.script || '');
  const [status, setStatus] = useState(idea?.status || 'IDEA');
  const [isFullscreen, setIsFullscreen] = useState(false);

  function handleSubmit(e) {
    e.preventDefault();

    if (!title.trim()) return;

    onSave({
      title: title.trim(),
      description: '',
      script,
      status,
    });
  }

  function handleDelete() {
    const confirmed = window.confirm(
      'Are you sure you want to delete this idea? This action cannot be undone.',
    );

    if (confirmed) {
      onDelete(idea.id);
    }
  }

  return (
    <div
      className={`modal-overlay ${isFullscreen ? 'fullscreen-overlay' : ''}`}
      onClick={onClose}>
      <div
        className={`idea-editor-modal ${isFullscreen ? 'fullscreen' : ''}`}
        onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className='idea-editor-header'>
          <div>
            <span className='editor-eyebrow'>YOUR CREATIVE SPACE</span>

            <h2>{idea ? 'Edit Idea' : 'New Idea'}</h2>

            <p>A place to collect your thoughts and shape your next story.</p>
          </div>

          <div className='editor-header-actions'>
            <button
              type='button'
              className='modal-action-btn'
              onClick={() => setIsFullscreen((prev) => !prev)}
              title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
              aria-label={
                isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'
              }>
              {isFullscreen ? <Minimize2 size={19} /> : <Maximize2 size={19} />}
            </button>

            <button
              type='button'
              className='modal-close'
              onClick={onClose}
              aria-label='Close editor'>
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Editor */}
        <form onSubmit={handleSubmit}>
          <div className='idea-editor-body'>
            <div className='idea-editor-page'>
              {/* Title */}
              <div className='idea-title-wrapper'>
                <input
                  id='idea-title'
                  className='idea-title-input'
                  type='text'
                  placeholder='Give your idea a title...'
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>

              {/* Script */}
              <div className='idea-script-wrapper'>
                <div className='idea-script-heading'>
                  <span>THE SCRIPT</span>
                  <span className='writing-hint'>
                    Let your thoughts flow...
                  </span>
                </div>

                <textarea
                  id='idea-script'
                  className='idea-script-input'
                  placeholder='Start writing your story here...'
                  value={script}
                  onChange={(e) => setScript(e.target.value)}
                  spellCheck='true'
                />
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className='idea-editor-footer'>
            {idea && (
              <button
                type='button'
                className='delete-btn'
                onClick={handleDelete}>
                <Trash2 size={16} />
                Delete
              </button>
            )}

            <div className='idea-status-select'>
              <select
                id='idea-status'
                value={status}
                onChange={(e) => setStatus(e.target.value)}>
                {Object.entries(IDEA_STATUSES).map(([value, config]) => (
                  <option
                    key={value}
                    value={value}>
                    {config.label}
                  </option>
                ))}
              </select>
            </div>

            <button
              type='button'
              className='cancel-btn'
              onClick={onClose}>
              Cancel
            </button>

            <button
              type='submit'
              className='save-btn'>
              Save Idea
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default IdeaEditorModal;
