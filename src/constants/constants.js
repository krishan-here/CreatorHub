export const IDEA_STATUSES = {
  IDEA: {
    label: 'Idea',
    color: 'gray',
  },
  SCRIPT: {
    label: 'Script',
    color: 'blue',
  },
  SHOOTING: {
    label: 'Shooting',
    color: 'purple',
  },
  EDITING: {
    label: 'Editing',
    color: 'orange',
  },
  READY: {
    label: 'Ready',
    color: 'green',
  },
};

export const CONTENT_STATUSES = {
  DRAFT: {
    label: 'Draft',
    color: 'gray',
    value: 'DRAFT',
  },
  SCHEDULED: {
    label: 'Scheduled',
    color: 'blue',
    value: 'SCHEDULED',
  },
  PROCESSING: {
    label: 'Processing',
    color: 'orange',
    value: 'PROCESSING',
  },
  PUBLISHED: {
    label: 'Published',
    color: 'green',
    value: 'PUBLISHED',
  },
  FAILED: {
    label: 'Failed',
    color: 'red',
    value: 'FAILED',
  },
};

export const BASE_URL = import.meta.env.VITE_BASE_URL;
