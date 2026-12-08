import { Eye, Heart, Send, Users } from 'lucide-react';
import './OverviewCards.css';

const stats = [
  {
    title: 'Total Views',
    value: '128.5K',
    change: '+12.8%',
    description: 'vs last month',
    icon: Eye,
    color: '#6366F1',
    background: '#EEF2FF',
  },
  {
    title: 'Followers',
    value: '8,420',
    change: '+8.2%',
    description: 'vs last month',
    icon: Users,
    color: '#0D9488',
    background: '#CCFBF1',
  },
  {
    title: 'Engagement',
    value: '6.8%',
    change: '+2.4%',
    description: 'vs last month',
    icon: Heart,
    color: '#E879A0',
    background: '#FCE7F3',
  },
  {
    title: 'Published Posts',
    value: '24',
    change: '+4',
    description: 'this month',
    icon: Send,
    color: '#D97706',
    background: '#FEF3C7',
  },
];

function OverviewCards() {
  return (
    <div className='overview-grid'>
      {stats.map((stat) => {
        const Icon = stat.icon;

        return (
          <div
            className='overview-card'
            key={stat.title}>
            <div className='overview-card-top'>
              <span className='overview-title'>{stat.title}</span>

              <div
                className='overview-icon'
                style={{
                  color: stat.color,
                  backgroundColor: stat.background,
                }}>
                <Icon size={19} />
              </div>
            </div>

            <h2>{stat.value}</h2>

            <p className='overview-change'>
              <span>{stat.change}</span>
              {stat.description}
            </p>
          </div>
        );
      })}
    </div>
  );
}

export default OverviewCards;
