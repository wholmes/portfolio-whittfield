const API_URL = '/api';

let currentIcons = [];
let currentProjects = [];
let screenshotCount = 0;

// Get auth token from localStorage
function getAuthHeaders() {
  const token = localStorage.getItem('auth_token');
  return {
    'Content-Type': 'application/json',
    'Authorization': token ? `Bearer ${token}` : ''
  };
}

// Check authentication on page load
async function checkAuth() {
  const token = localStorage.getItem('auth_token');
  
  if (!token) {
    window.location.href = '/login';
    return;
  }

  try {
    const response = await fetch(`${API_URL}/check-auth`, {
      headers: getAuthHeaders()
    });
    const data = await response.json();
    
    if (!data.authenticated) {
      localStorage.removeItem('auth_token');
      localStorage.removeItem('auth_username');
      window.location.href = '/login';
    }
  } catch (error) {
    console.error('Auth check error:', error);
    window.location.href = '/login';
  }
}

// Logout handler
document.addEventListener('DOMContentLoaded', () => {
  const logoutBtn = document.getElementById('logout-btn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', async () => {
      localStorage.removeItem('auth_token');
      localStorage.removeItem('auth_username');
      window.location.href = '/login';
    });
  }
  
  // Check auth first, then load content
  checkAuth().then(() => {
    loadHero();
  });
});

// Tab switching
function switchTab(tabName) {
  // Update tab buttons
  document.querySelectorAll('.tab').forEach(tab => tab.classList.remove('active'));
  event.target.classList.add('active');
  
  // Update tab content
  document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
  document.getElementById(`${tabName}-tab`).classList.add('active');
  
  // Load data for the tab
  if (tabName === 'hero') loadHero();
  if (tabName === 'about') loadAbout();
  if (tabName === 'contact') loadContact();
  if (tabName === 'projects') loadProjects();
  if (tabName === 'icons') loadIcons();
}

// ==================== HERO ====================

async function loadHero() {
  try {
    const response = await fetch(`${API_URL}/hero`, { headers: getAuthHeaders() });
    const hero = await response.json();
    
    document.getElementById('hero-title').value = hero.title;
    document.getElementById('hero-subtitle').value = hero.subtitle;
    document.getElementById('hero-description').value = hero.description;
  } catch (error) {
    console.error('Error loading hero:', error);
  }
}

document.getElementById('hero-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  
  try {
    const response = await fetch(`${API_URL}/hero`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify({
        title: document.getElementById('hero-title').value,
        subtitle: document.getElementById('hero-subtitle').value,
        description: document.getElementById('hero-description').value
      })
    });
    
    if (response.ok) {
      showSuccess('hero-success');
    }
  } catch (error) {
    console.error('Error saving hero:', error);
  }
});

// ==================== ABOUT ====================

async function loadAbout() {
  try {
    const response = await fetch(`${API_URL}/about`, { headers: getAuthHeaders() });
    const about = await response.json();
    
    document.getElementById('about-title').value = about.title;
    document.getElementById('about-subtitle').value = about.subtitle;
    document.getElementById('about-philosophy').value = about.philosophy_text;
    document.getElementById('about-approach').value = about.approach_text;
    document.getElementById('about-currently').value = about.currently_text;
    document.getElementById('about-expertise').value = about.expertise.join('\n');
  } catch (error) {
    console.error('Error loading about:', error);
  }
}

document.getElementById('about-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  
  try {
    const expertise = document.getElementById('about-expertise').value
      .split('\n')
      .filter(line => line.trim());
    
    const response = await fetch(`${API_URL}/about`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify({
        title: document.getElementById('about-title').value,
        subtitle: document.getElementById('about-subtitle').value,
        philosophy_text: document.getElementById('about-philosophy').value,
        approach_text: document.getElementById('about-approach').value,
        currently_text: document.getElementById('about-currently').value,
        expertise: expertise
      })
    });
    
    if (response.ok) {
      showSuccess('about-success');
    }
  } catch (error) {
    console.error('Error saving about:', error);
  }
});

