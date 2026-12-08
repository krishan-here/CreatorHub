import CalendarView from '../components/calendar/CalendarView';
import './Calendar.css';

function Calendar() {
  return (
    <div className='calendar-page'>
      <div className='calendar-header'>
        <div>
          <h1>Content Calendar</h1>
          <p>Plan and manage your upcoming content.</p>
        </div>
      </div>

      <CalendarView />
    </div>
  );
}

export default Calendar;
