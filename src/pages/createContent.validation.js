export function validateStep(
  step,
  { selectedIdea, selectedVideo, selectedPlatforms, contentData },
) {
  if (step === 1 && !selectedIdea) {
    return 'Please select an idea first.';
  }

  if (step === 2 && !selectedVideo) {
    return 'Please upload a video first.';
  }

  if (step === 2 && selectedVideo) {
    const MAX_VIDEO_SIZE = 100 * 1024 * 1024; // 100 MB
    if (selectedVideo.size > MAX_VIDEO_SIZE) {
      return 'Video file is too large. Please select a video smaller than 100 MB.';
    }
  }

  if (step === 3) {
    if (selectedPlatforms.length === 0) {
      return 'Please select at least one platform.';
    }

    for (const platform of selectedPlatforms) {
      const data = contentData[platform];

      if (platform === 'youtube') {
        if (!data.title.trim()) {
          return 'Please enter a YouTube title.';
        }

        if (!data.description.trim()) {
          return 'Please enter a YouTube description.';
        }
      }

      if (platform === 'instagram' && !data.caption.trim()) {
        return 'Please enter an Instagram caption.';
      }

      if (platform === 'facebook' && !data.caption.trim()) {
        return 'Please enter a Facebook caption.';
      }
    }
  }

  return '';
}

export function validateSchedule(
  selectedPlatforms,
  scheduleData,
  platformNames,
) {
  for (const platform of selectedPlatforms) {
    const scheduledAt = scheduleData[platform];

    if (!scheduledAt) {
      return {
        error: `Please select a schedule date and time for ${platformNames[platform]}.`,
        platform,
      };
    }

    if (new Date(scheduledAt) <= new Date()) {
      return {
        error: `The scheduled time for ${platformNames[platform]} must be in the future.`,
        platform,
      };
    }
  }

  return { error: '', platform: null };
}