// ==================== CONTACT ====================

async function loadContact() {
  try {
    const response = await fetch(`${API_URL}/contact`, { headers: getAuthHeaders() });
    const contact = await response.json();
    
    document.getElementById('contact-title').value = contact.title;
    document.getElementById('contact-subtitle').value = contact.subtitle;
    document.getElementById('contact-email').value = contact.email;
  } catch (error) {
    console.error('Error loading contact:', error);
  }
}

document.getElementById('contact-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  
  try {
    const response = await fetch(`${API_URL}/contact`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify({
        title: document.getElementById('contact-title').value,
        subtitle: document.getElementById('contact-subtitle').value,
        email: document.getElementById('contact-email').value
      })
    });
    
    if (response.ok) {
      showSuccess('contact-success');
    }
  } catch (error) {
    console.error('Error saving contact:', error);
  }
});

// ==================== PROJECTS ====================

async function loadProjects() {
  try {
    const response = await fetch(`${API_URL}/projects`, { headers: getAuthHeaders() });
    currentProjects = await response.json();
    
    const container = document.getElementById('projects-list');
    container.innerHTML = currentProjects.map(project => `
      <div class="project-item" draggable="true" data-project-id="${project.id}" data-display-order="${project.display_order}">
        <div class="drag-handle">
          <svg viewBox="0 0 24 24" fill="currentColor">
            <circle cx="8" cy="6" r="1.5"/>
            <circle cx="8" cy="12" r="1.5"/>
            <circle cx="8" cy="18" r="1.5"/>
            <circle cx="16" cy="6" r="1.5"/>
            <circle cx="16" cy="12" r="1.5"/>
            <circle cx="16" cy="18" r="1.5"/>
          </svg>
        </div>
        <div class="project-number">${project.project_number}</div>
        <div class="project-info">
          <h3>${project.title}</h3>
          <div class="project-meta">${project.category} • ${project.year}</div>
        </div>
        <div class="project-actions">
          <button class="btn" onclick="editProject(${project.id})">Edit</button>
          <button class="btn btn-danger" onclick="deleteProject(${project.id})">Delete</button>
        </div>
      </div>
    `).join('');
    
    // Setup drag and drop
    setupDragAndDrop();
  } catch (error) {
    console.error('Error loading projects:', error);
  }
}

function openProjectModal(projectId = null) {
  const modal = document.getElementById('project-modal');
  const form = document.getElementById('project-form');
  
  // Load icons into dropdown
  loadIconsDropdown();
  
  if (projectId) {
    // Edit mode
    document.getElementById('modal-title').textContent = 'Edit Project';
    const project = currentProjects.find(p => p.id === projectId);
    if (project) {
      document.getElementById('project-id').value = project.id;
      document.getElementById('project-number').value = project.project_number;
      document.getElementById('project-title').value = project.title;
      document.getElementById('project-category').value = project.category;
      document.getElementById('project-year').value = project.year;
      document.getElementById('project-description').value = project.description;
      document.getElementById('project-full-description').value = project.full_description;
      document.getElementById('project-icon').value = project.icon_name;
      document.getElementById('project-technologies').value = project.technologies.join('\n');
      document.getElementById('project-features').value = project.features.join('\n');
      document.getElementById('project-status').value = project.status;
      document.getElementById('project-timeline').value = project.timeline;
      document.getElementById('project-role').value = project.role;
      document.getElementById('project-website-url').value = project.website_url || '';
      document.getElementById('project-github-url').value = project.github_url || '';
      
      // Load screenshots
      const container = document.getElementById('screenshots-container');
      container.innerHTML = '';
      screenshotCount = 0;
      project.screenshots.forEach(screenshot => {
        addScreenshot(screenshot.screenshot_url, screenshot.caption, screenshot.size || 'large');
      });
    }
  } else {
    // Add mode
    document.getElementById('modal-title').textContent = 'Add Project';
    form.reset();
    document.getElementById('project-id').value = '';
    document.getElementById('project-website-url').value = '';
    document.getElementById('project-github-url').value = '';
    document.getElementById('screenshots-container').innerHTML = '';
    screenshotCount = 0;
  }
  
  modal.classList.add('active');
  
  // Initialize screenshot drag and drop after modal opens
  setTimeout(() => {
    initScreenshotSortable();
  }, 100);
}

