# Project Structure

## Directory Organization

```
CodingCamp-9Mar26-mohammaddickydarmawan/
├── index.html              # Main entry point
├── css/
│   └── styles.css         # All application styles
├── js/
│   ├── app.js             # Main application initialization
│   ├── storage.js         # StorageService module
│   ├── greeting.js        # GreetingDisplay component
│   ├── timer.js           # FocusTimer component
│   ├── tasks.js           # TaskManager component
│   └── links.js           # QuickLinks component
├── tests/
│   ├── unit/              # Specific examples and edge cases
│   │   ├── greeting.test.js
│   │   ├── timer.test.js
│   │   ├── tasks.test.js
│   │   ├── links.test.js
│   │   └── storage.test.js
│   └── properties/        # Property-based tests
│       ├── greeting.properties.test.js
│       ├── timer.properties.test.js
│       ├── tasks.properties.test.js
│       ├── links.properties.test.js
│       └── storage.properties.test.js
└── .kiro/
    └── specs/
        └── productivity-dashboard/
            ├── requirements.md
            ├── design.md
            └── tasks.md
```

## File Organization Rules

1. **Single File Per Type**: Exactly one CSS file and one main JavaScript file per component
2. **Modular Components**: Each feature (greeting, timer, tasks, links) in separate JS module
3. **Shared Services**: StorageService used by all components requiring persistence
4. **Test Mirroring**: Test files mirror source file structure (unit/ and properties/ subdirectories)

## Module Architecture

Each component follows a consistent pattern:

```javascript
const ComponentName = {
  state: { /* component state */ },
  init() { /* initialization */ },
  // ... public methods
  render() { /* DOM updates */ }
}
```

Components are self-contained and communicate through:
- StorageService for data persistence
- Direct DOM manipulation for rendering
- No inter-component dependencies (loose coupling)

## Naming Conventions

- **Files**: lowercase with hyphens (e.g., `storage.js`, `greeting.test.js`)
- **Components**: PascalCase objects (e.g., `GreetingDisplay`, `TaskManager`)
- **Functions**: camelCase (e.g., `addTask`, `formatTime`)
- **Storage Keys**: Prefixed with `productivity_dashboard_` (e.g., `productivity_dashboard_tasks`)
- **CSS Classes**: kebab-case (e.g., `.task-item`, `.timer-display`)

## Data Flow

1. User interaction → Component method
2. Component updates internal state
3. Component calls StorageService to persist
4. Component calls render() to update DOM
5. On page load: StorageService → Component state → DOM
