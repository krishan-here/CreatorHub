import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/react/daygrid';
import interactionPlugin from '@fullcalendar/react/interaction';
import themePlugin from '@fullcalendar/react/themes/breezy';
import timeGridPlugin from '@fullcalendar/react/timegrid';

import { useEffect, useState } from 'react';
import { AiFillInstagram } from 'react-icons/ai';
import { FaFacebook, FaYoutube } from 'react-icons/fa6';

import '@fullcalendar/react/skeleton.css';
import '@fullcalendar/react/themes/breezy/palettes/indigo.css';
import '@fullcalendar/react/themes/breezy/theme.css';

import { BASE_URL } from '../../constants/constants';
import { getAllContent } from '../../services/idea.service';
import './CalendarView.css';
import EventPreview from './EventPreview';

const platformIcons = {
  YOUTUBE: FaYoutube,
  INSTAGRAM: AiFillInstagram,
  FACEBOOK: FaFacebook,
};

function CalendarView() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [hoveredEvent, setHoveredEvent] = useState(null);
  const [previewPosition, setPreviewPosition] = useState({
    x: 0,
    y: 0,
  });

  function renderEventContent(eventInfo) {
    const platform = eventInfo.event.extendedProps.platform;
    const PlatformIcon = platformIcons[platform];

    return (
      <div className={`calendar-event-content ${platform?.toLowerCase()}`}>
        <div className='calendar-event-heading'>
          {PlatformIcon && <PlatformIcon size={13} />}

          <span className='calendar-event-time'>{eventInfo.timeText}</span>
        </div>

        <div className='calendar-event-title'>{eventInfo.event.title}</div>
      </div>
    );
  }

  useEffect(() => {
    const fetchContent = async () => {
      try {
        const data = await getAllContent();

        const calendarEvents = data
          .filter((item) => item.scheduledAt)
          .map((item) => ({
            id: item.id,
            title: item.title || item.caption || item.idea.title,
            start: item.scheduledAt,

            // Event appearance
            backgroundColor: '#f8fafc',
            borderColor: '#e2e8f0',
            textColor: '#1e293b',

            extendedProps: {
              platform: item.platform,
              status: item.status.toLowerCase(),
              thumbnail: item.media?.videoUrl
                ? `${BASE_URL}${item.media.videoUrl}`
                : null,
              ideaTitle: item.idea.title,
            },
          }));

        setEvents(calendarEvents);
      } catch (error) {
        setError(error.message || 'Failed to load calendar events');
      } finally {
        setLoading(false);
      }
    };

    fetchContent();
  }, []);

  if (loading) {
    return (
      <div className='calendar-container calendar-message'>
        Loading calendar...
      </div>
    );
  }

  if (error) {
    return (
      <div className='calendar-container calendar-message calendar-error'>
        {error}
      </div>
    );
  }

  return (
    <div className='calendar-container'>
      <FullCalendar
        plugins={[
          themePlugin,
          dayGridPlugin,
          timeGridPlugin,
          interactionPlugin,
        ]}
        initialView='dayGridMonth'
        headerToolbar={{
          left: 'prev,next today',
          center: 'title',
          right: 'dayGridMonth,timeGridWeek',
        }}
        events={events}
        eventContent={renderEventContent}
        displayEventTime={true}
        dayMaxEvents={3}
        eventDisplay='block'
        height='auto'
        editable={true}
        selectable={true}
        eventMouseEnter={(info) => {
          setHoveredEvent(info.event);

          setPreviewPosition({
            x: info.jsEvent.clientX,
            y: info.jsEvent.clientY,
          });
        }}
        eventMouseLeave={() => {
          setHoveredEvent(null);
        }}
        eventDragStart={() => {
          setHoveredEvent(null);
        }}
      />

      {hoveredEvent && (
        <div
          className='event-preview-wrapper'
          style={{
            position: 'fixed',
            left: previewPosition.x + 15,
            top: previewPosition.y + 15,
            zIndex: 9999,
            pointerEvents: 'none',
          }}>
          <EventPreview event={hoveredEvent} />
        </div>
      )}
    </div>
  );
}

export default CalendarView;
