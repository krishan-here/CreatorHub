import { Eye, Trash2, Video } from 'lucide-react';
import { AiFillInstagram } from 'react-icons/ai';
import { FaFacebook, FaYoutube } from 'react-icons/fa6';
import { BASE_URL } from '../../constants/constants';

function formatDate(date) {
  if (!date) return '—';

  return new Date(date).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function PlatformIcon({ platform }) {
  const icons = {
    YOUTUBE: FaYoutube,
    INSTAGRAM: AiFillInstagram,
    FACEBOOK: FaFacebook,
  };

  const Icon = icons[platform];

  if (!Icon) return platform;

  return (
    <span className={`platform-icon ${platform.toLowerCase()}`}>
      <Icon size={14} />
      {platform}
    </span>
  );
}

function ContentTable({
  content,
  selectedIds,
  onSelectOne,
  onSelectAll,
  onRowClick,
  onDelete,
}) {
  const allSelected =
    content.length > 0 &&
    content.every((item) => selectedIds.includes(item.id));

  if (content.length === 0) {
    return (
      <div className='content-empty-state'>
        <Video size={36} />
        <h3>No content found</h3>
        <p>Try changing your filters or create some new content.</p>
      </div>
    );
  }

  return (
    <div className='content-table-wrapper'>
      <table className='content-table'>
        <thead>
          <tr>
            <th className='checkbox-column'>
              <input
                type='checkbox'
                checked={allSelected}
                onChange={onSelectAll}
                aria-label='Select all visible content'
              />
            </th>
            <th>Content</th>
            <th>Platform</th>
            <th>Status</th>
            <th>Publish date</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {content.map((item) => (
            <tr
              key={item.id}
              className={selectedIds.includes(item.id) ? 'selected-row' : ''}
              onClick={() => onRowClick(item)}>
              <td
                className='checkbox-column'
                onClick={(e) => e.stopPropagation()}>
                <input
                  type='checkbox'
                  checked={selectedIds.includes(item.id)}
                  onChange={() => onSelectOne(item.id)}
                  aria-label={`Select ${item.title}`}
                />
              </td>

              <td>
                <div className='content-title-cell'>
                  <div className='content-thumbnail'>
                    {item.media.videoUrl ? (
                      <video
                        src={BASE_URL + item.media.videoUrl}
                        muted
                        preload='metadata'
                      />
                    ) : (
                      <Video size={23} />
                    )}
                  </div>

                  <div className='content-title-info'>
                    {item.platform === 'YOUTUBE' ? (
                      <strong>{item.title}</strong>
                    ) : (
                      <strong>{item.caption}</strong>
                    )}
                    <small>{item.idea.title}</small>
                  </div>
                </div>
              </td>

              <td>
                <PlatformIcon platform={item.platform} />
              </td>

              <td>
                <span className={`content-status ${item.status.toLowerCase()}`}>
                  {item.status.toLowerCase()}
                </span>
              </td>

              <td className='date-cell'>
                {formatDate(item.scheduledAt || item.publishedAt)}
              </td>

              <td onClick={(e) => e.stopPropagation()}>
                <div className='content-row-actions'>
                  <button
                    title='View details'
                    onClick={() => onRowClick(item)}>
                    <Eye size={17} />
                  </button>

                  <button
                    title='Delete content'
                    onClick={() => onDelete(item.id)}>
                    <Trash2 size={17} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default ContentTable;
