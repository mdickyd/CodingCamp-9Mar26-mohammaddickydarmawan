/**
 * Unit tests for FocusTimer
 * Tests specific examples and edge cases for timer functionality
 */

// Mock DOM elements
const createMockDOM = () => {
  document.body.innerHTML = `
    <div id="timer-display">25:00</div>
    <button id="timer-start">Start</button>
    <button id="timer-stop">Stop</button>
    <button id="timer-reset">Reset</button>
  `;
};

// Mock Notification API
global.Notification = class {
  constructor(title, options) {
    this.title = title;
    this.options = options;
  }
  static permission = 'granted';
  static requestPermission = jest.fn(() => Promise.resolve('granted'));
};

// Mock alert
global.alert = jest.fn();

// Load FocusTimer
const fs = require('fs');
const path = require('path');
const timerCode = fs.readFileSync(
  path.join(__dirname, '../../js/timer.js'),
  'utf8'
);

const loadFocusTimer = () => {
  const func = new Function(timerCode + '\nreturn FocusTimer;');
  return func();
};

describe('FocusTimer', () => {
  let FocusTimer;

  beforeEach(() => {
    // Setup DOM
    createMockDOM();
    
    // Load fresh instance
    FocusTimer = loadFocusTimer();
    
    // Clear any intervals
    if (FocusTimer.state.intervalId) {
      clearInterval(FocusTimer.state.intervalId);
    }
    
    // Reset state
    FocusTimer.state = {
      duration: 25 * 60,
      remaining: 25 * 60,
      isRunning: false,
      intervalId: null
    };
    
    // Clear mocks
    jest.clearAllMocks();
    jest.clearAllTimers();
  });

  afterEach(() => {
    // Cleanup intervals
    if (FocusTimer.state.intervalId) {
      clearInterval(FocusTimer.state.intervalId);
    }
  });

  describe('init method', () => {
    test('should initialize with 25 minutes (1500 seconds)', () => {
      expect(FocusTimer.state.duration).toBe(1500);
      expect(FocusTimer.state.remaining).toBe(1500);
    });

    test('should attach event listeners to buttons', () => {
      const startBtn = document.getElementById('timer-start');
      const stopBtn = document.getElementById('timer-stop');
      const resetBtn = document.getElementById('timer-reset');
      
      const startSpy = jest.spyOn(FocusTimer, 'start');
      const stopSpy = jest.spyOn(FocusTimer, 'stop');
      const resetSpy = jest.spyOn(FocusTimer, 'reset');
      
      FocusTimer.init();
      
      startBtn.click();
      expect(startSpy).toHaveBeenCalled();
      
      stopBtn.click();
      expect(stopSpy).toHaveBeenCalled();
      
      resetBtn.click();
      expect(resetSpy).toHaveBeenCalled();
    });

    test('should render initial display', () => {
      FocusTimer.init();
      const display = document.getElementById('timer-display');
      expect(display.textContent).toBe('25:00');
    });
  });


  describe('formatTime method', () => {
    test('should format 1500 seconds as 25:00', () => {
      expect(FocusTimer.formatTime(1500)).toBe('25:00');
    });

    test('should format 0 seconds as 00:00', () => {
      expect(FocusTimer.formatTime(0)).toBe('00:00');
    });

    test('should format 330 seconds as 05:30', () => {
      expect(FocusTimer.formatTime(330)).toBe('05:30');
    });

    test('should format 61 seconds as 01:01', () => {
      expect(FocusTimer.formatTime(61)).toBe('01:01');
    });

    test('should format 3599 seconds as 59:59', () => {
      expect(FocusTimer.formatTime(3599)).toBe('59:59');
    });

    test('should add leading zeros for single digit minutes and seconds', () => {
      expect(FocusTimer.formatTime(65)).toBe('01:05');
      expect(FocusTimer.formatTime(9)).toBe('00:09');
    });
  });

  describe('start method', () => {
    test('should set isRunning to true', () => {
      FocusTimer.start();
      expect(FocusTimer.state.isRunning).toBe(true);
    });

    test('should not change remaining time when started', () => {
      const initialRemaining = FocusTimer.state.remaining;
      FocusTimer.start();
      expect(FocusTimer.state.remaining).toBe(initialRemaining);
    });

    test('should prevent multiple intervals from running', () => {
      FocusTimer.start();
      const firstIntervalId = FocusTimer.state.intervalId;
      
      FocusTimer.start();
      const secondIntervalId = FocusTimer.state.intervalId;
      
      expect(firstIntervalId).toBe(secondIntervalId);
      FocusTimer.stop();
    });
  });


  describe('stop method', () => {
    test('should set isRunning to false', () => {
      FocusTimer.start();
      FocusTimer.stop();
      expect(FocusTimer.state.isRunning).toBe(false);
    });

    test('should preserve remaining time when stopped', () => {
      FocusTimer.state.remaining = 1200;
      FocusTimer.start();
      FocusTimer.stop();
      expect(FocusTimer.state.remaining).toBe(1200);
    });

    test('should clear the interval', () => {
      FocusTimer.start();
      expect(FocusTimer.state.intervalId).not.toBeNull();
      
      FocusTimer.stop();
      expect(FocusTimer.state.intervalId).toBeNull();
    });

    test('should not throw error when stopping already stopped timer', () => {
      expect(() => {
        FocusTimer.stop();
      }).not.toThrow();
    });
  });

  describe('reset method', () => {
    test('should return remaining time to 1500 seconds', () => {
      FocusTimer.state.remaining = 500;
      FocusTimer.reset();
      expect(FocusTimer.state.remaining).toBe(1500);
    });

    test('should stop the timer if running', () => {
      FocusTimer.start();
      FocusTimer.reset();
      expect(FocusTimer.state.isRunning).toBe(false);
    });

    test('should update display to 25:00', () => {
      FocusTimer.state.remaining = 100;
      FocusTimer.reset();
      const display = document.getElementById('timer-display');
      expect(display.textContent).toBe('25:00');
    });
  });


  describe('tick method', () => {
    test('should decrement remaining time by 1 second', () => {
      FocusTimer.state.remaining = 100;
      FocusTimer.tick();
      expect(FocusTimer.state.remaining).toBe(99);
    });

    test('should update display when ticking', () => {
      FocusTimer.state.remaining = 100;
      FocusTimer.tick();
      const display = document.getElementById('timer-display');
      expect(display.textContent).toBe('01:39');
    });

    test('should stop timer and show notification when reaching zero', () => {
      FocusTimer.state.remaining = 1;
      
      const notificationSpy = jest.spyOn(FocusTimer, 'showNotification');
      
      FocusTimer.tick();
      
      expect(FocusTimer.state.remaining).toBe(0);
      expect(notificationSpy).toHaveBeenCalled();
    });

    test('should not go below zero', () => {
      FocusTimer.state.remaining = 0;
      FocusTimer.tick();
      expect(FocusTimer.state.remaining).toBe(0);
    });
  });

  describe('render method', () => {
    test('should update timer display element', () => {
      FocusTimer.state.remaining = 750;
      FocusTimer.render();
      const display = document.getElementById('timer-display');
      expect(display.textContent).toBe('12:30');
    });

    test('should handle missing display element gracefully', () => {
      document.getElementById('timer-display').remove();
      expect(() => {
        FocusTimer.render();
      }).not.toThrow();
    });
  });


  describe('showNotification method', () => {
    test('should use browser notification when permission granted', () => {
      global.Notification.permission = 'granted';
      
      FocusTimer.showNotification();
      
      // Alert should not be called when notification is available
      expect(global.alert).not.toHaveBeenCalled();
    });

    test('should fallback to alert when notifications not supported', () => {
      const originalNotification = global.Notification;
      delete global.Notification;
      
      FocusTimer.showNotification();
      
      expect(global.alert).toHaveBeenCalledWith(
        expect.stringContaining('Focus timer complete')
      );
      
      global.Notification = originalNotification;
    });
  });

  describe('integration scenarios', () => {
    test('should handle complete timer cycle from start to completion', () => {
      jest.useFakeTimers();
      
      FocusTimer.state.remaining = 3;
      const notificationSpy = jest.spyOn(FocusTimer, 'showNotification').mockImplementation(() => {});
      
      FocusTimer.start();
      
      expect(FocusTimer.state.isRunning).toBe(true);
      
      // Advance timers to complete the countdown
      jest.advanceTimersByTime(3000);
      
      expect(FocusTimer.state.remaining).toBe(0);
      expect(notificationSpy).toHaveBeenCalled();
      
      // Clean up
      FocusTimer.stop();
      jest.useRealTimers();
    });

    test('should handle multiple start/stop cycles', () => {
      FocusTimer.start();
      FocusTimer.stop();
      FocusTimer.start();
      FocusTimer.stop();
      
      expect(FocusTimer.state.isRunning).toBe(false);
      expect(FocusTimer.state.intervalId).toBeNull();
    });

    test('should reset from any state', () => {
      FocusTimer.state.remaining = 500;
      FocusTimer.start();
      FocusTimer.reset();
      
      expect(FocusTimer.state.remaining).toBe(1500);
      expect(FocusTimer.state.isRunning).toBe(false);
    });
  });
});
