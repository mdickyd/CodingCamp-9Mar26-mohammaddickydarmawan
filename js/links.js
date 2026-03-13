/**
 * QuickLinks Component
 * Manages quick access links to favorite websites with URL validation and persistence
 * 
 * Validates: Requirements 6.1, 6.2, 6.3, 6.4, 6.5, 7.1, 7.2, 7.3
 */
const QuickLinks = {
  state: {
    links: [] // Array of link objects
  },

  /**
   * Initializes the QuickLinks component
   * Loads links from Local Storage and sets up event listeners
   */
  init() {
    this.loadLinks();
    this.setupEventListeners();
    this.render();
  },

  /**
   * Sets up event listeners for link form and interactions
   */
  setupEventListeners() {
    const linkForm = document.getElementById('link-form');
    if (linkForm) {
      linkForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const nameInput = document.getElementById('link-name-input');
        const urlInput = document.getElementById('link-url-input');
        
        const name = nameInput.value.trim();
        const url = urlInput.value.trim();
        
        if (name && url) {
          const success = this.addLink(name, url);
          if (success) {
            nameInput.value = '';
            urlInput.value = '';
          }
        }
      });
    }
  },

  /**
   * Loads links from Local Storage
   * @returns {Array} - Array of link objects
   */
  loadLinks() {
    const links = StorageService.get('productivity_dashboard_links');
    this.state.links = links || [];
    return this.state.links;
  },

  /**
   * Creates a new quick link with the given name and URL
   * @param {string} name - The display name for the link
   * @param {string} url - The URL to open
   * @returns {boolean} - True if link was created, false if validation failed
   */
  addLink(name, url) {
    const trimmedName = name.trim();
    const trimmedUrl = url.trim();
    
    if (!trimmedName || !trimmedUrl) {
      return false;
    }

    // Validate URL format
    if (!this.validateUrl(trimmedUrl)) {
      alert('URL must start with http:// or https://');
      return false;
    }

    const link = {
      id: `${Date.now()}.${Math.random()}`,
      name: trimmedName,
      url: trimmedUrl
    };

    this.state.links.push(link);
    this.saveLinks();
    this.render();
    return true;
  },

  /**
   * Validates that a URL has the required protocol prefix
   * @param {string} url - The URL to validate
   * @returns {boolean} - True if URL starts with http:// or https://
   */
  validateUrl(url) {
    return url.startsWith('http://') || url.startsWith('https://');
  },

  /**
   * Opens a URL in a new browser tab
   * @param {string} url - The URL to open
   */
  openLink(url) {
    window.open(url, '_blank', 'noopener,noreferrer');
  },

  /**
   * Removes a link from the list
   * @param {string} id - The link ID
   */
  deleteLink(id) {
    this.state.links = this.state.links.filter(link => link.id !== id);
    this.saveLinks();
    this.render();
  },

  /**
   * Persists current links to Local Storage
   */
  saveLinks() {
    StorageService.set('productivity_dashboard_links', this.state.links);
  },

  /**
   * Updates the DOM with the current link list
   */
  render() {
    const linkList = document.getElementById('link-list');
    if (!linkList) {
      return;
    }

    if (this.state.links.length === 0) {
      linkList.innerHTML = '<p class="empty-message">No quick links yet. Add one above!</p>';
      return;
    }

    linkList.innerHTML = this.state.links.map(link => `
      <div class="link-item" data-link-id="${link.id}">
        <button class="link-button" aria-label="Open ${this.escapeHtml(link.name)}">
          ${this.escapeHtml(link.name)}
        </button>
        <button class="btn-icon btn-delete-link" aria-label="Delete link">
          <span>🗑️</span>
        </button>
      </div>
    `).join('');

    // Attach event listeners to link items
    this.attachLinkEventListeners();
  },

  /**
   * Attaches event listeners to link items for interactions
   */
  attachLinkEventListeners() {
    const linkList = document.getElementById('link-list');
    if (!linkList) {
      return;
    }

    // Link button click - open URL
    linkList.querySelectorAll('.link-button').forEach(button => {
      button.addEventListener('click', (e) => {
        const linkItem = e.target.closest('.link-item');
        const linkId = linkItem.dataset.linkId;
        const link = this.state.links.find(l => l.id === linkId);
        
        if (link) {
          this.openLink(link.url);
        }
      });
    });

    // Delete button
    linkList.querySelectorAll('.btn-delete-link').forEach(button => {
      button.addEventListener('click', (e) => {
        const linkItem = e.target.closest('.link-item');
        const linkId = linkItem.dataset.linkId;
        this.deleteLink(linkId);
      });
    });
  },

  /**
   * Escapes HTML special characters to prevent XSS
   * @param {string} text - The text to escape
   * @returns {string} - Escaped text
   */
  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
};

// Export for use in other modules (if using ES6 modules)
// export default QuickLinks;

// For vanilla JS without modules, QuickLinks is available globally
