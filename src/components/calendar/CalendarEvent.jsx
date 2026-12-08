import './CalendarEvent.css';

function CalendarEvent({ eventInfo }) {
  const { event, timeText } = eventInfo;
  console.log(eventInfo);
  const { thumbnail, platforms, status } = event.extendedProps;

  return (
    <div className='calendar-event'>
      <img
        src={thumbnail}
        alt={event.title}
        className='calendar-event-thumbnail'
      />

      <div className='calendar-event-content'>
        <span className='calendar-event-time'>{timeText}</span>

        <h4 className='calendar-event-title'>{event.title}</h4>

        <div className='calendar-event-footer'>
          <div className='calendar-event-platforms'>
            {platforms.map((platform) => (
              <span
                key={platform}
                className={`platform-dot ${platform}`}>
                {platform === 'youtube'
                  ? 'Y'
                  : platform === 'instagram'
                    ? 'I'
                    : 'F'}
              </span>
            ))}
          </div>

          <span className={`event-status ${status}`}>{status}</span>
        </div>
      </div>
    </div>
  );
}

export default CalendarEvent;
