import { useState } from 'react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import './PerformanceChart.css';

const weeklyData = [
  { date: 'Mon', views: 1200 },
  { date: 'Tue', views: 1800 },
  { date: 'Wed', views: 1500 },
  { date: 'Thu', views: 2400 },
  { date: 'Fri', views: 2100 },
  { date: 'Sat', views: 3200 },
  { date: 'Sun', views: 3800 },
];

const monthlyData = [
  { date: '1 Dec', views: 1200 },
  { date: '3 Dec', views: 1800 },
  { date: '5 Dec', views: 1500 },
  { date: '7 Dec', views: 2400 },
  { date: '9 Dec', views: 2100 },
  { date: '11 Dec', views: 3200 },
  { date: '13 Dec', views: 3800 },
  { date: '15 Dec', views: 2900 },
  { date: '17 Dec', views: 4200 },
  { date: '19 Dec', views: 3500 },
  { date: '21 Dec', views: 4800 },
  { date: '23 Dec', views: 4100 },
  { date: '25 Dec', views: 5300 },
  { date: '27 Dec', views: 4700 },
  { date: '29 Dec', views: 6000 },
];

function PerformanceChart() {
  const [period, setPeriod] = useState('7 days');

  const chartData = period === '7 days' ? weeklyData : monthlyData;

  return (
    <section className='performance-section'>
      <div className='performance-header'>
        <div>
          <h2>Performance Analytics</h2>
          <p>Track how your content is performing</p>
        </div>

        <div className='period-filter'>
          <button
            className={period === '7 days' ? 'active' : ''}
            onClick={() => setPeriod('7 days')}>
            7 days
          </button>

          <button
            className={period === '30 days' ? 'active' : ''}
            onClick={() => setPeriod('30 days')}>
            30 days
          </button>
        </div>
      </div>

      <div className='chart-container'>
        <ResponsiveContainer
          width='100%'
          height='100%'>
          <LineChart data={chartData}>
            <CartesianGrid
              strokeDasharray='3 3'
              vertical={false}
            />

            <XAxis dataKey='date' />

            <YAxis />

            <Tooltip />

            <Line
              type='monotone'
              dataKey='views'
              stroke='#6366f1'
              strokeWidth={3}
              dot={false}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}

export default PerformanceChart;
