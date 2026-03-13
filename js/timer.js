/**
 * FocusTimer Module
 * Customizable Pomodoro countdown timer with start, stop, and reset functionality
 */

const FocusTimer = {
  state: {
    duration: 25 * 60, // Default 25 minutes in seconds (1500)
    remaining: 25 * 60, // Current time remaining in seconds
    isRunning: false, // Whether timer is active
    intervalId: null // Reference to setInterval for cleanup
  },

  /**
   * Initialize the focus timer component
   * Attaches event listeners to control buttons
   */
  init() {
    // Load custom duration from storage
    this.loadDuration();
    
    // Get button elements
    const startBtn = document.getElementById('timer-start');
    const stopBtn = document.getElementById('timer-stop');
    const resetBtn = document.getElementById('timer-reset');
    const settingsBtn = document.getElementById('timer-settings-btn');

    // Attach event listeners
    if (startBtn) {
      startBtn.addEventListener('click', () => this.start());
    }

    if (stopBtn) {
      stopBtn.addEventListener('click', () => this.stop());
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', () => this.reset());
    }

    if (settingsBtn) {
      settingsBtn.addEventListener('click', () => this.showSettings());
    }

    // Initial render
    this.render();
  },

  /**
   * Load custom duration from Local Storage
   */
  loadDuration() {
    const savedDuration = StorageService.get('productivity_dashboard_timer_duration');
    if (savedDuration) {
      this.state.duration = savedDuration;
      this.state.remaining = savedDuration;
    }
  },

  /**
   * Save custom duration to Local Storage
   */
  saveDuration() {
    StorageService.set('productivity_dashboard_timer_duration', this.state.duration);
  },

  /**
   * Show settings dialog to change timer duration
   */
  showSettings() {
    const currentMinutes = Math.floor(this.state.duration / 60);
    const newMinutes = prompt(`Enter timer duration in minutes (1-120):`, currentMinutes);
    
    if (newMinutes !== null) {
      const minutes = parseInt(newMinutes, 10);
      
      if (isNaN(minutes) || minutes < 1 || minutes > 120) {
        alert('Please enter a valid number between 1 and 120 minutes.');
        return;
      }
      
      this.state.duration = minutes * 60;
      this.state.remaining = minutes * 60;
      this.saveDuration();
      this.render();
    }
  },

  /**
   * Start the countdown timer from current remaining time
   * Begins countdown with setInterval, updating every second
   */
  start() {
    // Prevent multiple intervals from running
    if (this.state.isRunning) {
      return;
    }

    this.state.isRunning = true;

    // Start countdown interval
    this.state.intervalId = setInterval(() => {
      this.tick();
    }, 1000);
  },

  /**
   * Pause the countdown timer
   * Preserves the current remaining time
   */
  stop() {
    if (!this.state.isRunning) {
      return;
    }

    this.state.isRunning = false;

    // Clear the interval
    if (this.state.intervalId !== null) {
      clearInterval(this.state.intervalId);
      this.state.intervalId = null;
    }
  },

  /**
   * Reset timer to 25 minutes
   * Stops the timer if running and returns to initial duration
   */
  reset() {
    // Stop the timer if running
    this.stop();

    // Reset to initial duration
    this.state.remaining = this.state.duration;

    // Update display
    this.render();
  },

  /**
   * Decrement timer by one second
   * Called every second while timer is running
   * Shows notification when timer reaches zero
   */
  tick() {
    if (this.state.remaining > 0) {
      this.state.remaining--;
      this.render();
      
      // Check if we just reached zero
      if (this.state.remaining === 0) {
        this.stop();
        this.showNotification();
      }
    }
  },

  /**
   * Format seconds as MM:SS
   * @param {number} seconds - Time in seconds
   * @returns {string} Formatted time string (e.g., "25:00", "05:30")
   */
  formatTime(seconds) {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    // Format with leading zeros
    const formattedMinutes = minutes.toString().padStart(2, '0');
    const formattedSeconds = remainingSeconds.toString().padStart(2, '0');

    return `${formattedMinutes}:${formattedSeconds}`;
  },

  /**
   * Show notification when timer completes
   * Uses browser notification API if available, otherwise uses alert
   */
  showNotification() {
    const message = 'Focus timer complete! Time for a break.';

    // Try to use browser notifications
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('Focus Timer', {
        body: message,
        icon: null
      });
    } else if ('Notification' in window && Notification.permission !== 'denied') {
      // Request permission for future notifications
      Notification.requestPermission().then(permission => {
        if (permission === 'granted') {
          new Notification('Focus Timer', {
            body: message,
            icon: null
          });
        } else {
          // Fallback to alert
          alert(message);
        }
      });
    } else {
      // Fallback to alert if notifications not supported
      alert(message);
    }
  },

  /**
   * Update the DOM with current timer display
   */
  render() {
    const timerDisplay = document.getElementById('timer-display');

    if (timerDisplay) {
      timerDisplay.textContent = this.formatTime(this.state.remaining);
    }
  }
};
