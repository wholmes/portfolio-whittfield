/* 
  Portfolio API Integration Guide
  Add this to your existing portfolio.html or portfolio.jsx
*/

// ==================== CONFIGURATION ====================

const API_BASE_URL = '/api';

// ==================== FETCH ALL CONTENT ====================

async function loadPortfolioContent() {
  try {
    // Fetch all content in parallel
    const [heroData, aboutData, contactData, projectsData, iconsData] = await Promise.all([
      fetch(`${API_BASE_URL}/hero`).then(r => r.json()),
      fetch(`${API_BASE_URL}/about`).then(r => r.json()),
      fetch(`${API_BASE_URL}/contact`).then(r => r.json()),
      fetch(`${API_BASE_URL}/projects`).then(r => r.json()),
      fetch(`${API_BASE_URL}/icons`).then(r => r.json())
    ]);

    return { heroData, aboutData, contactData, projectsData, iconsData };
  } catch (error) {
    console.error('Error loading portfolio content:', error);
    return null;
  }
}

// ==================== POPULATE HERO SECTION ====================

function populateHero(heroData) {
  // Update hero title (replace \n with <br>)
  const heroTitle = document.querySelector('.hero-title');
  if (heroTitle) {
    heroTitle.innerHTML = heroData.title.replace(/\\n/g, '<br>');
  }

  // Update hero description
  const heroDescription = document.querySelector('.hero-description');
  if (heroDescription) {
    heroDescription.textContent = heroData.description;
  }
}

// ==================== POPULATE ABOUT MODAL ====================

function populateAbout(aboutData) {
  // Update about modal content
  const aboutTitle = document.querySelector('.about-title');
  if (aboutTitle) {
    aboutTitle.textContent = aboutData.title;
  }

  const aboutSubtitle = document.querySelector('.about-subtitle');
  if (aboutSubtitle) {
    aboutSubtitle.textContent = aboutData.subtitle;
  }

  // Update about cards
  const philosophyCard = document.querySelector('[data-about="philosophy"]');
  if (philosophyCard) {
    philosophyCard.textContent = aboutData.philosophy_text;
  }

  const approachCard = document.querySelector('[data-about="approach"]');
  if (approachCard) {
    approachCard.textContent = aboutData.approach_text;
  }

  const currentlyCard = document.querySelector('[data-about="currently"]');
  if (currentlyCard) {
    currentlyCard.textContent = aboutData.currently_text;
  }

  // Update expertise list
  const expertiseList = document.querySelector('[data-about="expertise"]');
  if (expertiseList) {
    expertiseList.innerHTML = aboutData.expertise.map(item => 
      `<li class="about-card-list-item">${item}</li>`
    ).join('');
  }
}

// ==================== POPULATE CONTACT MODAL ====================

function populateContact(contactData) {
  // Update contact modal content
  const contactTitle = document.querySelector('.contact-title');
  if (contactTitle) {
    contactTitle.textContent = contactData.title;
  }

  const contactSubtitle = document.querySelector('.contact-subtitle');
  if (contactSubtitle) {
    contactSubtitle.textContent = contactData.subtitle;
  }

  // Update email links
  const emailLinks = document.querySelectorAll('a[href^="mailto:"]');
  emailLinks.forEach(link => {
    link.href = `mailto:${contactData.email}`;
    const emailText = link.querySelector('.contact-method-value');
    if (emailText) {
      emailText.textContent = contactData.email;
    }
  });
}

// ==================== POPULATE PROJECTS ====================

