import { CalendarDays, Clock3 } from 'lucide-react';
import { AiFillInstagram } from 'react-icons/ai';
import { FaFacebook, FaYoutube } from 'react-icons/fa6';

import './EventPreview.css';

const platformInfo = {
  YOUTUBE: {
    label: 'YouTube',
    Icon: FaYoutube,
    className: 'youtube',
  },
  INSTAGRAM: {
    label: 'Instagram',
    Icon: AiFillInstagram,
    className: 'instagram',
  },
  FACEBOOK: {
    label: 'Facebook',
    Icon: FaFacebook,
    className: 'facebook',
  },
};

function EventPreview({ event }) {
  if (!event) return null;

  const { title, start, extendedProps } = event;
  const { thumbnail, platform, status, ideaTitle } = extendedProps;

  const platformData = platformInfo[platform];
  const PlatformIcon = platformData?.Icon;

  const formattedDate = start?.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  const formattedTime = start?.toLocaleTimeString('en-IN', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });

  return (
    <div className={`event-preview ${platformData?.className || ''}`}>
      <div className='event-preview-media'>
        {thumbnail ? (
          <video
            src={thumbnail}
            muted
            loop
            playsInline
            preload='metadata'
            aria-label={`Preview of ${title}`}
          />
        ) : (
          <div className='event-preview-placeholder'>
            <span>Video preview</span>
          </div>
        )}
      </div>

      <div className='event-preview-details'>
        <div className='event-preview-top'>
          {platformData && (
            <span className='event-preview-platform'>
              <PlatformIcon size={15} />
              {platformData.label}
            </span>
          )}

          <span className={`event-preview-status ${status}`}>
            <span className='status-dot' />
            {status}
          </span>
        </div>

        <h4>{title}</h4>

        {ideaTitle && ideaTitle !== title && (
          <p className='event-preview-idea'>Idea: {ideaTitle}</p>
        )}

        <div className='event-preview-divider' />

        <div className='event-preview-date'>
          <CalendarDays size={16} />
          <span>{formattedDate}</span>
        </div>

        <div className='event-preview-date'>
          <Clock3 size={16} />
          <span>{formattedTime}</span>
        </div>
      </div>
    </div>
  );
}

export default EventPreview;
