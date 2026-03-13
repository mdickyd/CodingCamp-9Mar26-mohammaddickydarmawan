/**
 * Unit tests for QuickLinks
 * Tests link management, URL validation, and DOM rendering
 * 
 * Validates: Requirements 6.1, 6.2, 6.3, 6.4, 6.5, 7.1, 7.2, 7.3
 */

// Mock localStorage
const localStorageMock = (() => {
  let store = {};
  
  return {
    getItem(key) {
      return store[key] || null;
    },
    setItem(key, value) {
      store[key] = value.toString();
    },
    removeItem(key) {
      delete store[key];
    },
    clear() {
      store = {};
    }
  };
})();

global.localStorage = localStorageMock;

// Mock window.open
global.window.open = jest.fn();

// Mock alert
global.alert = jest.fn();

// Mock DOM
document.body.innerHTML = `
  <form id="link-form">
    <input type="text" id="link-name-input" />
    <input type="text" id="link-url-input" />
    <button type="submit">Add</button>
  </form>
  <div id="link-list"></div>
`;

// Load dependencies
const fs = require('fs');
const path = require('path');

const storageCode = fs.readFileSync(
  path.join(__dirname, '../../js/storage.js'),
  'utf8'
);
const linksCode = fs.readFileSync(
  path.join(__dirname, '../../js/links.js'),
  'utf8'
);

// Evaluate StorageService first
const loadStorageService = () => {
  const func = new Function('localStorage', storageCode + '\nreturn StorageService;');
  return func(localStorage);
};

const StorageService = loadStorageService();
global.StorageService = StorageService;

// Evaluate QuickLinks with StorageService available
const loadQuickLinks = () => {
  const func = new Function('localStorage', 'document', 'StorageService', 'window', 'alert', linksCode + '\nreturn QuickLinks;');
  return func(localStorage, document, StorageService, window, alert);
};

const QuickLinks = loadQuickLinks();