function populateProjects(projectsData, iconsData) {
  // Create icon lookup
  const iconMap = {};
  iconsData.forEach(icon => {
    iconMap[icon.name] = icon.svg_code;
  });

  // Render projects list
  const projectsList = document.getElementById('projectsList');
  if (!projectsList) return;

  projectsList.innerHTML = projectsData.map((project, index) => `
    <div class="project-item" data-index="${index}">
      <div class="project-grid">
        <div class="project-num">${project.project_number}</div>
        <div class="project-icon">${iconMap[project.icon_name] || ''}</div>
        <div class="project-title">${project.title}</div>
        <div class="project-details">
          <div class="project-category">${project.category}</div>
          <p class="project-description">${project.description}</p>
        </div>
        <div class="project-meta">
          <div class="project-year">${project.year}</div>
          <svg class="project-arrow" viewBox="0 0 40 40">
            <line x1="5" y1="20" x2="30" y2="20" stroke="currentColor" stroke-width="1.5"/>
            <polyline points="22,12 30,20 22,28" fill="none" stroke="currentColor" stroke-width="1.5"/>
          </svg>
        </div>
      </div>
    </div>
  `).join('');

  // Add click handlers
  document.querySelectorAll('.project-item').forEach(item => {
    item.addEventListener('click', (e) => {
      const index = parseInt(e.currentTarget.dataset.index);
      openProjectDetail(projectsData[index], iconMap);
    });
  });
}

// ==================== POPULATE PROJECT DETAIL ====================

function openProjectDetail(project, iconMap) {
  // This function should populate the detail view
  // Adapt this to your existing openProject function
  
  const detailContent = document.getElementById('detailContent');
  if (!detailContent) return;

  detailContent.innerHTML = `
    <div class="detail-header">
      <div class="detail-num">${project.project_number}</div>
      <div class="detail-year">${project.year}</div>
    </div>

    <div class="detail-intro">
      <div class="detail-category">${project.category}</div>
      <h2 class="detail-title">${project.title}</h2>
      <p class="detail-description">${project.full_description}</p>
    </div>

    <div class="screenshots-section">
      ${project.screenshots.map(screenshot => `
        <div class="screenshot-item">
          <img src="${screenshot.screenshot_url}" alt="${screenshot.caption}" class="screenshot-image">
          <p class="screenshot-caption">${screenshot.caption}</p>
        </div>
      `).join('')}
    </div>

    <div class="detail-grid">
      <div>
        <h3 class="detail-section-title">TECHNOLOGIES</h3>
        <div class="detail-list">
          ${project.technologies.map(tech => `
            <div class="detail-list-item">${tech}</div>
          `).join('')}
        </div>
      </div>

      <div>
        <h3 class="detail-section-title">KEY FEATURES</h3>
        <div class="detail-list">
          ${project.features.map(feature => `
            <div class="detail-list-item">${feature}</div>
          `).join('')}
        </div>
      </div>
    </div>

    <div class="detail-icon-display">
      <div class="project-icon">${iconMap[project.icon_name] || ''}</div>
    </div>

    <div class="detail-metadata">
      <div class="detail-meta-item">
        <h3>STATUS</h3>
        <p>${project.status}</p>
      </div>
      <div class="detail-meta-item">
        <h3>TIMELINE</h3>
        <p>${project.timeline}</p>
      </div>
      <div class="detail-meta-item">
        <h3>ROLE</h3>
        <p>${project.role}</p>
      </div>
    </div>
  `;

  // Show detail page (adapt to your sliding mechanism)
  document.getElementById('slidingContainer').classList.add('detail-open');
}

// ==================== INITIALIZATION ====================

async function initPortfolio() {
  console.log('🎨 Loading portfolio content from API...');
  
  const content = await loadPortfolioContent();
  
  if (!content) {
    console.error('❌ Failed to load content');
    return;
  }

  const { heroData, aboutData, contactData, projectsData, iconsData } = content;
  
  // Populate all sections
  populateHero(heroData);
  populateAbout(aboutData);
  populateContact(contactData);
  populateProjects(projectsData, iconsData);
  
  console.log('✅ Portfolio content loaded successfully');
}

// ==================== USAGE ====================

/*
  Add to your existing portfolio.html:

  1. Add data attributes to your HTML elements:
     <h1 class="hero-title"></h1>
     <p class="hero-description"></p>
     <div data-about="philosophy"></div>
     <div data-about="expertise"></div>

  2. Call initPortfolio on page load:
     window.addEventListener('DOMContentLoaded', initPortfolio);

  3. Or for React, call in useEffect:
     useEffect(() => {
       initPortfolio();
     }, []);
*/

// Auto-initialize when script loads
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initPortfolio);
} else {
  initPortfolio();
}
