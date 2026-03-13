# Design Document: Productivity Dashboard

## Overview

The Productivity Dashboard is a client-side web application built with vanilla JavaScript, HTML, and CSS. It provides users with essential productivity tools in a single, unified interface that runs entirely in the browser without requiring any backend services.

### Core Features

- **Greeting Display**: Shows current time, date, and time-based greeting
- **Focus Timer**: 25-minute Pomodoro-style countdown timer
- **Task Manager**: Create, edit, complete, and delete to-do items
- **Quick Links**: Save and access favorite websites

### Key Design Principles

1. **Client-Side Only**: All functionality runs in the browser with no server dependencies
2. **Local Persistence**: All data stored in browser Local Storage
3. **Vanilla JavaScript**: No frameworks or libraries required
4. **Responsive Performance**: Sub-second load times and immediate UI feedback
5. **Browser Compatibility**: Support for modern browsers (Chrome 90+, Firefox 88+, Edge 90+, Safari 14+)

### Technology Stack

- **HTML5**: Semantic markup for structure
- **CSS3**: Styling with modern layout techniques (Flexbox/Grid)
- **Vanilla JavaScript (ES6+)**: Application logic and DOM manipulation
- **Local Storage API**: Client-side data persistence

## Architecture

### System Architecture

The application follows a modular component-based architecture where each feature is encapsulated in its own module. All modules interact with a shared Local Storage service for data persistence.

```mermaid
graph TD
    A[index.html] --> B[app.js]
    B --> C[GreetingDisplay Module]
    B --> D[FocusTimer Module]
    B --> E[TaskManager Module]
    B --> F[QuickLinks Module]
    
    C --> G[StorageService]
    D --> G
    E --> G
    F --> G
    
    G --> H[Browser Local Storage]
    
    C --> I[DOM Renderer]
    D --> I
    E --> I
    F --> I
```

### Module Responsibilities

**GreetingDisplay Module**
- Displays current time in 12-hour format with AM/PM
- Displays current date with day of week
- Shows time-based greeting (morning/afternoon/evening/night)
- Updates display every second

**FocusTimer Module**
- Manages 25-minute countdown timer
- Handles start, stop, and reset operations
- Updates display every second while running
- Triggers notification when timer completes

**TaskManager Module**
- Creates new tasks from user input
- Allows editing of existing tasks
- Toggles task completion status
- Deletes tasks
- Persists all changes to Local Storage

