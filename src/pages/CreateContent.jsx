import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  UploadCloud,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { AiFillInstagram } from 'react-icons/ai';
import { FaFacebook, FaYoutube } from 'react-icons/fa6';
import { useNavigate } from 'react-router-dom';

import { IDEA_STATUSES } from '../constants/constants';
import { createContentSubmission, getAllIdea } from '../services/idea.service';
import { uploadVideoDirect } from '../services/uploadToCloudinary';
import './CreateContent.css';
import { validateSchedule, validateStep } from './createContent.validation';

const STEPS = ['Select Idea', 'Upload Video', 'Select Platform'];
const MAX_VIDEO_SIZE = 100 * 1024 * 1024; // 100 MB

const PLATFORM_NAMES = {
  youtube: 'YouTube',
  instagram: 'Instagram',
  facebook: 'Facebook',
};

const PLATFORM_ENUMS = {
  youtube: 'YOUTUBE',
  instagram: 'INSTAGRAM',
  facebook: 'FACEBOOK',
};

function CreateContent() {
  const navigate = useNavigate();

  // Milestone navigation
  const [currentStep, setCurrentStep] = useState(1);

  // Idea selection
  const [ideas, setIdeas] = useState([]);
  const [selectedIdea, setSelectedIdea] = useState(null);
  const [loadingIdeas, setLoadingIdeas] = useState(true);
  const [ideasError, setIdeasError] = useState('');

  // Video
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [videoPreview, setVideoPreview] = useState('');

  // Platforms
  const [activePlatform, setActivePlatform] = useState('youtube');
  const [selectedPlatforms, setSelectedPlatforms] = useState([
    'youtube',
    'instagram',
  ]);

  // Platform-specific information
  const [contentData, setContentData] = useState({
    youtube: {
      title: '',
      description: '',
      tags: '',
    },
    instagram: {
      caption: '',
      hashtags: '',
    },
    facebook: {
      caption: '',
    },
  });

  // Scheduling
  const [scheduleData, setScheduleData] = useState({
    youtube: '',
    instagram: '',
    facebook: '',
  });

  // Submission
  const [isSaving, setIsSaving] = useState(false);
  const [validationError, setValidationError] = useState('');
  const [isComplete, setIsComplete] = useState(false);
  const [progress, setProgress] = useState(0);
  const [submissionStage, setSubmissionStage] = useState('');
  const [savedAsScheduled, setSavedAsScheduled] = useState(false);

  // Fetch existing ideas
  useEffect(() => {
    const fetchIdeas = async () => {
      try {
        setLoadingIdeas(true);
        const data = await getAllIdea();
        setIdeas(data);
      } catch (error) {
        setIdeasError(error.message);
      } finally {
        setLoadingIdeas(false);
      }
    };

    fetchIdeas();
  }, []);

  // Generate video preview URL
  useEffect(() => {
    if (!selectedVideo) {
      setVideoPreview('');
      return;
    }

    const videoUrl = URL.createObjectURL(selectedVideo);
    setVideoPreview(videoUrl);

    return () => URL.revokeObjectURL(videoUrl);
  }, [selectedVideo]);

  // Update platform fields
  function handleFieldChange(platform, field, value) {
    setContentData((prev) => ({
      ...prev,
      [platform]: {
        ...prev[platform],
        [field]: value,
      },
    }));
  }

  // Update schedule
  function handleScheduleChange(platform, value) {
    setScheduleData((prev) => ({
      ...prev,
      [platform]: value,
    }));
  }

  // Select / deselect platform
  function togglePlatform(platform) {
    setSelectedPlatforms((prev) => {
      const updated = prev.includes(platform)
        ? prev.filter((item) => item !== platform)
        : [...prev, platform];

      if (!updated.includes(activePlatform) && updated.length > 0) {
        setActivePlatform(updated[0]);
      }

      return updated;
    });

    setValidationError('');
  }

  // Select video
  function handleVideoChange(e) {
    const file = e.target.files?.[0];

    if (file) {
      if (file.size > MAX_VIDEO_SIZE) {
        setValidationError(
          'Video file is too large. Please select a video smaller than 100 MB.',
        );
        return;
      }
      setSelectedVideo(file);
      setValidationError('');
    }
  }

  // Remove video
  function handleRemoveVideo() {
    setSelectedVideo(null);

    const input = document.getElementById('reel-upload');

    if (input) {
      input.value = '';
    }
  }

  // Move to next milestone
  function handleNext() {
    const error = validateStep(currentStep, {
      selectedIdea,
      selectedVideo,
      selectedPlatforms,
      contentData,
    });

    if (error) {
      setValidationError(error);
      return;
    }

    setValidationError('');
    setCurrentStep((prev) => Math.min(prev + 1, 3));
  }

  // Move to previous milestone
  function handleBack() {
    setValidationError('');
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  }

  // Prepare platform-specific API payload
  function getPlatformPayload(platform, isScheduled) {
    const data = contentData[platform];

    const payload = {
      platform: PLATFORM_ENUMS[platform],
      status: isScheduled ? 'SCHEDULED' : 'DRAFT',
    };

    if (platform === 'youtube') {
      payload.title = data.title.trim();
      payload.description = data.description.trim();
      payload.tags = data.tags.trim();
    }

    if (platform === 'instagram') {
      payload.caption = data.caption.trim();
      payload.hashtags = data.hashtags.trim();
    }

    if (platform === 'facebook') {
      payload.caption = data.caption.trim();
    }

    if (isScheduled && scheduleData[platform]) {
      payload.scheduledAt = new Date(scheduleData[platform]).toISOString();
    }

    return payload;
  }

  // Save content to database
  async function handleSave(isScheduled = false) {
    if (isSaving) return;

    const error = [1, 2, 3]
      .map((step) =>
        validateStep(step, {
          selectedIdea,
          selectedVideo,
          selectedPlatforms,
          contentData,
        }),
      )
      .find(Boolean);

    if (error) {
      setValidationError(error);
      return;
    }

    if (isScheduled) {
      const result = validateSchedule(
        selectedPlatforms,
        scheduleData,
        PLATFORM_NAMES,
      );

      if (result.error) {
        setValidationError(result.error);
        setActivePlatform(result.platform);
        return;
      }
    }

    setProgress(0);
    setSubmissionStage('Preparing your upload...');
    setValidationError('');
    setIsSaving(true);

    try {
      // Stage 1: Upload video directly to Cloudinary
      setSubmissionStage('Uploading your video...');

      const uploadedAsset = await uploadVideoDirect(
        selectedIdea.id,
        selectedVideo,
        setProgress,
      );

      // Stage 2: Submit Media + all platform Content records together
      setSubmissionStage('Saving your content...');

      const contents = selectedPlatforms.map((platform) => ({
        ...getPlatformPayload(platform, isScheduled),
        status: isScheduled ? 'SCHEDULED' : 'DRAFT',
      }));

      await createContentSubmission({
        ideaId: selectedIdea.id,
        media: {
          publicId: uploadedAsset.publicId,
          type: 'VIDEO',
        },
        contents,
      });

      setSavedAsScheduled(isScheduled);
      setIsComplete(true);
    } catch (error) {
      setValidationError(
        error.response?.data?.message ||
          error.message ||
          'Something went wrong while saving your content.',
      );
    } finally {
      setIsSaving(false);
      setSubmissionStage('');
    }
  }

  return (
    <div className='create-content'>
      {/* Page Header */}
      <div className='create-content-header'>
        <div>
          <h1>Create Content</h1>
          <p>Prepare your existing ideas for your social platforms.</p>
        </div>
      </div>

      {/* Milestone Navigation */}
      <div className='creation-steps'>
        {STEPS.map((step, index) => {
          const stepNumber = index + 1;

          return (
            <div
              key={step}
              className={`creation-step ${
                isComplete || currentStep > stepNumber
                  ? 'completed'
                  : currentStep === stepNumber
                    ? 'active'
                    : ''
              }`}>
              <div className='step-number'>
                {isComplete || currentStep > stepNumber ? (
                  <Check size={16} />
                ) : (
                  stepNumber
                )}
              </div>

              <span>{step}</span>
            </div>
          );
        })}
      </div>
      {/* Upload Progress Screen */}
      {isSaving && (
        <div className='upload-progress-screen'>
          <div className='upload-progress-icon'>
            <UploadCloud size={36} />
          </div>

          <h2>Preparing your content</h2>

          <p>{submissionStage}</p>

          {submissionStage === 'Uploading your video...' ? (
            <>
              <div className='progress-bar-container'>
                <div
                  className='progress-bar-fill'
                  style={{ width: `${progress}%` }}
                />
              </div>

              <div className='progress-details'>
                <span>Uploading video</span>
                <strong>{Math.round(progress)}%</strong>
              </div>
            </>
          ) : (
            <div className='progress-indeterminate'>
              <div className='progress-indeterminate-fill' />
            </div>
          )}

          <span className='upload-progress-note'>
            Please don't close or refresh this page.
          </span>
        </div>
      )}
      {/* Success Screen */}
      {isComplete && (
        <div className='creation-success'>
          <div className='success-icon'>
            <CheckCircle2 size={42} />
          </div>

          <h2>
            {savedAsScheduled
              ? 'Content scheduled successfully!'
              : 'Content saved successfully!'}
          </h2>

          <p>
            {savedAsScheduled
              ? 'Your content and publishing schedule have been saved. You can manage your upcoming posts from My Content.'
              : 'Your video and platform details have been saved as drafts. You can review and manage them from My Content.'}
          </p>

          <button
            type='button'
            className='view-content-btn'
            onClick={() => navigate('/content')}>
            View My Content
            <ArrowRight size={18} />
          </button>
        </div>
      )}

      {/* Step 1: Select Idea */}
      {!isComplete && !isSaving && currentStep === 1 && (
        <div className='composer-section'>
          <div className='section-heading'>
            <h2>Select an Idea</h2>
            <p>Choose an existing idea from your Content Library.</p>
          </div>

          {loadingIdeas ? (
            <div className='idea-list-content idea-list-skeleton'>
              {Array.from({ length: 4 }).map((_, index) => (
                <div
                  className='idea-card skeleton-idea-card'
                  key={index}>
                  <div className='idea-card-content'>
                    <div className='create-skeleton skeleton-idea-title' />
                    <div className='create-skeleton skeleton-idea-description' />
                    <div className='create-skeleton skeleton-idea-description short' />
                    <div className='create-skeleton skeleton-idea-status' />
                  </div>
                </div>
              ))}
            </div>
          ) : ideasError ? (
            <p className='validation-error'>{ideasError}</p>
          ) : ideas.length === 0 ? (
            <p>No content found. Create an idea in Content Library first.</p>
          ) : (
            <div className='idea-list-content'>
              {ideas.map((idea) => (
                <div
                  key={idea.id}
                  className={`idea-card ${
                    selectedIdea?.id === idea.id ? 'selected' : ''
                  }`}
                  onClick={() => {
                    setSelectedIdea(idea);
                    setValidationError('');
                  }}>
                  <div className='idea-card-content'>
                    <h3>{idea.title}</h3>
                    {idea.description && <p>{idea.description}</p>}
                    <span
                      className={`idea-status ${IDEA_STATUSES[idea.status].color}`}>
                      {idea.status}
                    </span>
                  </div>

                  {selectedIdea?.id === idea.id && <Check size={20} />}
                </div>
              ))}
            </div>
          )}

          {selectedIdea && (
            <div className='selected-idea-summary'>
              <strong>Selected:</strong> {selectedIdea.title}
            </div>
          )}
        </div>
      )}

      {/* Step 2: Upload Video */}
      {!isComplete && !isSaving && currentStep === 2 && (
        <div className='composer-section'>
          <div className='section-heading'>
            <h2>Upload Video</h2>
            <p>Upload the Reel video for "{selectedIdea?.title}".</p>
          </div>

          <div className='upload-preview-section'>
            <div className='video-upload-section'>
              <label
                htmlFor='reel-upload'
                className='video-upload-box'>
                <div className='upload-icon'>
                  <UploadCloud size={26} />
                </div>

                <strong>
                  {selectedVideo ? 'Choose another video' : 'Upload your video'}
                </strong>

                <span>
                  {selectedVideo
                    ? selectedVideo.name
                    : 'MP4, MOV or other supported video formats'}
                </span>
              </label>

              <input
                id='reel-upload'
                type='file'
                accept='video/mp4,video/quicktime,video/webm'
                onChange={handleVideoChange}
                hidden
              />

              {selectedVideo && (
                <div className='video-details'>
                  <span>
                    {(selectedVideo.size / (1024 * 1024)).toFixed(2)} MB
                  </span>

                  <button
                    type='button'
                    className='remove-video-btn'
                    onClick={handleRemoveVideo}>
                    <X size={16} />
                    Remove video
                  </button>
                </div>
              )}
            </div>

            {videoPreview && (
              <div className='video-preview-container'>
                <video
                  src={videoPreview}
                  controls
                  className='preview-video'
                />
              </div>
            )}
          </div>
        </div>
      )}

      {/* Step 3: Select Platforms */}
      {!isComplete && !isSaving && currentStep === 3 && (
        <div className='composer-section'>
          <div className='section-heading'>
            <h2>Select Platforms</h2>
            <p>
              Choose where you want to publish this Reel and enter the
              platform-specific details.
            </p>
          </div>

          {/* Platform Selector */}
          <div className='platform-selector-section'>
            <div className='platform-selector'>
              <button
                type='button'
                className={`platform-option ${
                  activePlatform === 'youtube' ? 'active' : ''
                }`}
                onClick={() => setActivePlatform('youtube')}>
                <FaYoutube size={20} />
                <span>YouTube</span>
                <input
                  type='checkbox'
                  checked={selectedPlatforms.includes('youtube')}
                  onChange={() => togglePlatform('youtube')}
                  onClick={(e) => e.stopPropagation()}
                />
              </button>

              <button
                type='button'
                className={`platform-option ${
                  activePlatform === 'instagram' ? 'active' : ''
                }`}
                onClick={() => setActivePlatform('instagram')}>
                <AiFillInstagram size={20} />
                <span>Instagram</span>
                <input
                  type='checkbox'
                  checked={selectedPlatforms.includes('instagram')}
                  onChange={() => togglePlatform('instagram')}
                  onClick={(e) => e.stopPropagation()}
                />
              </button>

              <button
                type='button'
                className={`platform-option ${
                  activePlatform === 'facebook' ? 'active' : ''
                }`}
                onClick={() => setActivePlatform('facebook')}>
                <FaFacebook size={20} />
                <span>Facebook</span>
                <input
                  type='checkbox'
                  checked={selectedPlatforms.includes('facebook')}
                  onChange={() => togglePlatform('facebook')}
                  onClick={(e) => e.stopPropagation()}
                />
              </button>
            </div>
          </div>

          {selectedPlatforms.length === 0 ? (
            <p className='validation-error'>
              Select at least one platform to continue.
            </p>
          ) : (
            <>
              {/* Platform Specific Fields */}
              <div className='platform-fields'>
                {activePlatform === 'youtube' &&
                  selectedPlatforms.includes('youtube') && (
                    <div className='platform-form'>
                      <h2>YouTube Details</h2>
                      <p>Prepare your YouTube video information.</p>

                      <div className='form-group'>
                        <label htmlFor='youtube-title'>Video Title</label>
                        <input
                          id='youtube-title'
                          type='text'
                          placeholder='Enter your video title...'
                          value={contentData.youtube.title}
                          onChange={(e) =>
                            handleFieldChange(
                              'youtube',
                              'title',
                              e.target.value,
                            )
                          }
                        />
                      </div>

                      <div className='form-group'>
                        <label htmlFor='youtube-description'>
                          Video Description
                        </label>
                        <textarea
                          id='youtube-description'
                          rows={7}
                          placeholder='Write your video description...'
                          value={contentData.youtube.description}
                          onChange={(e) =>
                            handleFieldChange(
                              'youtube',
                              'description',
                              e.target.value,
                            )
                          }
                        />
                      </div>

                      <div className='form-group'>
                        <label htmlFor='youtube-tags'>Tags</label>
                        <input
                          id='youtube-tags'
                          type='text'
                          placeholder='travel, backpacking, India...'
                          value={contentData.youtube.tags}
                          onChange={(e) =>
                            handleFieldChange('youtube', 'tags', e.target.value)
                          }
                        />
                        <small>Separate tags with commas.</small>
                      </div>
                    </div>
                  )}

                {activePlatform === 'instagram' &&
                  selectedPlatforms.includes('instagram') && (
                    <div className='platform-form'>
                      <h2>Instagram Details</h2>
                      <p>Prepare your Instagram Reel.</p>

                      <div className='form-group'>
                        <label htmlFor='instagram-caption'>Caption</label>
                        <textarea
                          id='instagram-caption'
                          rows={7}
                          placeholder='Write your Instagram caption...'
                          value={contentData.instagram.caption}
                          onChange={(e) =>
                            handleFieldChange(
                              'instagram',
                              'caption',
                              e.target.value,
                            )
                          }
                        />
                      </div>

                      <div className='form-group'>
                        <label htmlFor='instagram-hashtags'>Hashtags</label>
                        <input
                          id='instagram-hashtags'
                          type='text'
                          placeholder='#travel #backpacking...'
                          value={contentData.instagram.hashtags}
                          onChange={(e) =>
                            handleFieldChange(
                              'instagram',
                              'hashtags',
                              e.target.value,
                            )
                          }
                        />
                        <small>Add hashtags relevant to your content.</small>
                      </div>
                    </div>
                  )}

                {activePlatform === 'facebook' &&
                  selectedPlatforms.includes('facebook') && (
                    <div className='platform-form'>
                      <h2>Facebook Details</h2>
                      <p>Prepare your Facebook Reel.</p>

                      <div className='form-group'>
                        <label htmlFor='facebook-caption'>Caption</label>
                        <textarea
                          id='facebook-caption'
                          rows={7}
                          placeholder='Write your Facebook caption...'
                          value={contentData.facebook.caption}
                          onChange={(e) =>
                            handleFieldChange(
                              'facebook',
                              'caption',
                              e.target.value,
                            )
                          }
                        />
                      </div>
                    </div>
                  )}
              </div>

              {/* Scheduling */}
              <div className='schedule-section'>
                <h2>Schedule Publishing</h2>
                <p>
                  Choose a separate publishing date and time for each selected
                  platform. Leave it empty if you only want to save a draft.
                </p>

                {selectedPlatforms.map((platform) => (
                  <div
                    className='form-group'
                    key={platform}>
                    <label htmlFor={`${platform}-schedule`}>
                      {PLATFORM_NAMES[platform]} Schedule
                    </label>

                    <input
                      id={`${platform}-schedule`}
                      type='datetime-local'
                      min={new Date(
                        Date.now() - new Date().getTimezoneOffset() * 60000,
                      )
                        .toISOString()
                        .slice(0, 16)}
                      value={scheduleData[platform]}
                      onChange={(e) =>
                        handleScheduleChange(platform, e.target.value)
                      }
                    />
                  </div>
                ))}
              </div>

              {/* Platform Preview */}
              <div className='platform-preview'>
                <div className='preview-header'>
                  <div>
                    <h2>Preview</h2>
                    <p>
                      Preview your content for {PLATFORM_NAMES[activePlatform]}.
                    </p>
                  </div>

                  <span className='preview-platform'>
                    {PLATFORM_NAMES[activePlatform]}
                  </span>
                </div>

                <div className='reel-preview'>
                  {videoPreview ? (
                    <video
                      src={videoPreview}
                      controls
                      className='preview-video'
                    />
                  ) : (
                    <div className='preview-placeholder'>
                      <UploadCloud size={32} />
                      <p>Your video preview will appear here.</p>
                    </div>
                  )}

                  <div className='preview-content'>
                    {activePlatform === 'youtube' && (
                      <>
                        <h3>
                          {contentData.youtube.title || 'Your video title'}
                        </h3>
                        <p>
                          {contentData.youtube.description ||
                            'Your video description will appear here.'}
                        </p>
                      </>
                    )}

                    {activePlatform === 'instagram' && (
                      <p>
                        {contentData.instagram.caption ||
                          'Your Instagram caption will appear here.'}
                      </p>
                    )}

                    {activePlatform === 'facebook' && (
                      <p>
                        {contentData.facebook.caption ||
                          'Your Facebook caption will appear here.'}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* Validation Message */}
      {!isComplete && !isSaving && validationError && (
        <p className='validation-error'>{validationError}</p>
      )}

      {/* Navigation and Final Actions */}
      {!isComplete && !isSaving && (
        <div className='upload-actions'>
          {currentStep > 1 && (
            <button
              type='button'
              className='back-button'
              onClick={handleBack}
              disabled={isSaving}>
              <ArrowLeft size={17} />
              Back
            </button>
          )}

          {currentStep < 3 ? (
            <button
              type='button'
              className='upload-button'
              onClick={handleNext}
              disabled={isSaving || (currentStep === 1 && loadingIdeas)}>
              Next
              <ArrowRight size={17} />
            </button>
          ) : (
            <div className='final-actions'>
              <button
                type='button'
                className='draft-button'
                onClick={() => handleSave(false)}
                disabled={isSaving}>
                {isSaving ? 'Saving...' : 'Save as Draft'}
              </button>

              <button
                type='button'
                className='upload-button'
                onClick={() => handleSave(true)}
                disabled={isSaving}>
                {isSaving ? 'Saving...' : 'Schedule'}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default CreateContent;
