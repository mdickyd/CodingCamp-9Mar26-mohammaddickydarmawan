# Implementation Plan: Productivity Dashboard

## Overview

This implementation plan breaks down the Productivity Dashboard into discrete coding tasks. The dashboard is a client-side web application built with vanilla JavaScript, HTML, and CSS. Each task builds incrementally, starting with the project structure, then implementing core components (greeting display, focus timer, task manager, quick links), and finally wiring everything together. Property-based tests validate universal correctness properties, while unit tests cover specific examples and edge cases.

## Tasks

- [x] 1. Set up project structure and HTML foundation
  - Create directory structure: `css/`, `js/`, and root `index.html`
  - Write semantic HTML5 markup for all dashboard sections (greeting, timer, tasks, quick links)
  - Include container elements with appropriate IDs for JavaScript manipulation
  - Add basic meta tags and viewport configuration for responsive design
  - _Requirements: 10.1, 10.2, 10.3, 10.4_

- [x] 2. Implement StorageService module
  - [x] 2.1 Create StorageService with get, set, remove, and clear methods
    - Implement JSON serialization/deserialization
    - Add error handling for quota exceeded and corrupted data
    - Use storage keys: `productivity_dashboard_tasks` and `productivity_dashboard_links`
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 7.1, 7.2, 7.3, 12.1_
  
  - [ ]* 2.2 Write property test for storage round-trip consistency
    - **Property 13: Task Storage Round-Trip**
    - **Validates: Requirements 5.1, 5.2, 5.3, 5.4**
  
  - [ ]* 2.3 Write property test for quick link storage round-trip
    - **Property 18: Quick Link Storage Round-Trip**
    - **Validates: Requirements 7.1, 7.2, 7.3**
  
  - [ ]* 2.4 Write unit tests for StorageService error handling
    - Test quota exceeded error handling
    - Test corrupted JSON data recovery
    - Test missing storage keys
    - _Requirements: 5.5, 7.4_

- [x] 3. Implement GreetingDisplay component
  - [x] 3.1 Create GreetingDisplay module with time and date formatting
    - Implement `init()` to start update interval
    - Implement `updateTime()` for 12-hour format with AM/PM
    - Implement `updateDate()` for day of week, month, and day
    - Implement `getGreeting(hour)` for time-based greetings
    - Update display every second using setInterval
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 2.1, 2.2, 2.3, 2.4_
  
  - [ ]* 3.2 Write property test for time format validation
    - **Property 1: Time Format Validation**
    - **Validates: Requirements 1.1**
  
  - [ ]* 3.3 Write property test for date format completeness
    - **Property 2: Date Format Completeness**
    - **Validates: Requirements 1.2**
  
  - [ ]* 3.4 Write property test for greeting matching time of day
    - **Property 3: Greeting Matches Time of Day**
    - **Validates: Requirements 2.1, 2.2, 2.3, 2.4**
  
  - [ ]* 3.5 Write unit tests for GreetingDisplay
    - Test specific time examples (midnight, noon, 3:45 PM)
    - Test boundary hours for greeting changes (4 AM, 5 AM, 11 AM, 12 PM, 4 PM, 5 PM, 8 PM, 9 PM)
    - _Requirements: 1.1, 1.2, 2.1, 2.2, 2.3, 2.4_

- [x] 4. Implement FocusTimer component
  - [x] 4.1 Create FocusTimer module with start, stop, and reset functionality
    - Initialize state with 25 minutes (1500 seconds)
    - Implement `start()` to begin countdown with setInterval
    - Implement `stop()` to pause countdown
    - Implement `reset()` to return to 25 minutes
    - Implement `tick()` to decrement remaining time
    - Implement `formatTime(seconds)` to display as MM:SS
    - Show notification when timer reaches zero
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6_
  
  - [ ]* 4.2 Write property test for timer start preserving remaining time
    - **Property 4: Timer Start Preserves Remaining Time**
    - **Validates: Requirements 3.2**
  
  - [ ]* 4.3 Write property test for timer stop preserving state
    - **Property 5: Timer Stop Preserves State**
    - **Validates: Requirements 3.3**
  
  - [ ]* 4.4 Write property test for timer reset returning to initial duration
    - **Property 6: Timer Reset Returns to Initial Duration**
    - **Validates: Requirements 3.4**
  
  - [ ]* 4.5 Write unit tests for FocusTimer
    - Test initial state is 25 minutes
    - Test timer reaches zero and shows notification
    - Test multiple start/stop cycles
    - Test reset from various states
    - Test rapid button clicks don't create multiple intervals
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6_

- [x] 5. Checkpoint - Verify greeting and timer components
  - Ensure all tests pass, ask the user if questions arise.