describe('QuickLinks', () => {
  beforeEach(() => {
    // Clear storage and reset state
    localStorage.clear();
    QuickLinks.state.links = [];
    
    // Reset DOM
    document.body.innerHTML = `
      <form id="link-form">
        <input type="text" id="link-name-input" />
        <input type="text" id="link-url-input" />
        <button type="submit">Add</button>
      </form>
      <div id="link-list"></div>
    `;
    
    // Clear mocks
    window.open.mockClear();
    alert.mockClear();
    
    jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    console.error.mockRestore();
  });

  describe('init method', () => {
    test('should load links from storage on initialization', () => {
      const existingLinks = [
        { id: '1', name: 'GitHub', url: 'https://github.com' }
      ];
      localStorage.setItem('productivity_dashboard_links', JSON.stringify(existingLinks));
      
      QuickLinks.init();
      
      expect(QuickLinks.state.links).toEqual(existingLinks);
    });

    test('should initialize with empty array when no links in storage', () => {
      QuickLinks.init();
      
      expect(QuickLinks.state.links).toEqual([]);
    });
  });

  describe('addLink method', () => {
    test('should create new link with valid name and URL', () => {
      const success = QuickLinks.addLink('GitHub', 'https://github.com');
      
      expect(success).toBe(true);
      expect(QuickLinks.state.links).toHaveLength(1);
      expect(QuickLinks.state.links[0].name).toBe('GitHub');
      expect(QuickLinks.state.links[0].url).toBe('https://github.com');
    });

    test('should generate unique ID for each link', () => {
      QuickLinks.addLink('Link 1', 'https://example1.com');
      QuickLinks.addLink('Link 2', 'https://example2.com');
      
      const ids = QuickLinks.state.links.map(l => l.id);
      expect(ids[0]).not.toBe(ids[1]);
    });

    test('should trim whitespace from name and URL', () => {
      QuickLinks.addLink('  GitHub  ', '  https://github.com  ');
      
      expect(QuickLinks.state.links[0].name).toBe('GitHub');
      expect(QuickLinks.state.links[0].url).toBe('https://github.com');
    });

    test('should not create link with empty name', () => {
      const success = QuickLinks.addLink('', 'https://github.com');
      
      expect(success).toBe(false);
      expect(QuickLinks.state.links).toHaveLength(0);
    });

    test('should not create link with empty URL', () => {
      const success = QuickLinks.addLink('GitHub', '');
      
      expect(success).toBe(false);
      expect(QuickLinks.state.links).toHaveLength(0);
    });

    test('should accept URLs with http:// protocol', () => {
      const success = QuickLinks.addLink('Example', 'http://example.com');
      
      expect(success).toBe(true);
      expect(QuickLinks.state.links).toHaveLength(1);
    });

    test('should accept URLs with https:// protocol', () => {
      const success = QuickLinks.addLink('Example', 'https://example.com');
      
      expect(success).toBe(true);
      expect(QuickLinks.state.links).toHaveLength(1);
    });

    test('should reject URLs without protocol', () => {
      const success = QuickLinks.addLink('Example', 'example.com');
      
      expect(success).toBe(false);
      expect(QuickLinks.state.links).toHaveLength(0);
      expect(alert).toHaveBeenCalledWith('URL must start with http:// or https://');
    });

    test('should persist link to Local Storage', () => {
      QuickLinks.addLink('GitHub', 'https://github.com');
      
      const stored = JSON.parse(localStorage.getItem('productivity_dashboard_links'));
      expect(stored).toHaveLength(1);
      expect(stored[0].name).toBe('GitHub');
      expect(stored[0].url).toBe('https://github.com');
    });

    test('should handle special characters in link name', () => {
      const specialName = 'Link with <html> & "quotes"';
      QuickLinks.addLink(specialName, 'https://example.com');
      
      expect(QuickLinks.state.links[0].name).toBe(specialName);
    });
  });

  describe('validateUrl method', () => {
    test('should return true for URLs with http://', () => {
      expect(QuickLinks.validateUrl('http://example.com')).toBe(true);
    });

    test('should return true for URLs with https://', () => {
      expect(QuickLinks.validateUrl('https://example.com')).toBe(true);
    });

    test('should return false for URLs without protocol', () => {
      expect(QuickLinks.validateUrl('example.com')).toBe(false);
    });

    test('should return false for URLs with ftp://', () => {
      expect(QuickLinks.validateUrl('ftp://example.com')).toBe(false);
    });

    test('should return false for empty string', () => {
      expect(QuickLinks.validateUrl('')).toBe(false);
    });

    test('should return false for URLs with only www', () => {
      expect(QuickLinks.validateUrl('www.example.com')).toBe(false);
    });
  });

  describe('openLink method', () => {
    test('should open URL in new tab', () => {
      QuickLinks.openLink('https://github.com');
      
      expect(window.open).toHaveBeenCalledWith(
        'https://github.com',
        '_blank',
        'noopener,noreferrer'
      );
    });

    test('should open multiple URLs independently', () => {
      QuickLinks.openLink('https://github.com');
      QuickLinks.openLink('https://google.com');
      
      expect(window.open).toHaveBeenCalledTimes(2);
      expect(window.open).toHaveBeenCalledWith('https://github.com', '_blank', 'noopener,noreferrer');
      expect(window.open).toHaveBeenCalledWith('https://google.com', '_blank', 'noopener,noreferrer');
    });
  });

  describe('deleteLink method', () => {
    test('should remove link from list', () => {
      QuickLinks.addLink('GitHub', 'https://github.com');
      const linkId = QuickLinks.state.links[0].id;
      
      QuickLinks.deleteLink(linkId);
      
      expect(QuickLinks.state.links).toHaveLength(0);
    });

    test('should remove correct link when multiple exist', () => {
      QuickLinks.addLink('Link 1', 'https://example1.com');
      QuickLinks.addLink('Link 2', 'https://example2.com');
      QuickLinks.addLink('Link 3', 'https://example3.com');
      const link2Id = QuickLinks.state.links[1].id;
      
      QuickLinks.deleteLink(link2Id);
      
      expect(QuickLinks.state.links).toHaveLength(2);
      expect(QuickLinks.state.links.find(l => l.id === link2Id)).toBeUndefined();
      expect(QuickLinks.state.links[0].name).toBe('Link 1');
      expect(QuickLinks.state.links[1].name).toBe('Link 3');
    });

    test('should persist deletion to Local Storage', () => {
      QuickLinks.addLink('Link 1', 'https://example1.com');
      QuickLinks.addLink('Link 2', 'https://example2.com');
      const link1Id = QuickLinks.state.links[0].id;
      
      QuickLinks.deleteLink(link1Id);
      
      const stored = JSON.parse(localStorage.getItem('productivity_dashboard_links'));
      expect(stored).toHaveLength(1);
      expect(stored[0].name).toBe('Link 2');
    });

    test('should handle deleting non-existent link gracefully', () => {
      QuickLinks.addLink('Link 1', 'https://example1.com');
      const initialLength = QuickLinks.state.links.length;
      
      expect(() => {
        QuickLinks.deleteLink('non-existent-id');
      }).not.toThrow();
      
      expect(QuickLinks.state.links).toHaveLength(initialLength);
    });
  });

  describe('render method', () => {
    test('should display links as clickable buttons', () => {
      QuickLinks.state.links = [
        { id: '1', name: 'GitHub', url: 'https://github.com' }
      ];
      
      QuickLinks.render();
      
      const linkList = document.getElementById('link-list');
      const linkButton = linkList.querySelector('.link-button');
      
      expect(linkButton).toBeTruthy();
      expect(linkButton.textContent.trim()).toBe('GitHub');
    });

    test('should render multiple links', () => {
      QuickLinks.state.links = [
        { id: '1', name: 'GitHub', url: 'https://github.com' },
        { id: '2', name: 'Google', url: 'https://google.com' },
        { id: '3', name: 'Stack Overflow', url: 'https://stackoverflow.com' }
      ];
      
      QuickLinks.render();
      
      const linkList = document.getElementById('link-list');
      const linkButtons = linkList.querySelectorAll('.link-button');
      
      expect(linkButtons).toHaveLength(3);
      expect(linkButtons[0].textContent.trim()).toBe('GitHub');
      expect(linkButtons[1].textContent.trim()).toBe('Google');
      expect(linkButtons[2].textContent.trim()).toBe('Stack Overflow');
    });

    test('should escape HTML in link names', () => {
      QuickLinks.state.links = [
        { id: '1', name: '<script>alert("xss")</script>', url: 'https://example.com' }
      ];
      
      QuickLinks.render();
      
      const linkButton = document.querySelector('.link-button');
      expect(linkButton.innerHTML).not.toContain('<script>');
      expect(linkButton.textContent).toContain('<script>');
    });

    test('should render empty message when no links', () => {
      QuickLinks.state.links = [];
      
      QuickLinks.render();
      
      const linkList = document.getElementById('link-list');
      expect(linkList.innerHTML).toContain('No quick links yet');
    });

    test('should include delete button for each link', () => {
      QuickLinks.state.links = [
        { id: '1', name: 'GitHub', url: 'https://github.com' }
      ];
      
      QuickLinks.render();
      
      const deleteButton = document.querySelector('.btn-delete-link');
      expect(deleteButton).toBeTruthy();
    });
  });

  describe('persistence integration', () => {
    test('should maintain link data through save and load cycle', () => {
      const links = [
        { id: '1', name: 'GitHub', url: 'https://github.com' },
        { id: '2', name: 'Google', url: 'https://google.com' }
      ];
      
      QuickLinks.state.links = links;
      QuickLinks.saveLinks();
      
      QuickLinks.state.links = [];
      QuickLinks.loadLinks();
      
      expect(QuickLinks.state.links).toEqual(links);
    });

    test('should handle complete link lifecycle with persistence', () => {
      // Create link
      QuickLinks.addLink('GitHub', 'https://github.com');
      const linkId = QuickLinks.state.links[0].id;
      
      // Simulate page reload
      QuickLinks.state.links = [];
      QuickLinks.loadLinks();
      
      expect(QuickLinks.state.links).toHaveLength(1);
      expect(QuickLinks.state.links[0].name).toBe('GitHub');
      expect(QuickLinks.state.links[0].url).toBe('https://github.com');
      
      // Delete link
      QuickLinks.deleteLink(linkId);
      
      // Simulate another page reload
      QuickLinks.state.links = [];
      QuickLinks.loadLinks();
      
      expect(QuickLinks.state.links).toHaveLength(0);
    });
  });

  describe('escapeHtml method', () => {
    test('should escape HTML special characters', () => {
      const escaped = QuickLinks.escapeHtml('<div>Test & "quotes"</div>');
      
      expect(escaped).not.toContain('<div>');
      expect(escaped).toContain('&lt;');
      expect(escaped).toContain('&gt;');
      expect(escaped).toContain('&amp;');
    });

    test('should handle plain text without changes', () => {
      const text = 'Plain text without special chars';
      const escaped = QuickLinks.escapeHtml(text);
      
      expect(escaped).toBe(text);
    });
  });
});
