import { Save, Trash2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { AiFillInstagram } from 'react-icons/ai';
import { FaFacebook, FaYoutube } from 'react-icons/fa6';

import { BASE_URL, CONTENT_STATUSES } from '../../constants/constants';
import './ContentDetailsModal.css';

const platformInfo = {
  youtube: { label: 'YouTube', Icon: FaYoutube },
  instagram: { label: 'Instagram', Icon: AiFillInstagram },
  facebook: { label: 'Facebook', Icon: FaFacebook },
};

const Content_Statuses = Object.entries(CONTENT_STATUSES).map(
  (status) => status[0],
);

function formatDateTimeLocal(value) {
  if (!value) return '';

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return '';

  const timezoneOffset = date.getTimezoneOffset() * 60000;

  return new Date(date.getTime() - timezoneOffset).toISOString().slice(0, 16);
}

function ContentDetailsModal({ content, onClose, onDelete, onSave }) {
  console.log('ContentDetailsModal content:', content);
  const platform = content.platform?.toLowerCase();
  const platformData = platformInfo[platform];

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    caption: '',
    tags: '',
    hashtags: '',
    status: 'DRAFT',
    scheduledAt: '',
  });

  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setFormData({
      title: content.title || '',
      description: content.description || '',
      caption: content.caption || '',
      tags: Array.isArray(content.tags)
        ? content.tags.join(', ')
        : content.tags || '',
      hashtags: Array.isArray(content.hashtags)
        ? content.hashtags.join(', ')
        : content.hashtags || '',
      status: content.status || 'DRAFT',
      scheduledAt: formatDateTimeLocal(content.scheduledAt),
    });
  }, [content]);

  const videoUrl = BASE_URL + content.media.videoUrl || '';

  function handleChange(e) {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  async function handleSave(e) {
    e.preventDefault();

    const updatedContent = {
      ...formData,
      tags: formData.tags,
      hashtags: formData.hashtags,
      scheduledAt: formData.scheduledAt
        ? new Date(formData.scheduledAt).toISOString()
        : null,
    };

    try {
      setIsSaving(true);
      await onSave(content.id, updatedContent);
    } finally {
      setIsSaving(false);
    }
  }

  function handleDelete() {
    onDelete(content.id);
  }

  if (!platformData) {
    return null;
  }

  const { Icon, label } = platformData;

  return (
    <div
      className='modal-overlay'
      onClick={onClose}>
      <div
        className='content-details-modal'
        onClick={(e) => e.stopPropagation()}>
        <div className='details-modal-header'>
          <div>
            <h2>Edit Content</h2>
            <p>Update your content details and publishing information.</p>
          </div>

          <button
            onClick={onClose}
            aria-label='Close modal'>
            <X size={21} />
          </button>
        </div>

        <form onSubmit={handleSave}>
          <div className='details-modal-body'>
            {/* LEFT SIDE: EDITABLE FIELDS */}
            <div className='details-edit-section'>
              <div className={`platform-icon ${platform.toLowerCase()}`}>
                <Icon size={21} />
                <strong>{label}</strong>
              </div>

              {platform === 'youtube' && (
                <>
                  <div className='edit-field'>
                    <label htmlFor='title'>Video title</label>
                    <input
                      id='title'
                      name='title'
                      value={formData.title}
                      onChange={handleChange}
                      placeholder='Enter video title'
                    />
                  </div>

                  <div className='edit-field'>
                    <label htmlFor='description'>Description</label>
                    <textarea
                      id='description'
                      name='description'
                      value={formData.description}
                      onChange={handleChange}
                      placeholder='Write video description'
                      rows={5}
                    />
                  </div>

                  <div className='edit-field'>
                    <label htmlFor='tags'>Tags</label>
                    <input
                      id='tags'
                      name='tags'
                      value={formData.tags}
                      onChange={handleChange}
                      placeholder='travel, bangkok, thailand'
                    />
                    <small>Separate tags with commas.</small>
                  </div>
                </>
              )}

              {platform === 'instagram' && (
                <>
                  <div className='edit-field'>
                    <label htmlFor='caption'>Caption</label>
                    <textarea
                      id='caption'
                      name='caption'
                      value={formData.caption}
                      onChange={handleChange}
                      placeholder='Write your Instagram caption'
                      rows={6}
                    />
                  </div>

                  <div className='edit-field'>
                    <label htmlFor='hashtags'>Hashtags</label>
                    <input
                      id='hashtags'
                      name='hashtags'
                      value={formData.hashtags}
                      onChange={handleChange}
                      placeholder='#travel, #bangkok'
                    />
                    <small>Separate hashtags with commas.</small>
                  </div>
                </>
              )}

              {platform === 'facebook' && (
                <div className='edit-field'>
                  <label htmlFor='caption'>Caption</label>
                  <textarea
                    id='caption'
                    name='caption'
                    value={formData.caption}
                    onChange={handleChange}
                    placeholder='Write your Facebook caption'
                    rows={7}
                  />
                </div>
              )}

              <div className='edit-field'>
                <label htmlFor='status'>Publishing status</label>
                <select
                  id='status'
                  name='status'
                  value={formData.status}
                  onChange={handleChange}>
                  {Content_Statuses.map((status) => (
                    <option
                      key={status}
                      value={status}>
                      {status.charAt(0) + status.slice(1).toLowerCase()}
                    </option>
                  ))}
                </select>
              </div>

              {formData.status === 'SCHEDULED' && (
                <div className='edit-field'>
                  <label htmlFor='scheduledAt'>Scheduled date and time</label>
                  <input
                    type='datetime-local'
                    id='scheduledAt'
                    name='scheduledAt'
                    value={formData.scheduledAt}
                    onChange={handleChange}
                  />
                </div>
              )}
            </div>

            {/* RIGHT SIDE: VIDEO PREVIEW */}
            <div className='details-video-section'>
              <h3>Video Preview</h3>

              {videoUrl ? (
                <video
                  className='details-video-preview'
                  src={videoUrl}
                  controls
                  playsInline
                />
              ) : (
                <div className='details-video-placeholder'>
                  <span>No video available</span>
                </div>
              )}

              <div className='video-preview-info'>
                <span>{content.idea?.title || content.title}</span>
                <small>{content.format || 'Video'}</small>
              </div>
            </div>
          </div>

          <div className='details-modal-footer'>
            <button
              type='button'
              className='delete-content-btn'
              onClick={handleDelete}>
              <Trash2 size={16} />
              Delete content
            </button>

            <div className='details-footer-actions'>
              <button
                type='button'
                className='close-details-btn'
                onClick={onClose}>
                Cancel
              </button>

              <button
                type='submit'
                className='save-content-btn'
                disabled={isSaving}>
                <Save size={16} />
                {isSaving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ContentDetailsModal;
