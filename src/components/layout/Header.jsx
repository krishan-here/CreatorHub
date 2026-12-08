import { Bell, ChevronDown, Search } from 'lucide-react';

function Header() {
  return (
    <header className='header'>
      <div className='header-search'>
        <Search size={18} />
        <input
          type='text'
          placeholder='Search your content...'
        />
        <span className='search-shortcut'>⌘ K</span>
      </div>

      <div className='header-actions'>
        <button
          className='icon-button'
          aria-label='Notifications'>
          <Bell size={19} />
        </button>

        <div className='profile'>
          <div className='profile-avatar'>K</div>

          <div className='profile-info'>
            <span className='profile-name'>Creator</span>
            <span className='profile-role'>Personal workspace</span>
          </div>

          <ChevronDown size={16} />
        </div>
      </div>
    </header>
  );
}

export default Header;
