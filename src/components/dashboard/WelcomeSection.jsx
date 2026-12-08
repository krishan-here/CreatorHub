import { Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import './WelcomeSection.css';

function WelcomeSection() {
  const navigate = useNavigate();

  return (
    <section className='welcome-section'>
      <div className='welcome-content'>
        <h1>Welcome back, Kishan 👋</h1>
        <p>
          Here's what's happening with your content today. Let's make something
          amazing!
        </p>
      </div>

      <button
        className='create-button'
        onClick={() => navigate('/create')}>
        <Plus size={18} />
        <span>Create Content</span>
      </button>
    </section>
  );
}

export default WelcomeSection;
