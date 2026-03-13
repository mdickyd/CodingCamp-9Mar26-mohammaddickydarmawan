# Technology Stack

## Core Technologies

- **HTML5**: Semantic markup for structure
- **CSS3**: Styling with modern layout techniques (Flexbox/Grid)
- **Vanilla JavaScript (ES6+)**: Application logic and DOM manipulation
- **Local Storage API**: Client-side data persistence

## Testing Stack

- **fast-check**: Property-based testing library for JavaScript
- **Jest** or **Vitest**: Unit testing framework with DOM testing utilities (jsdom)
- Minimum 100 iterations per property test

## Browser Compatibility

- Chrome 90+
- Firefox 88+
- Edge 90+
- Safari 14+

Uses only standard Web APIs supported by all specified browsers.

## Build System

This project uses vanilla JavaScript with no build step required. Files can be served directly from the file system or any static web server.

### Common Commands

**Development:**
```bash
# Serve locally (if using a local server)
# Any static server works, e.g., Python's http.server or Node's http-server
python -m http.server 8000
# or
npx http-server
```

**Testing:**
```bash
# Run all tests
npm test

# Run tests in watch mode
npm test -- --watch

# Run property-based tests only
npm test -- properties

# Run unit tests only
npm test -- unit
```

**Code Quality:**
```bash
# Run linter (if configured)
npm run lint

# Check code coverage
npm test -- --coverage
```

## Project Dependencies

No runtime dependencies required. Testing dependencies only:
- fast-check (property-based testing)
- Jest or Vitest (test runner)
- jsdom (DOM testing environment)