- [x] 6. Implement TaskManager component
  - [x] 6.1 Create TaskManager module with CRUD operations
    - Initialize state with empty tasks array
    - Implement `init()` to load tasks from StorageService
    - Implement `addTask(text)` to create new task with unique ID
    - Implement `editTask(id, newText)` to update task text
    - Implement `toggleTask(id)` to flip completion status
    - Implement `deleteTask(id)` to remove task from list
    - Implement `saveTasks()` to persist to Local Storage
    - Implement `render()` to update DOM with task list
    - Apply completion styling to completed tasks
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6, 5.1, 5.2, 5.3, 5.4_
  
  - [ ]* 6.2 Write property test for task creation preserving text
    - **Property 7: Task Creation Preserves Text**
    - **Validates: Requirements 4.1**
  
  - [ ]* 6.3 Write property test for task edit updating text
    - **Property 8: Task Edit Updates Text**
    - **Validates: Requirements 4.2**
  
  - [ ]* 6.4 Write property test for task toggle flipping completion status
    - **Property 9: Task Toggle Flips Completion Status**
    - **Validates: Requirements 4.3**
  
  - [ ]* 6.5 Write property test for task deletion removing from list
    - **Property 10: Task Deletion Removes from List**
    - **Validates: Requirements 4.4**
  
  - [ ]* 6.6 Write property test for task order matching creation order
    - **Property 11: Task Order Matches Creation Order**
    - **Validates: Requirements 4.5**
  
  - [ ]* 6.7 Write property test for completed tasks having completion styling
    - **Property 12: Completed Tasks Have Completion Styling**
    - **Validates: Requirements 4.6**
  
  - [ ]* 6.8 Write unit tests for TaskManager
    - Test empty/whitespace task rejection
    - Test task with special characters
    - Test very long task text
    - Test editing task to empty string (should reject)
    - Test deleting non-existent task
    - Test task persistence across page reload simulation
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 5.1, 5.2, 5.3, 5.4_

- [x] 7. Implement QuickLinks component
  - [x] 7.1 Create QuickLinks module with link management
    - Initialize state with empty links array
    - Implement `init()` to load links from StorageService
    - Implement `addLink(name, url)` to create new link with validation
    - Implement `validateUrl(url)` to check for http:// or https:// prefix
    - Implement `openLink(url)` to open URL in new tab
    - Implement `deleteLink(id)` to remove link from list
    - Implement `saveLinks()` to persist to Local Storage
    - Implement `render()` to display links as clickable buttons
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 7.1, 7.2, 7.3_
  
  - [ ]* 7.2 Write property test for quick link creation preserving data
    - **Property 14: Quick Link Creation Preserves Data**
    - **Validates: Requirements 6.1**
  
  - [ ]* 7.3 Write property test for quick link deletion removing from list
    - **Property 15: Quick Link Deletion Removes from List**
    - **Validates: Requirements 6.3**
  
  - [ ]* 7.4 Write property test for quick links rendering as clickable elements
    - **Property 16: Quick Links Render as Clickable Elements**
    - **Validates: Requirements 6.4**
  
  - [ ]* 7.5 Write property test for URL validation requiring protocol
    - **Property 17: URL Validation Requires Protocol**
    - **Validates: Requirements 6.5**
  
  - [ ]* 7.6 Write unit tests for QuickLinks
    - Test URLs without protocol (should reject)
    - Test URLs with http:// (should accept)
    - Test URLs with https:// (should accept)
    - Test empty name or URL (should reject)
    - Test special characters in URLs
    - _Requirements: 6.1, 6.5, 7.1, 7.2, 7.3_

- [x] 8. Checkpoint - Verify task and link components
  - Ensure all tests pass, ask the user if questions arise.

- [x] 9. Create CSS styling
  - [x] 9.1 Write styles.css with complete visual design
    - Define minimal color palette with clear contrast ratios
    - Style greeting display with readable typography
    - Style focus timer with clear visual hierarchy
    - Style task list with completion indicators (strikethrough, opacity, etc.)
    - Style quick links as buttons with hover effects
    - Apply consistent spacing and layout using Flexbox/Grid
    - Add visual feedback for interactive elements (hover, active states)
    - Ensure responsive design for different screen sizes
    - _Requirements: 11.1, 11.2, 11.3, 11.4, 11.5_

- [x] 10. Wire all components together in main app.js
  - [x] 10.1 Create main application initialization
    - Import/include all component modules
    - Initialize StorageService
    - Initialize GreetingDisplay component
    - Initialize FocusTimer component
    - Initialize TaskManager component
    - Initialize QuickLinks component
    - Add DOMContentLoaded event listener to start application
    - Add error handling for missing DOM elements
    - _Requirements: 9.1, 9.2, 9.3, 9.4, 12.2, 12.3, 12.4_
  
  - [ ]* 10.2 Write integration tests for component interactions
    - Test full task lifecycle (create, edit, toggle, delete, persist)
    - Test full link lifecycle (create, open, delete, persist)
    - Test timer with page reload simulation
    - Test multiple components updating simultaneously
    - Test error recovery scenarios
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 7.1, 7.2, 7.3, 9.1, 9.2, 9.3_

- [x] 11. Final checkpoint and validation
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- The design document uses JavaScript, so all implementation will be in vanilla JavaScript (ES6+)
- Property tests validate universal correctness properties using fast-check library
- Unit tests validate specific examples and edge cases
- Integration tests ensure components work together correctly
- Manual testing required for browser compatibility (Req 8), performance (Req 9), and visual design (Req 11)
- All data persists in Local Storage with no backend dependencies (Req 12)