**QuickLinks Module**
- Creates new quick links with name and URL
- Validates URL format (requires http:// or https://)
- Opens links in new browser tabs
- Deletes quick links
- Persists all changes to Local Storage

**StorageService**
- Provides unified interface to Local Storage API
- Handles serialization/deserialization of data
- Manages storage keys for different data types
- Provides error handling for storage operations

## Components and Interfaces

### Component Structure

Each module follows a consistent structure with initialization, state management, event handling, and rendering functions.

#### GreetingDisplay Component

```javascript
const GreetingDisplay = {
  init() { /* Initialize component */ },
  updateTime() { /* Update time display */ },
  updateDate() { /* Update date display */ },
  getGreeting(hour) { /* Return greeting based on hour */ },
  render() { /* Update DOM */ }
}
```

**Public Methods:**
- `init()`: Initializes the component and starts the update interval
- `getGreeting(hour: number): string`: Returns appropriate greeting for given hour

**Internal State:**
- `intervalId`: Reference to setInterval for cleanup
- Current time and date (derived from Date object, not stored)

#### FocusTimer Component

```javascript
const FocusTimer = {
  state: {
    duration: 25 * 60, // 25 minutes in seconds
    remaining: 25 * 60,
    isRunning: false,
    intervalId: null
  },
  init() { /* Initialize component */ },
  start() { /* Start countdown */ },
  stop() { /* Pause countdown */ },
  reset() { /* Reset to 25 minutes */ },
  tick() { /* Decrement timer */ },
  formatTime(seconds) { /* Format as MM:SS */ },
  render() { /* Update DOM */ }
}
```

**Public Methods:**
- `init()`: Initializes the component and attaches event listeners
- `start()`: Begins countdown from current remaining time
- `stop()`: Pauses the countdown
- `reset()`: Resets timer to 25 minutes
- `formatTime(seconds: number): string`: Formats seconds as MM:SS

**Internal State:**
- `duration`: Total timer duration (1500 seconds)
- `remaining`: Current time remaining in seconds
- `isRunning`: Boolean indicating if timer is active
- `intervalId`: Reference to setInterval for cleanup

#### TaskManager Component

```javascript
const TaskManager = {
  state: {
    tasks: [] // Array of task objects
  },
  init() { /* Initialize component */ },
  loadTasks() { /* Load from storage */ },
  addTask(text) { /* Create new task */ },
  editTask(id, newText) { /* Update task text */ },
  toggleTask(id) { /* Toggle completion */ },
  deleteTask(id) { /* Remove task */ },
  saveTasks() { /* Persist to storage */ },
  render() { /* Update DOM */ }
}
```

**Public Methods:**
- `init()`: Initializes component and loads tasks from storage
- `addTask(text: string): void`: Creates new task with given text
- `editTask(id: string, newText: string): void`: Updates task text
- `toggleTask(id: string): void`: Toggles task completion status
- `deleteTask(id: string): void`: Removes task from list
- `loadTasks(): Task[]`: Retrieves tasks from Local Storage
- `saveTasks(): void`: Persists current tasks to Local Storage

**Internal State:**
- `tasks`: Array of Task objects

#### QuickLinks Component

```javascript
const QuickLinks = {
  state: {
    links: [] // Array of link objects
  },
  init() { /* Initialize component */ },
  loadLinks() { /* Load from storage */ },
  addLink(name, url) { /* Create new link */ },
  deleteLink(id) { /* Remove link */ },
  validateUrl(url) { /* Check URL format */ },
  openLink(url) { /* Open in new tab */ },
  saveLinks() { /* Persist to storage */ },
  render() { /* Update DOM */ }
}
```

**Public Methods:**
- `init()`: Initializes component and loads links from storage
- `addLink(name: string, url: string): boolean`: Creates new link if URL is valid
- `deleteLink(id: string): void`: Removes link from list
- `validateUrl(url: string): boolean`: Returns true if URL has http:// or https://
- `openLink(url: string): void`: Opens URL in new browser tab
- `loadLinks(): QuickLink[]`: Retrieves links from Local Storage
- `saveLinks(): void`: Persists current links to Local Storage

**Internal State:**
- `links`: Array of QuickLink objects

#### StorageService

```javascript
const StorageService = {
  get(key) { /* Retrieve and parse data */ },
  set(key, value) { /* Stringify and store data */ },
  remove(key) { /* Delete data */ },
  clear() { /* Clear all data */ }
}
```

**Public Methods:**
- `get(key: string): any | null`: Retrieves and parses data from Local Storage
- `set(key: string, value: any): boolean`: Serializes and stores data
- `remove(key: string): void`: Removes data for given key
- `clear(): void`: Clears all application data

**Storage Keys:**
- `productivity_dashboard_tasks`: Task list data
- `productivity_dashboard_links`: Quick links data

### Event Flow

**Task Creation Flow:**
1. User enters text in task input field
2. User presses Enter or clicks Add button
3. TaskManager.addTask() validates input (non-empty)
4. New Task object created with unique ID
5. Task added to state.tasks array
6. TaskManager.saveTasks() persists to Local Storage
7. TaskManager.render() updates DOM

**Timer Operation Flow:**
1. User clicks Start button
2. FocusTimer.start() sets isRunning = true
3. setInterval calls FocusTimer.tick() every 1000ms
4. tick() decrements remaining time
5. render() updates display
6. When remaining reaches 0, show notification and stop timer

## Data Models

### Task Model

```javascript
{
  id: string,        // Unique identifier (timestamp-based)
  text: string,      // Task description
  completed: boolean, // Completion status
  createdAt: number  // Timestamp of creation
}
```

**Constraints:**
- `id`: Must be unique, generated using `Date.now() + Math.random()`
- `text`: Must be non-empty string after trimming whitespace
- `completed`: Defaults to false on creation
- `createdAt`: Unix timestamp in milliseconds

### QuickLink Model

```javascript
{
  id: string,   // Unique identifier (timestamp-based)
  name: string, // Display name for the link
  url: string   // Full URL including protocol
}
```

**Constraints:**
- `id`: Must be unique, generated using `Date.now() + Math.random()`
- `name`: Must be non-empty string
- `url`: Must start with `http://` or `https://`

### Timer State Model

```javascript
{
  duration: number,    // Total duration in seconds (1500)
  remaining: number,   // Time remaining in seconds
  isRunning: boolean,  // Whether timer is active
  intervalId: number | null // setInterval reference
}
```

**Constraints:**
- `duration`: Fixed at 1500 seconds (25 minutes)
- `remaining`: Must be between 0 and duration
- `isRunning`: Boolean flag
- `intervalId`: null when stopped, number when running

### Local Storage Schema

**Tasks Storage:**
```javascript
// Key: "productivity_dashboard_tasks"
// Value: JSON string of Task array
[
  {
    "id": "1234567890.123",
    "text": "Complete project documentation",
    "completed": false,
    "createdAt": 1234567890123
  }
]
```

**Quick Links Storage:**
```javascript
// Key: "productivity_dashboard_links"
// Value: JSON string of QuickLink array
[
  {
    "id": "1234567890.456",
    "name": "GitHub",
    "url": "https://github.com"
  }
]
```


## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Time Format Validation

*For any* Date object, the time formatting function should produce a string in 12-hour format (1-12) with AM or PM indicator.

**Validates: Requirements 1.1**

### Property 2: Date Format Completeness

*For any* Date object, the date formatting function should produce a string containing the day of week, month name, and day number.

**Validates: Requirements 1.2**

### Property 3: Greeting Matches Time of Day

*For any* hour value (0-23), the greeting function should return:
- "Good morning" for hours 5-11
- "Good afternoon" for hours 12-16
- "Good evening" for hours 17-20
- "Good night" for hours 21-23 and 0-4

**Validates: Requirements 2.1, 2.2, 2.3, 2.4**

### Property 4: Timer Start Preserves Remaining Time

*For any* timer state with a specific remaining time, starting the timer should not change the remaining time value.

**Validates: Requirements 3.2**

### Property 5: Timer Stop Preserves State

*For any* running timer with remaining time T, stopping the timer should preserve the remaining time at T.

**Validates: Requirements 3.3**


### Property 6: Timer Reset Returns to Initial Duration

*For any* timer state (running or stopped, with any remaining time), resetting the timer should set remaining time to 1500 seconds (25 minutes).

**Validates: Requirements 3.4**

### Property 7: Task Creation Preserves Text

*For any* non-empty string (after trimming), creating a task with that text should result in a task object containing that exact text.

**Validates: Requirements 4.1**

### Property 8: Task Edit Updates Text

*For any* task and any new non-empty text, editing the task should update the task's text property to the new value.

**Validates: Requirements 4.2**

### Property 9: Task Toggle Flips Completion Status

*For any* task, toggling its completion status should change completed from true to false or false to true.

**Validates: Requirements 4.3**

### Property 10: Task Deletion Removes from List

*For any* task list and any task ID in that list, deleting the task should result in a list that does not contain that ID.

**Validates: Requirements 4.4**

### Property 11: Task Order Matches Creation Order

*For any* sequence of task creations, the task list should maintain the order in which tasks were created (by createdAt timestamp).

**Validates: Requirements 4.5**

### Property 12: Completed Tasks Have Completion Styling

*For any* task with completed=true, the rendered HTML should include styling indicators for completion (e.g., specific CSS class or style attribute).

**Validates: Requirements 4.6**


### Property 13: Task Storage Round-Trip

*For any* array of valid task objects, saving to Local Storage then loading should return an equivalent array of tasks (same IDs, text, completion status, and creation timestamps).

**Validates: Requirements 5.1, 5.2, 5.3, 5.4**

### Property 14: Quick Link Creation Preserves Data

*For any* valid name and URL (with http:// or https://), creating a quick link should result in a link object containing that exact name and URL.

**Validates: Requirements 6.1**

### Property 15: Quick Link Deletion Removes from List

*For any* link list and any link ID in that list, deleting the link should result in a list that does not contain that ID.

**Validates: Requirements 6.3**

### Property 16: Quick Links Render as Clickable Elements

*For any* quick link, the rendered HTML should include a clickable element (button or anchor) with the link's name and URL.

**Validates: Requirements 6.4**

### Property 17: URL Validation Requires Protocol

*For any* string, the URL validation function should return true if and only if the string starts with "http://" or "https://".

**Validates: Requirements 6.5**

### Property 18: Quick Link Storage Round-Trip

*For any* array of valid quick link objects, saving to Local Storage then loading should return an equivalent array of links (same IDs, names, and URLs).

**Validates: Requirements 7.1, 7.2, 7.3**


## Error Handling

### Local Storage Errors

**Quota Exceeded:**
- Catch `QuotaExceededError` when writing to Local Storage
- Display user-friendly message: "Storage limit reached. Please delete some tasks or links."
- Gracefully degrade: allow continued use of in-memory state without persistence

**Storage Unavailable:**
- Check for Local Storage availability on initialization
- If unavailable (private browsing, disabled), show warning message
- Fall back to in-memory only mode with warning that data won't persist

**Corrupted Data:**
- Wrap JSON.parse() in try-catch blocks
- If parsing fails, log error and initialize with empty arrays
- Don't crash the application due to corrupted storage data

### Input Validation Errors

**Empty Task Text:**
- Trim input before validation
- Reject empty or whitespace-only strings
- Provide visual feedback (e.g., shake animation, error message)
- Don't add invalid tasks to the list

**Invalid URL Format:**
- Validate URL has http:// or https:// prefix
- Show error message: "URL must start with http:// or https://"
- Don't create link with invalid URL
- Keep form populated so user can correct the error

**Missing Required Fields:**
- Validate both name and URL are provided for quick links
- Show specific error for missing field
- Prevent form submission until all fields are valid


### Timer Edge Cases

**Timer at Zero:**
- When timer reaches 0, stop the interval
- Display completion notification
- Don't allow negative time values
- Reset button should work from completed state

**Rapid Button Clicks:**
- Prevent multiple intervals from running simultaneously
- Clear existing interval before starting new one
- Debounce button clicks if necessary

### DOM Manipulation Errors

**Missing Elements:**
- Check for element existence before manipulation
- Log warnings if expected elements are missing
- Fail gracefully without crashing the application

**Event Listener Cleanup:**
- Remove event listeners when components are destroyed
- Clear intervals on component cleanup
- Prevent memory leaks from orphaned listeners

## Testing Strategy

### Overview

The testing strategy employs a dual approach combining unit tests for specific scenarios and property-based tests for comprehensive coverage of the correctness properties defined in this document.

### Testing Tools

**Property-Based Testing Library:**
- **fast-check** (JavaScript): Mature PBT library for JavaScript/TypeScript
- Minimum 100 iterations per property test
- Supports custom generators for domain objects

**Unit Testing Framework:**
- **Jest** or **Vitest**: Modern JavaScript testing frameworks
- Built-in mocking capabilities for Local Storage
- DOM testing utilities (jsdom)

**Test Organization:**
```
tests/
  unit/
    greeting.test.js
    timer.test.js
    tasks.test.js
    links.test.js
    storage.test.js
  properties/
    greeting.properties.test.js
    timer.properties.test.js
    tasks.properties.test.js
    links.properties.test.js
    storage.properties.test.js
```


### Property-Based Testing Approach

Each correctness property will be implemented as a property-based test using fast-check. Each test must:

1. Run minimum 100 iterations with randomized inputs
2. Include a comment tag referencing the design property
3. Use appropriate generators for domain objects
4. Verify the universal property holds for all generated inputs

**Tag Format:**
```javascript
// Feature: productivity-dashboard, Property 1: Time Format Validation
```

**Example Property Test Structure:**
```javascript
import fc from 'fast-check';

// Feature: productivity-dashboard, Property 1: Time Format Validation
test('time formatting produces valid 12-hour format with AM/PM', () => {
  fc.assert(
    fc.property(
      fc.date(), // Generate random dates
      (date) => {
        const formatted = formatTime(date);
        // Verify format: HH:MM AM/PM
        const regex = /^(1[0-2]|[1-9]):[0-5][0-9] (AM|PM)$/;
        expect(formatted).toMatch(regex);
      }
    ),
    { numRuns: 100 }
  );
});
```

### Custom Generators

**Task Generator:**
```javascript
const taskArb = fc.record({
  id: fc.string(),
  text: fc.string({ minLength: 1 }),
  completed: fc.boolean(),
  createdAt: fc.integer({ min: 0 })
});
```

**Quick Link Generator:**
```javascript
const linkArb = fc.record({
  id: fc.string(),
  name: fc.string({ minLength: 1 }),
  url: fc.oneof(
    fc.constant('http://').chain(domain => 
      fc.domain().map(d => 'http://' + d)
    ),
    fc.constant('https://').chain(domain => 
      fc.domain().map(d => 'https://' + d)
    )
  )
});
```


### Unit Testing Approach

Unit tests complement property tests by focusing on:

1. **Specific Examples**: Concrete test cases that demonstrate correct behavior
2. **Edge Cases**: Boundary conditions and special scenarios
3. **Error Conditions**: Invalid inputs and error handling paths
4. **Integration Points**: Component interactions and DOM manipulation

**Unit Test Coverage:**

**Greeting Display:**
- Specific time formatting examples (midnight, noon, 3:45 PM)
- Specific date formatting examples
- Boundary hours for greeting changes (4 AM, 5 AM, 11 AM, 12 PM, etc.)

**Focus Timer:**
- Initial state is 25 minutes (example from 3.1)
- Timer reaches zero and shows notification (edge case from 3.5)
- Multiple start/stop cycles
- Reset from various states

**Task Manager:**
- Empty/whitespace task rejection (edge case)
- Task with special characters
- Very long task text
- Editing task to empty string (should reject)
- Deleting non-existent task (error handling)

**Quick Links:**
- URLs without protocol (should reject)
- URLs with http:// (should accept)
- URLs with https:// (should accept)
- Empty name or URL (should reject)
- Special characters in URLs

**Storage Service:**
- Storage quota exceeded error
- Corrupted JSON data
- Missing storage keys
- Storage unavailable (private browsing)

### Mock Objects

**Local Storage Mock:**
```javascript
const localStorageMock = {
  store: {},
  getItem(key) {
    return this.store[key] || null;
  },
  setItem(key, value) {
    this.store[key] = value.toString();
  },
  removeItem(key) {
    delete this.store[key];
  },
  clear() {
    this.store = {};
  }
};
```


### Test Coverage Goals

**Property Tests:** 18 properties covering core functionality
- Greeting Display: 3 properties
- Focus Timer: 3 properties
- Task Manager: 7 properties
- Quick Links: 5 properties

**Unit Tests:** Minimum 30 unit tests covering examples and edge cases
- Greeting Display: 5 tests
- Focus Timer: 6 tests
- Task Manager: 10 tests
- Quick Links: 6 tests
- Storage Service: 3 tests

**Integration Tests:** 5 tests covering component interactions
- Full task lifecycle (create, edit, toggle, delete, persist)
- Full link lifecycle (create, open, delete, persist)
- Timer with page reload simulation
- Multiple components updating simultaneously
- Error recovery scenarios

### Continuous Testing

**Pre-commit Hooks:**
- Run all unit tests before allowing commits
- Run property tests (may take longer due to 100+ iterations)
- Enforce code coverage thresholds (80% minimum)

**CI/CD Pipeline:**
- Run full test suite on every push
- Test across multiple browsers using Playwright or Puppeteer
- Generate coverage reports
- Fail build if any test fails or coverage drops

### Manual Testing Checklist

Some requirements require manual verification:

**Browser Compatibility (Req 8):**
- Test in Chrome 90+, Firefox 88+, Edge 90+, Safari 14+
- Verify all features work in each browser
- Check for console errors

**Performance (Req 9):**
- Measure initial load time (should be < 1 second)
- Test with large datasets (100+ tasks, 50+ links)
- Verify UI remains responsive

**Visual Design (Req 11):**
- Verify color contrast ratios meet WCAG standards
- Check visual hierarchy and spacing
- Test hover and click feedback
- Verify responsive layout on different screen sizes

**Offline Functionality (Req 12):**
- Load application with network enabled
- Disable network connection
- Verify all features continue to work
- Verify no network requests are made

