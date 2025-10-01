// Event emitter for syncing job application state
const listeners = new Map();

export const eventEmitter = {
  emit(event, data) {
    const eventListeners = listeners.get(event);
    if (eventListeners) {
      eventListeners.forEach(listener => listener(data));
    }
  },

  on(event, callback) {
    if (!listeners.has(event)) {
      listeners.set(event, new Set());
    }
    listeners.get(event).add(callback);
    
    // Return unsubscribe function
    return () => {
      const eventListeners = listeners.get(event);
      if (eventListeners) {
        eventListeners.delete(callback);
      }
    };
  }
};

export const JOB_EVENTS = {
  APPLICATION_SUBMITTED: 'job_application_submitted',
  APPLICATION_WITHDRAWN: 'job_application_withdrawn',
  JOBS_UPDATED: 'jobs_updated',
  STATUS_UPDATED: 'job_status_updated'
};