function closeProjectModal() {
  document.getElementById('project-modal').classList.remove('active');
}

function editProject(id) {
  openProjectModal(id);
}

async function deleteProject(id) {
  if (!confirm('Are you sure you want to delete this project?')) return;
  
  try {
    const response = await fetch(`${API_URL}/projects/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });
    
    if (response.ok) {
      loadProjects();
    }
  } catch (error) {
    console.error('Error deleting project:', error);
  }
}

function addScreenshot(url = '', caption = '', size = 'large') {
  const container = document.getElementById('screenshots-container');
  const index = screenshotCount++;
  
  // Detect if URL is YouTube or video
  const isYouTube = url.includes('youtube.com') || url.includes('youtu.be');
  const isVideo = url.match(/\.(mp4|webm|mov|avi)$/i) || isYouTube;
  
  const div = document.createElement('div');
  div.className = 'screenshot-editor';
  div.innerHTML = `
    <div class="screenshot-drag-handle" style="cursor: move; padding: 0.5rem; background: rgba(232, 232, 232, 0.05); border-bottom: 1px solid rgba(232, 232, 232, 0.1); display: flex; align-items: center; gap: 0.5rem; color: rgba(232, 232, 232, 0.5);">
      <svg viewBox="0 0 24 24" fill="currentColor" style="width: 1rem; height: 1rem;">
        <circle cx="8" cy="6" r="1.5"/>
        <circle cx="8" cy="12" r="1.5"/>
        <circle cx="8" cy="18" r="1.5"/>
        <circle cx="16" cy="6" r="1.5"/>
        <circle cx="16" cy="12" r="1.5"/>
        <circle cx="16" cy="18" r="1.5"/>
      </svg>
      <span style="font-size: 0.75rem; opacity: 0.7;">Drag to reorder</span>
    </div>
    <div class="form-group">
      <label>Upload Image/Video or Enter URL</label>
      <div style="display: flex; gap: 1rem; align-items: flex-start;">
        <div style="flex: 1;">
          <input type="file" class="screenshot-file" accept="image/jpeg,image/jpg,image/png,image/svg+xml,video/mp4,video/webm,video/quicktime" multiple style="margin-bottom: 0.5rem;">
          <input type="text" class="screenshot-url" value="${url}" placeholder="Or enter URL (image, video, or YouTube link)">
          <div style="font-size: 0.75rem; opacity: 0.6; margin-top: 0.25rem;">You can select multiple files at once</div>
        </div>
        <div class="screenshot-preview" style="width: 100px; height: 100px; border: 1px solid #ddd; display: ${url ? 'block' : 'none'}; background-size: cover; background-position: center; ${isVideo && !isYouTube ? 'background-image: none;' : `background-image: url('${url}');`} border-radius: 4px; position: relative;">
          ${isVideo ? '<div style="position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; background: rgba(0,0,0,0.5); color: white; font-size: 0.75rem;">VIDEO</div>' : ''}
        </div>
      </div>
      <div class="upload-status" style="margin-top: 0.5rem; font-size: 0.875rem; color: #666;"></div>
    </div>
    <div class="form-group">
      <label>Full Size Display</label>
      <select class="screenshot-size" style="width: 100%; padding: 0.5rem; background: #1a1a1a; border: 1px solid rgba(232, 232, 232, 0.2); color: #e8e8e8; border-radius: 4px;">
        <option value="small" ${size === 'small' ? 'selected' : ''}>Small (50% width)</option>
        <option value="medium" ${size === 'medium' ? 'selected' : ''}>Medium (75% width)</option>
        <option value="large" ${size === 'large' ? 'selected' : ''}>Large (90% width)</option>
        <option value="full" ${size === 'full' ? 'selected' : ''}>Full (95% width)</option>
        <option value="real" ${size === 'real' ? 'selected' : ''}>Real Size (actual dimensions)</option>
      </select>
    </div>
    <div class="form-group">
      <label>Caption</label>
      <textarea class="screenshot-caption" rows="2">${caption}</textarea>
    </div>
    <button type="button" class="btn btn-danger" onclick="this.parentElement.remove()">Remove</button>
  `;
  
  container.appendChild(div);
  
  // Set up file upload handler
  const fileInput = div.querySelector('.screenshot-file');
  const urlInput = div.querySelector('.screenshot-url');
  const preview = div.querySelector('.screenshot-preview');
  const status = div.querySelector('.upload-status');
  
  fileInput.addEventListener('change', async (e) => {
    const files = Array.from(e.target.files);
    if (!files || files.length === 0) return;
    
    // If multiple files, upload each and create new screenshot entries
    if (files.length > 1) {
      status.textContent = `Uploading ${files.length} files...`;
      status.style.color = '#666';
      
      let successCount = 0;
      let errorCount = 0;
      
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        
        // Validate file type (images and videos)
        const allowedImageTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/svg+xml'];
        const allowedVideoTypes = ['video/mp4', 'video/webm', 'video/quicktime'];
        const isVideo = allowedVideoTypes.includes(file.type);
        
        if (!allowedImageTypes.includes(file.type) && !isVideo) {
          errorCount++;
          continue;
        }
        
        // Validate file size (images: 10MB, videos: 100MB)
        const maxSize = isVideo ? 100 * 1024 * 1024 : 10 * 1024 * 1024;
        if (file.size > maxSize) {
          errorCount++;
          continue;
        }
        
        try {
          const formData = new FormData();
          formData.append('image', file);
          
          const token = localStorage.getItem('auth_token');
          const response = await fetch(`${API_URL}/upload`, {
            method: 'POST',
            headers: {
              'Authorization': token ? `Bearer ${token}` : ''
            },
            body: formData
          });
          
          const data = await response.json();
          
          if (response.ok && data.success) {
            // Create a new screenshot entry for this file
            addScreenshot(data.url, '');
            successCount++;
          } else {
            errorCount++;
          }
        } catch (error) {
          console.error('Upload error:', error);
          errorCount++;
        }
      }
      
      // Update status for the current entry
      if (successCount > 0) {
        status.textContent = `✅ ${successCount} file(s) uploaded successfully${errorCount > 0 ? `, ${errorCount} failed` : ''}`;
        status.style.color = '#2e7d32';
      } else {
        status.textContent = `❌ All uploads failed`;
        status.style.color = '#d32f2f';
      }
      
      fileInput.value = ''; // Clear file input
      return;
    }
    
    // Single file upload (existing behavior)
    const file = files[0];
    
    // Validate file type (images and videos)
    const allowedImageTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/svg+xml'];
    const allowedVideoTypes = ['video/mp4', 'video/webm', 'video/quicktime'];
    const isVideo = allowedVideoTypes.includes(file.type);
    
    if (!allowedImageTypes.includes(file.type) && !isVideo) {
      status.textContent = 'Error: Only JPG, PNG, SVG, MP4, WebM, and MOV files are allowed.';
      status.style.color = '#d32f2f';
      return;
    }
    
    // Validate file size (images: 10MB, videos: 100MB)
    const maxSize = isVideo ? 100 * 1024 * 1024 : 10 * 1024 * 1024;
    if (file.size > maxSize) {
      status.textContent = `Error: ${isVideo ? 'Video' : 'Image'} file size must be less than ${isVideo ? '100MB' : '10MB'}.`;
      status.style.color = '#d32f2f';
      return;
    }
    
    status.textContent = 'Uploading...';
    status.style.color = '#666';
    
    try {
      const formData = new FormData();
      formData.append('image', file); // Keep same field name for backward compatibility
      
      const token = localStorage.getItem('auth_token');
      const response = await fetch(`${API_URL}/upload`, {
        method: 'POST',
        headers: {
          'Authorization': token ? `Bearer ${token}` : ''
        },
        body: formData
      });
      
      const data = await response.json();
      
      if (response.ok && data.success) {
        urlInput.value = data.url;
        if (isVideo) {
          preview.innerHTML = '<div style="position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; background: rgba(0,0,0,0.5); color: white; font-size: 0.75rem;">VIDEO</div>';
        } else {
          preview.style.backgroundImage = `url(${data.url})`;
        }
        preview.style.display = 'block';
        status.textContent = 'Upload successful!';
        status.style.color = '#2e7d32';
        fileInput.value = ''; // Clear file input
      } else {
        status.textContent = `Error: ${data.error || 'Upload failed'}`;
        status.style.color = '#d32f2f';
      }
    } catch (error) {
      console.error('Upload error:', error);
      status.textContent = 'Error: Failed to upload file.';
      status.style.color = '#d32f2f';
    }
  });
  
  // Update preview when URL changes
  urlInput.addEventListener('input', (e) => {
    const url = e.target.value.trim();
    if (url) {
      const isYouTube = url.includes('youtube.com') || url.includes('youtu.be');
      const isVideo = url.match(/\.(mp4|webm|mov|avi)$/i) || isYouTube;
      
      if (isVideo) {
        preview.innerHTML = '<div style="position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; background: rgba(0,0,0,0.5); color: white; font-size: 0.75rem;">VIDEO</div>';
        preview.style.backgroundImage = 'none';
      } else {
        preview.style.backgroundImage = `url(${url})`;
        preview.innerHTML = '';
      }
      preview.style.display = 'block';
    } else {
      preview.style.display = 'none';
    }
  });
  
  // Reinitialize sortable after adding new screenshot
  initScreenshotSortable();
}

// ==================== SCREENSHOT REORDERING ====================

let screenshotSortable = null;

function initScreenshotSortable() {
  const container = document.getElementById('screenshots-container');
  
  if (!container) {
    return;
  }
  
  // Destroy existing sortable if it exists
  if (screenshotSortable) {
    screenshotSortable.destroy();
    screenshotSortable = null;
  }
  
  // Initialize SortableJS
  screenshotSortable = Sortable.create(container, {
    animation: 150,
    handle: '.screenshot-drag-handle',  // Only drag by the handle
    ghostClass: 'sortable-ghost',
    chosenClass: 'sortable-chosen',
    dragClass: 'sortable-drag',
    filter: '.btn-danger', // Prevent dragging when clicking remove button
    preventOnFilter: false
  });
  
  console.log('✅ Screenshot drag and drop initialized');
}

document.getElementById('project-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  
  try {
    const projectId = document.getElementById('project-id').value;
    const technologies = document.getElementById('project-technologies').value
      .split('\n')
      .filter(line => line.trim());
    const features = document.getElementById('project-features').value
      .split('\n')
      .filter(line => line.trim());
    
    // Collect screenshots
    const screenshots = Array.from(document.querySelectorAll('.screenshot-editor')).map((editor, index) => ({
      screenshot_url: editor.querySelector('.screenshot-url').value,
      caption: editor.querySelector('.screenshot-caption').value,
      size: editor.querySelector('.screenshot-size').value || 'large'
    }));
    
    const data = {
      project_number: document.getElementById('project-number').value,
      title: document.getElementById('project-title').value,
      category: document.getElementById('project-category').value,
      year: document.getElementById('project-year').value,
      description: document.getElementById('project-description').value,
      full_description: document.getElementById('project-full-description').value,
      icon_name: document.getElementById('project-icon').value,
      technologies,
      features,
      status: document.getElementById('project-status').value,
      timeline: document.getElementById('project-timeline').value,
      role: document.getElementById('project-role').value,
      website_url: document.getElementById('project-website-url').value.trim() || null,
      github_url: document.getElementById('project-github-url').value.trim() || null,
      screenshots
    };
    
    const url = projectId ? `${API_URL}/projects/${projectId}` : `${API_URL}/projects`;
    const method = projectId ? 'PUT' : 'POST';
    
    const response = await fetch(url, {
      method,
      headers: getAuthHeaders(),
      body: JSON.stringify(data)
    });
    
    if (response.ok) {
      showSuccess('project-success');
      setTimeout(() => {
        closeProjectModal();
        loadProjects();
      }, 1000);
    }
  } catch (error) {
    console.error('Error saving project:', error);
  }
});

// ==================== ICONS ====================

async function loadIcons() {
  try {
    const response = await fetch(`${API_URL}/icons`, { headers: getAuthHeaders() });
    currentIcons = await response.json();
    
    const container = document.getElementById('icons-grid');
    container.innerHTML = currentIcons.map(icon => `
      <div class="icon-item">
        ${icon.svg_code}
        <div class="icon-name">${icon.name}</div>
        <div class="icon-name" style="opacity: 0.4;">${icon.category}</div>
      </div>
    `).join('');
  } catch (error) {
    console.error('Error loading icons:', error);
  }
}

async function loadIconsDropdown() {
  if (currentIcons.length === 0) {
    const response = await fetch(`${API_URL}/icons`, { headers: getAuthHeaders() });
    currentIcons = await response.json();
  }
  
  const select = document.getElementById('project-icon');
  select.innerHTML = currentIcons.map(icon => `
    <option value="${icon.name}">${icon.name} (${icon.category})</option>
  `).join('');
}

// ==================== UTILITIES ====================

// Drag and Drop with SortableJS
function setupDragAndDrop() {
  const projectsList = document.getElementById('projects-list');
  
  if (!projectsList) {
    console.error('Projects list not found');
    return;
  }
  
  // Initialize SortableJS
  Sortable.create(projectsList, {
    animation: 150,
    handle: '.drag-handle',  // Only drag by the handle
    ghostClass: 'sortable-ghost',
    chosenClass: 'sortable-chosen',
    dragClass: 'sortable-drag',
    
    // When drag ends, save the new order
    onEnd: function(evt) {
      console.log('🔄 Item moved from index', evt.oldIndex, 'to', evt.newIndex);
      saveNewOrder();
    }
  });
  
  console.log('✅ SortableJS initialized on projects list');
}

async function saveNewOrder() {
  const container = document.getElementById('projects-list');
  const items = container.querySelectorAll('.project-item');
  
  const newOrder = Array.from(items).map((item, index) => ({
    id: parseInt(item.dataset.projectId),
    display_order: index + 1
  }));

  try {
    console.log('💾 Saving new order...', newOrder);
    
    const response = await fetch(`${API_URL}/projects/reorder`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify({ projects: newOrder })
    });

    if (response.ok) {
      console.log('✅ Project order saved successfully');
      
      // Show success message
      const successMsg = document.createElement('div');
      successMsg.style.cssText = 'position: fixed; top: 20px; right: 20px; background: #10b981; color: white; padding: 1rem 1.5rem; border-radius: 4px; z-index: 10000; font-size: 0.875rem;';
      successMsg.textContent = '✅ Project order saved!';
      document.body.appendChild(successMsg);
      
      setTimeout(() => successMsg.remove(), 2000);
      
      // Reload to update project numbers
      await loadProjects();
    } else {
      const error = await response.json();
      console.error('Failed to save order:', error);
      alert('Failed to save project order. Please try again.');
    }
  } catch (error) {
    console.error('Error saving order:', error);
    alert('Error saving project order. Please try again.');
  }
}

function showSuccess(elementId) {
  const element = document.getElementById(elementId);
  element.classList.add('show');
  setTimeout(() => {
    element.classList.remove('show');
  }, 3000);
}

// Initialize
