import { ChevronRight, FileText } from 'lucide-react';
import { IDEA_STATUSES } from '../../constants/constants';
import './IdeaList.css';

function IdeaList({ ideas, onEdit }) {
  if (ideas.length === 0) {
    return (
      <div className='empty-idea'>
        <FileText size={32} />
        <h3>No ideas found</h3>
        <p>Try another search or create a new idea.</p>
      </div>
    );
  }

  return (
    <div className='idea-list'>
      {ideas.map((idea) => (
        <button
          className='idea-item'
          key={idea.id}
          onClick={() => onEdit(idea)}>
          <div className='idea-item-icon'>
            <FileText size={20} />
          </div>

          <div className='idea-item-info'>
            <h3>{idea.title}</h3>
            {/* <p>{idea.description || 'No description added yet.'}</p> */}
          </div>

          <div className='idea-item-meta'>
            <span className={`idea-status ${IDEA_STATUSES[idea.status].color}`}>
              {IDEA_STATUSES[idea.status].label || idea.status}
            </span>

            {/* <span className='idea-updated'>
              <Clock size={13} />
              {idea.updatedAt.toLocaleString()}
            </span> */}
          </div>

          <ChevronRight
            size={18}
            className='idea-chevron'
          />
        </button>
      ))}
    </div>
  );
}

export default IdeaList;
