import {
  CalendarDays,
  ChartNoAxesCombined,
  FolderOpen,
  Layers,
  LayoutDashboard,
  Library,
  Settings,
  SquarePen,
} from 'lucide-react';
import { AiFillInstagram } from 'react-icons/ai';
import { FaFacebook, FaYoutube } from 'react-icons/fa6';
import { NavLink } from 'react-router-dom';

const navigation = [
  { name: 'Overview', path: '/', icon: LayoutDashboard },
  { name: 'Library', path: '/library', icon: FolderOpen },
  { name: 'Create Content', path: '/create', icon: SquarePen },
  { name: 'Content', path: '/content', icon: Library },
  { name: 'Calendar', path: '/calendar', icon: CalendarDays },
  { name: 'Analytics', path: '/analytics', icon: ChartNoAxesCombined },
];

const platforms = [
  { name: 'YouTube', icon: FaYoutube },
  { name: 'Instagram', icon: AiFillInstagram },
  { name: 'Facebook', icon: FaFacebook },
];

function Sidebar() {
  return (
    <aside className='sidebar'>
      <div className='sidebar-brand'>
        <Layers size={24} />
        <span>CreatorHub</span>
      </div>

      <div className='sidebar-section'>
        <p className='sidebar-label'>WORKSPACE</p>

        <nav>
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.name}
                to={item.path}
                end={item.path === '/'}
                className={({ isActive }) =>
                  `sidebar-link ${isActive ? 'active' : ''}`
                }>
                <Icon size={19} />
                <span>{item.name}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className='sidebar-section'>
        <p className='sidebar-label'>PLATFORMS</p>

        {platforms.map((platform) => {
          const Icon = platform.icon;

          return (
            <div
              className='sidebar-link'
              key={platform.name}>
              <Icon size={19} />
              <span>{platform.name}</span>
            </div>
          );
        })}
      </div>

      <div className='sidebar-bottom'>
        <div className='sidebar-link'>
          <Settings size={19} />
          <span>Settings</span>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
