const initSqlJs = require('sql.js');
const fs = require('fs');

async function initializeDatabase() {
  console.log('🗄️  Initializing database...');

  const SQL = await initSqlJs();
  const db = new SQL.Database();

  // Create tables
  db.run(`
    CREATE TABLE IF NOT EXISTS hero (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      title TEXT NOT NULL,
      subtitle TEXT NOT NULL,
      description TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS about (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      title TEXT NOT NULL,
      subtitle TEXT NOT NULL,
      philosophy_text TEXT NOT NULL,
      approach_text TEXT NOT NULL,
      currently_text TEXT NOT NULL,
      expertise TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS contact (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      title TEXT NOT NULL,
      subtitle TEXT NOT NULL,
      email TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS projects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      project_number TEXT NOT NULL,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      year TEXT NOT NULL,
      description TEXT NOT NULL,
      full_description TEXT NOT NULL,
      icon_name TEXT NOT NULL,
      technologies TEXT NOT NULL,
      features TEXT NOT NULL,
      status TEXT DEFAULT 'In Production',
      timeline TEXT DEFAULT '6 months',
      role TEXT DEFAULT 'Lead Developer',
      display_order INTEGER NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS project_screenshots (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      project_id INTEGER NOT NULL,
      screenshot_url TEXT NOT NULL,
      caption TEXT NOT NULL,
      display_order INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS icons (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT UNIQUE NOT NULL,
      svg_code TEXT NOT NULL,
      category TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  console.log('✅ Tables created');

  // Insert default hero content
  db.run(`
    INSERT OR REPLACE INTO hero (id, title, subtitle, description)
    VALUES (1, ?, ?, ?)
  `, ['Whittfield\nHolmes', 'Developer • Creator • Experimentalist', 'Developer and creator specializing in behavioral analytics, spatial computing, and experimental interfaces.']);

  // Insert default about content
  db.run(`
    INSERT OR REPLACE INTO about (id, title, subtitle, philosophy_text, approach_text, currently_text, expertise)
    VALUES (1, ?, ?, ?, ?, ?, ?)
  `, [
    'About',
    'Developer • Creator • Experimentalist',
    'I build tools that reveal patterns in human behavior, creating interfaces that feel more like conversations than transactions.',
    'Every project is an experiment. I push boundaries between analytics and experience, making the invisible visible through thoughtful design.',
    'Building Intently, exploring the intersection of AI and user behavior, and crafting experimental web experiences.',
    JSON.stringify(['Behavioral Analytics', 'Spatial Computing', 'Full-Stack Development', '3D Interfaces', 'Data Visualization'])
  ]);

  // Insert default contact content
  db.run(`
    INSERT OR REPLACE INTO contact (id, title, subtitle, email)
    VALUES (1, ?, ?, ?)
  `, ['Communication Protocols', 'Select your preferred method', 'hello@whittfieldholmes.com']);

  console.log('✅ Default content inserted');

  // Insert icon library
  const icons = [
    { name: 'circle_analytics', category: 'Analytics', svg: `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="30" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="50" cy="50" r="5" fill="currentColor"/><path d="M50 50 L50 20 M50 50 L80 50 M50 50 L35 75" stroke="currentColor" stroke-width="2"/></svg>` },
    { name: 'mobile_device', category: 'Mobile', svg: `<svg viewBox="0 0 100 100"><rect x="30" y="10" width="40" height="70" rx="5" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="50" cy="85" r="3" fill="currentColor"/></svg>` },
    { name: 'data_layers', category: 'Data', svg: `<svg viewBox="0 0 100 100"><rect x="10" y="15" width="80" height="15" fill="currentColor" opacity="0.3"/><rect x="10" y="40" width="80" height="15" fill="currentColor" opacity="0.6"/><rect x="10" y="65" width="80" height="15" fill="currentColor"/></svg>` },
    { name: 'cube_3d', category: '3D', svg: `<svg viewBox="0 0 100 100"><path d="M50 20 L80 40 L80 70 L50 90 L20 70 L20 40 Z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M50 20 L50 50 M80 40 L50 50 M20 40 L50 50" stroke="currentColor" stroke-width="2"/></svg>` },
    { name: 'tool_wrench', category: 'Tools', svg: `<svg viewBox="0 0 100 100"><circle cx="30" cy="30" r="15" fill="none" stroke="currentColor" stroke-width="2"/><path d="M40 40 L75 75" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><circle cx="75" cy="75" r="8" fill="currentColor"/></svg>` },
    { name: 'play_arrow', category: 'Media', svg: `<svg viewBox="0 0 100 100"><path d="M20 50 L40 30 L40 70 Z" fill="currentColor"/><rect x="45" y="45" width="35" height="10" fill="currentColor"/></svg>` },
    { name: 'chart_line', category: 'Analytics', svg: `<svg viewBox="0 0 100 100"><path d="M10 80 L30 60 L50 70 L70 40 L90 50" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="30" cy="60" r="4" fill="currentColor"/><circle cx="50" cy="70" r="4" fill="currentColor"/><circle cx="70" cy="40" r="4" fill="currentColor"/></svg>` },
    { name: 'database', category: 'Data', svg: `<svg viewBox="0 0 100 100"><ellipse cx="50" cy="30" rx="35" ry="12" fill="none" stroke="currentColor" stroke-width="2"/><path d="M15 30 L15 70 Q15 82 50 82 Q85 82 85 70 L85 30" fill="none" stroke="currentColor" stroke-width="2"/><ellipse cx="50" cy="50" rx="35" ry="12" fill="none" stroke="currentColor" stroke-width="2"/></svg>` },
    { name: 'code_brackets', category: 'Development', svg: `<svg viewBox="0 0 100 100"><path d="M35 20 L15 50 L35 80" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M65 20 L85 50 L65 80" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><line x1="55" y1="20" x2="45" y2="80" stroke="currentColor" stroke-width="3"/></svg>` },
    { name: 'cloud', category: 'Infrastructure', svg: `<svg viewBox="0 0 100 100"><path d="M25 60 Q25 45 35 40 Q35 30 50 30 Q65 30 70 40 Q80 40 80 55 Q80 70 65 70 L35 70 Q25 70 25 60 Z" fill="none" stroke="currentColor" stroke-width="2"/></svg>` },
    { name: 'rocket', category: 'Launch', svg: `<svg viewBox="0 0 100 100"><path d="M50 10 L60 40 L70 30 L55 60 L50 50 L45 60 L30 30 L40 40 Z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="50" cy="30" r="5" fill="currentColor"/><path d="M35 70 L30 85" stroke="currentColor" stroke-width="2"/><path d="M65 70 L70 85" stroke="currentColor" stroke-width="2"/></svg>` },
    { name: 'gear', category: 'Settings', svg: `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="15" fill="none" stroke="currentColor" stroke-width="2"/><path d="M50 20 L54 35 L46 35 Z M80 50 L65 54 L65 46 Z M50 80 L46 65 L54 65 Z M20 50 L35 46 L35 54 Z" fill="currentColor"/></svg>` },
    { name: 'puzzle', category: 'Integration', svg: `<svg viewBox="0 0 100 100"><path d="M20 20 L45 20 L45 15 L50 15 L55 20 L80 20 L80 45 L85 45 L85 50 L80 55 L80 80 L20 80 Z" fill="none" stroke="currentColor" stroke-width="2"/></svg>` },
    { name: 'lightning', category: 'Performance', svg: `<svg viewBox="0 0 100 100"><path d="M55 10 L25 50 L45 50 L35 90 L70 40 L50 40 Z" fill="currentColor"/></svg>` },
    { name: 'globe', category: 'Web', svg: `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="35" fill="none" stroke="currentColor" stroke-width="2"/><ellipse cx="50" cy="50" rx="15" ry="35" fill="none" stroke="currentColor" stroke-width="2"/><line x1="15" y1="50" x2="85" y2="50" stroke="currentColor" stroke-width="2"/><path d="M50 15 Q65 50 50 85" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M50 15 Q35 50 50 85" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>` },
    { name: 'shield', category: 'Security', svg: `<svg viewBox="0 0 100 100"><path d="M50 10 L80 25 L80 50 Q80 75 50 90 Q20 75 20 50 L20 25 Z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M40 50 L47 57 L62 42" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>` },
    { name: 'layers', category: 'Architecture', svg: `<svg viewBox="0 0 100 100"><path d="M50 20 L80 35 L50 50 L20 35 Z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M20 45 L50 60 L80 45" fill="none" stroke="currentColor" stroke-width="2"/><path d="M20 60 L50 75 L80 60" fill="none" stroke="currentColor" stroke-width="2"/></svg>` },
    { name: 'message', category: 'Communication', svg: `<svg viewBox="0 0 100 100"><rect x="15" y="25" width="70" height="45" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M35 50 L65 50 M35 60 L55 60" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>` },
    { name: 'book', category: 'Learning', svg: `<svg viewBox="0 0 100 100"><path d="M20 20 L20 80 L50 75 L80 80 L80 20 L50 25 Z" fill="none" stroke="currentColor" stroke-width="2"/><line x1="50" y1="25" x2="50" y2="75" stroke="currentColor" stroke-width="2"/><line x1="30" y1="35" x2="45" y2="33" stroke="currentColor" stroke-width="1.5"/><line x1="30" y1="45" x2="45" y2="43" stroke="currentColor" stroke-width="1.5"/><line x1="30" y1="55" x2="45" y2="53" stroke="currentColor" stroke-width="1.5"/></svg>` },
    { name: 'star', category: 'Featured', svg: `<svg viewBox="0 0 100 100"><path d="M50 15 L58 40 L85 40 L63 57 L71 82 L50 65 L29 82 L37 57 L15 40 L42 40 Z" fill="none" stroke="currentColor" stroke-width="2"/></svg>` },
    { name: 'brain', category: 'AI', svg: `<svg viewBox="0 0 100 100"><path d="M35 30 Q25 30 25 40 Q25 50 30 55 Q25 60 25 70 Q25 80 35 80 L65 80 Q75 80 75 70 Q75 60 70 55 Q75 50 75 40 Q75 30 65 30 L50 30 L35 30" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="42" cy="45" r="3" fill="currentColor"/><circle cx="58" cy="45" r="3" fill="currentColor"/></svg>` },
    { name: 'camera', category: 'Media', svg: `<svg viewBox="0 0 100 100"><rect x="15" y="30" width="70" height="45" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="50" cy="52" r="12" fill="none" stroke="currentColor" stroke-width="2"/><rect x="40" y="20" width="20" height="10" rx="2" fill="currentColor"/><circle cx="70" cy="40" r="3" fill="currentColor"/></svg>` },
    { name: 'package', category: 'Product', svg: `<svg viewBox="0 0 100 100"><path d="M50 10 L85 30 L85 70 L50 90 L15 70 L15 30 Z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M50 10 L50 50 M85 30 L50 50 M15 30 L50 50" stroke="currentColor" stroke-width="2"/><path d="M32.5 20 L67.5 40" stroke="currentColor" stroke-width="2"/></svg>` },
    { name: 'paint', category: 'Design', svg: `<svg viewBox="0 0 100 100"><circle cx="35" cy="35" r="15" fill="none" stroke="currentColor" stroke-width="2"/><path d="M45 45 L70 70" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><path d="M70 70 L75 85 L85 75 Z" fill="currentColor"/></svg>` },
    { name: 'terminal', category: 'Development', svg: `<svg viewBox="0 0 100 100"><rect x="10" y="20" width="80" height="60" rx="3" fill="none" stroke="currentColor" stroke-width="2"/><path d="M20 35 L30 45 L20 55" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><line x1="40" y1="55" x2="60" y2="55" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>` }
  ];

  icons.forEach(icon => {
    try {
      db.run('INSERT OR IGNORE INTO icons (name, svg_code, category) VALUES (?, ?, ?)', 
        [icon.name, icon.svg, icon.category]);
    } catch (e) {
      // Ignore duplicates
    }
  });

  console.log(`✅ ${icons.length} icons inserted`);

  // Insert default projects
  const projects = [
    {
      number: '01',
      title: 'Intently',
      category: 'SaaS Platform',
      year: '2024',
      description: 'Behavioral analytics engine with advanced intent classification',
      fullDescription: 'Intently is a comprehensive SaaS platform that transforms user behavior into actionable insights. The system employs sophisticated intent classification algorithms to categorize users into segments like "Deep Dive," "Purchaser," and "Researcher" based on behavioral signals. Built with React and Node.js, it provides real-time tracking across web and mobile platforms.',
      icon: 'circle_analytics',
      technologies: ['React', 'Node.js', 'PostgreSQL', 'Redis', 'Machine Learning'],
      features: ['Real-time behavioral tracking', 'Advanced intent classification', 'Predictive analytics dashboard', 'Custom segment builder', 'Cross-platform tracking'],
      screenshots: [
        { url: 'placeholder-dashboard.jpg', caption: 'Main analytics dashboard showing real-time user behavior streams and intent classification segments' },
        { url: 'placeholder-segments.jpg', caption: 'Custom segment builder interface with advanced filtering and rule configuration' },
        { url: 'placeholder-intent.jpg', caption: 'Detailed intent analysis view with behavioral pattern visualization and predictive scoring' }
      ]
    },
    {
      number: '02',
      title: 'Intently Mobile',
      category: 'iOS Application',
      year: '2024',
      description: 'Native iOS admin dashboard for system monitoring',
      fullDescription: 'Native iOS companion application built with React Native and Expo, providing system administrators with comprehensive monitoring capabilities and customer analytics on the go. Features extensive data visualizations, real-time system health monitoring, and background service management. Designed as a "Super Admin command center" for the Intently platform.',
      icon: 'mobile_device',
      technologies: ['React Native', 'Expo', 'TypeScript', 'Chart.js', 'WebSocket'],
      features: ['System health monitoring', 'Background services management', 'Customer analytics visualization', 'Real-time notifications', 'Performance metrics tracking'],
      screenshots: [
        { url: 'placeholder-monitor.jpg', caption: 'Real-time system health dashboard with service status indicators and performance metrics' },
        { url: 'placeholder-analytics.jpg', caption: 'Customer analytics interface featuring interactive charts and cohort analysis tools' }
      ]
    },
    {
      number: '03',
      title: 'Advanced DataLayer Tracker',
      category: 'WordPress Plugin',
      year: '2024',
      description: 'Enterprise-grade behavioral tracking for WordPress',
      fullDescription: 'Enterprise-grade WordPress plugin that provides deep behavioral insights through advanced DataLayer implementation. Features sophisticated intent classification that categorizes users as "Deep Dive," "Purchaser," or "Researcher" based on engagement signals. Includes WooCommerce integration for purchase tracking, video tracking modules for multiple platforms (YouTube, Vimeo, Wistia), and comprehensive GDPR-compliant consent management.',
      icon: 'data_layers',
      technologies: ['PHP', 'JavaScript', 'WordPress API', 'WooCommerce', 'MySQL'],
      features: ['Intent classification system', 'WooCommerce purchase tracking', 'Multi-platform video tracking', 'Session management', 'GDPR compliance tools', 'Custom event tracking'],
      screenshots: [
        { url: 'placeholder-plugin.jpg', caption: 'WordPress admin interface showing tracking configuration and event monitoring' },
        { url: 'placeholder-events.jpg', caption: 'Real-time event stream with detailed user interaction logs and WooCommerce purchase events' },
        { url: 'placeholder-gdpr.jpg', caption: 'GDPR compliance dashboard with consent management and data retention controls' }
      ]
    },
    {
      number: '04',
      title: 'Spatial Match',
      category: 'Spatial Computing',
      year: '2024',
      description: 'Interactive matching game in 3D space',
      fullDescription: 'Experimental spatial computing experience that reimagines the classic memory matching game in three-dimensional space. Built for Vision Pro and spatial computing platforms, the game features intuitive hand tracking controls and spatial audio feedback. Players match pairs of cards floating in 3D space, with difficulty scaling through spatial complexity.',
      icon: 'cube_3d',
      technologies: ['Swift', 'RealityKit', 'SwiftUI', 'Spatial Audio', 'Hand Tracking'],
      features: ['3D spatial card layout', 'Hand tracking controls', 'Spatial audio feedback', 'Dynamic difficulty scaling', 'Immersive environments'],
      screenshots: [
        { url: 'placeholder-spatial.jpg', caption: 'Cards arranged in 3D space with hand tracking visualization' },
        { url: 'placeholder-gameplay.jpg', caption: 'Active gameplay showing matched pairs and spatial interaction indicators' }
      ]
    },
    {
      number: '05',
      title: 'Forge3D',
      category: '3D Design Tool',
      year: '2024',
      description: 'Browser-based 3D modeling and design application',
      fullDescription: 'Web-based 3D design application that brings professional modeling tools to the browser. Features real-time rendering with Three.js, intuitive mesh manipulation, material editing, and a component-based design system. Exports to common 3D formats including OBJ, GLTF, and STL for 3D printing.',
      icon: 'cube_3d',
      technologies: ['React', 'Three.js', 'WebGL', 'TypeScript', 'Web Workers'],
      features: ['Real-time 3D rendering', 'Mesh manipulation tools', 'Material editor', 'Multiple export formats', 'Component library', 'Lighting system'],
      screenshots: [
        { url: 'placeholder-forge.jpg', caption: 'Main 3D workspace with object manipulation tools and material editor' },
        { url: 'placeholder-export.jpg', caption: 'Export dialog showing multiple format options and optimization settings' }
      ]
    },
    {
      number: '06',
      title: 'PromptForge',
      category: 'AI Tool',
      year: '2024',
      description: 'Advanced prompt engineering and management platform',
      fullDescription: 'Comprehensive platform for crafting, testing, and managing AI prompts. Features a visual prompt builder, version control for prompt iterations, A/B testing capabilities, and analytics to track prompt performance. Supports multiple AI models and provides templates for common use cases.',
      icon: 'brain',
      technologies: ['React', 'Node.js', 'OpenAI API', 'Anthropic API', 'MongoDB'],
      features: ['Visual prompt builder', 'Version control system', 'A/B testing framework', 'Performance analytics', 'Multi-model support', 'Template library'],
      screenshots: [
        { url: 'placeholder-prompt.jpg', caption: 'Visual prompt builder with template selection and parameter tuning' },
        { url: 'placeholder-testing.jpg', caption: 'A/B testing interface comparing prompt variations across multiple models' },
        { url: 'placeholder-analytics.jpg', caption: 'Analytics dashboard showing prompt performance metrics and optimization suggestions' }
      ]
    },
    {
      number: '07',
      title: 'The Digital Craftsman',
      category: 'eBook',
      year: '2024',
      description: 'Guide to building meaningful digital products',
      fullDescription: 'A comprehensive guide exploring the intersection of craftsmanship and digital product development. Covers principles of intentional design, behavioral analytics, user experience research, and building products that respect user attention. Written for developers and designers who want to create more thoughtful, human-centered digital experiences.',
      icon: 'book',
      technologies: ['Markdown', 'Typography', 'Digital Publishing', 'Interactive Examples'],
      features: ['12 chapters on digital craftsmanship', 'Interactive code examples', 'Case studies from real projects', 'Behavioral design principles', 'Ethics in analytics'],
      screenshots: [
        { url: 'placeholder-book.jpg', caption: 'Chapter on behavioral design patterns with interactive examples' },
        { url: 'placeholder-case.jpg', caption: 'Case study breakdown showing before/after design decisions' }
      ]
    }
  ];

  projects.forEach((project, index) => {
    const stmt = db.prepare(`
      INSERT INTO projects (
        project_number, title, category, year, description, full_description,
        icon_name, technologies, features, display_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    
    stmt.run([
      project.number,
      project.title,
      project.category,
      project.year,
      project.description,
      project.fullDescription,
      project.icon,
      JSON.stringify(project.technologies),
      JSON.stringify(project.features),
      index + 1
    ]);
    
    const projectId = db.exec('SELECT last_insert_rowid()')[0].values[0][0];
    
    project.screenshots.forEach((screenshot, screenshotIndex) => {
      const screenshotStmt = db.prepare(`
        INSERT INTO project_screenshots (project_id, screenshot_url, caption, display_order)
        VALUES (?, ?, ?, ?)
      `);
      screenshotStmt.run([projectId, screenshot.url, screenshot.caption, screenshotIndex + 1]);
      screenshotStmt.free();
    });
    
    stmt.free();
  });

  console.log(`✅ ${projects.length} projects inserted with screenshots`);

  // Save database to file
  const data = db.export();
  const buffer = Buffer.from(data);
  fs.writeFileSync('portfolio.db', buffer);

  db.close();
  console.log('🎉 Database initialized successfully!');
}

initializeDatabase().catch(console.error);
