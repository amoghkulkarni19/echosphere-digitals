/* ==========================================================================
   ECHOSPHERE DIGITALS - MAIN INTERACTIVE LOGIC & EFFECTS (INDIAN AUDIENCE EDITION)
   Comprehensive 8-Pillar Services Suite + Full MarTech Stack + INR Pricing
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initCursorGlow();
  initServicesSuite();
  initRoiCalculator();
  initAuditWizard();
  initFaqAccordion();
  initNewsletterForm();
  initTiltEffects();
  initRateCardModal();
});

/* --------------------------------------------------------------------------
   1. NAVBAR & NAVIGATION
   -------------------------------------------------------------------------- */
function initNavbar() {
  const navbar = document.querySelector('.navbar');
  const mobileToggle = document.querySelector('.mobile-toggle');
  const navMenu = document.querySelector('.nav-menu');
  const navLinks = document.querySelectorAll('.nav-link');

  // Sticky blur on scroll
  window.addEventListener('scroll', () => {
    if (window.scrollY > 40) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  });

  // Mobile menu toggle
  if (mobileToggle && navMenu) {
    mobileToggle.addEventListener('click', () => {
      const isOpen = navMenu.classList.toggle('open');
      mobileToggle.setAttribute('aria-expanded', isOpen);
    });

    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        navMenu.classList.remove('open');
      });
    });
  }

  // Active section indicator
  const sections = document.querySelectorAll('section[id]');
  window.addEventListener('scroll', () => {
    const scrollY = window.pageYOffset;
    sections.forEach(current => {
      const sectionHeight = current.offsetHeight;
      const sectionTop = current.offsetTop - 120;
      const sectionId = current.getAttribute('id');
      const targetLink = document.querySelector(`.nav-link[href*="${sectionId}"]`);

      if (targetLink && scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
        navLinks.forEach(l => l.classList.remove('active'));
        targetLink.classList.add('active');
      }
    });
  });
}

/* --------------------------------------------------------------------------
   2. CURSOR AMBIENT GLOW (DESKTOP)
   -------------------------------------------------------------------------- */
function initCursorGlow() {
  const cursorGlow = document.querySelector('.cursor-glow');
  if (!cursorGlow) return;

  let mouseX = -100, mouseY = -100;
  let currentX = -100, currentY = -100;

  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  function updateCursor() {
    currentX += (mouseX - currentX) * 0.15;
    currentY += (mouseY - currentY) * 0.15;
    cursorGlow.style.transform = `translate(${currentX}px, ${currentY}px) translate(-50%, -50%)`;
    requestAnimationFrame(updateCursor);
  }
  updateCursor();
}

/* --------------------------------------------------------------------------
   3. COMPREHENSIVE 8-PILLAR SERVICES SUITE DATA & INTERACTIONS
   -------------------------------------------------------------------------- */
const servicesData = {
  'brand-strategy': {
    title: 'Brand Strategy & Consulting',
    badge: 'Pillar 01 • Market Positioning',
    overview: 'Define your unfair advantage and category dominance. We craft holistic go-to-market strategies, iconic visual identities, competitive intelligence, and public relations systems that command premium pricing.',
    metrics: [
      { label: 'Brand Recognition Lift', value: '92%' },
      { label: 'GTM Launch Velocity', value: '3.4x Faster' },
      { label: 'Sentiment Index', value: '4.9★ Positive' }
    ],
    subServices: [
      { name: 'Go-to-Market (GTM) Strategy', desc: 'Detailed product launch architectures, target persona mapping, and multi-phase market entry roadmaps.' },
      { name: 'Brand Identity & Guidelines', desc: 'Crafting logomarks, typography systems, colorways, tone of voice bibles, and brand assets.' },
      { name: 'Market & Competitor Research', desc: 'Deep-dive analytics into competitor ad spends, unit economics, market gaps, and audience intent.' },
      { name: 'Omnichannel Strategy', desc: 'Seamlessly aligning messaging across physical events, print materials, digital ad touchpoints, and packaging.' },
      { name: 'Public Relations (PR) & Reputation', desc: 'Press release distribution, crisis communication protocols, and review sentiment management (Google, Trustpilot).' }
    ],
    deliverables: [
      'Complete Brand Book & Identity Design System',
      '90-Day Go-to-Market Execution Roadmap',
      'Competitor Intelligence & Ad Spend Benchmark Dossier',
      'Press Release Distribution & Tier-1 Media Outreach',
      'Review Management & Crisis Resolution Handbook'
    ],
    techStack: 'Figma, Notion, Brand24, Semrush, Google Trends, Trustpilot Business'
  },

  'web-app-dev': {
    title: 'UI/UX Design, Web & App Development',
    badge: 'Pillar 02 • Digital Products',
    overview: 'Engineering frictionless, high-speed digital storefronts and bespoke software applications. From high-converting Shopify & Webflow stores to complex SaaS portals and native mobile apps.',
    metrics: [
      { label: 'Page Load Speed', value: '0.7s Avg' },
      { label: 'Core Web Vitals', value: '98/100' },
      { label: 'Checkout Conversion Lift', value: '+64%' }
    ],
    subServices: [
      { name: 'UX & UI Design', desc: 'High-fidelity wireframes, interactive prototypes, and behavioral user journey mapping in Figma.' },
      { name: 'Custom Website Development', desc: 'Complex sites built from scratch or via headless CMS (Shopify Plus, Webflow, WordPress, Next.js).' },
      { name: 'Mobile App Development', desc: 'High-performance native (iOS/Android) and cross-platform apps using Flutter & React Native.' },
      { name: 'E-commerce Solutions', desc: 'Payment gateways (Razorpay, Cashfree, Stripe), automated inventory sync, and multi-vendor marketplaces.' },
      { name: 'Web Application Development', desc: 'Custom client portals, SaaS dashboards, authentication workflows, and role-based access areas.' },
      { name: 'Website Maintenance & Security', desc: '24/7 SSL management, bug fixing, cloud hosting setup, database backups, and site speed optimization.' }
    ],
    deliverables: [
      'Full Responsive UI/UX Design System in Figma',
      'Lightning-Fast Production Code with Sub-Second Loading',
      'Secure Payment Gateway & Indian UPI Integration',
      'Native iOS & Android App Store Deployment',
      'Ongoing Security Audits, Hosting & 99.9% Uptime SLA'
    ],
    techStack: 'Figma, React, Next.js, Flutter, Shopify Plus, Webflow, Node.js, Razorpay, Vercel, AWS'
  },

  'seo-visibility': {
    title: 'Advanced SEO & Organic Visibility (Including GEO)',
    badge: 'Pillar 03 • Search Dominance',
    overview: 'Dominate traditional search engines and next-generation AI platforms. We build topical authority clusters, execute technical schema overhauls, and optimize content for AI search citation (Gemini & ChatGPT).',
    metrics: [
      { label: 'Organic Traffic Surge', value: '+310%' },
      { label: 'Google Maps Top 3 Rank', value: '91%' },
      { label: 'AI Citation Share', value: '#1 in Category' }
    ],
    subServices: [
      { name: 'Technical SEO', desc: 'Optimizing site architecture, deep schema markup, canonicalization, and crawl efficiency.' },
      { name: 'On-Page & Off-Page SEO', desc: 'High-intent revenue keyword mapping, metadata engineering, and high-authority editorial link building.' },
      { name: 'Generative Engine Optimization (GEO)', desc: 'Optimizing brand content specifically to be cited by AI search engines like Google Gemini, ChatGPT, and Perplexity.' },
      { name: 'Local SEO & Map Pack Optimization', desc: 'Managing Google Business Profiles (GBP), driving local reviews, and dominating local directory citations.' },
      { name: 'App Store Optimization (ASO)', desc: 'Ranking mobile apps higher on Apple App Store & Google Play Store for organic installs.' }
    ],
    deliverables: [
      'Full Technical SEO Architecture & Schema Implementation',
      'GEO AI-Citation Readiness & Semantic Fact Overhaul',
      'High-Intent Commercial Keyword & Pillar Content Engine',
      'Google Maps Pack Dominance in Pune, Mumbai & Target Cities',
      'Monthly Ranking, Organic Footfall & Call Tracking Reports'
    ],
    techStack: 'Ahrefs, Semrush, Screaming Frog, SurferSEO, Google Search Console, AppTweak, Schema.org'
  },

  'paid-media': {
    title: 'Paid Media & Performance Marketing',
    badge: 'Pillar 04 • High-ROAS Acquisition',
    overview: 'Turn advertising spend into a predictable, revenue-generating engine. We execute multi-channel paid acquisition across Google Search, Meta, LinkedIn, and programmatic networks with pinpoint geofencing.',
    metrics: [
      { label: 'Blended Client ROAS', value: '4.8x' },
      { label: 'Avg CPA Reduction', value: '-42%' },
      { label: 'Creative Variations / Mo', value: '45+' }
    ],
    subServices: [
      { name: 'Search Engine Marketing (SEM / PPC)', desc: 'High-intent Google Search, Shopping, and Bing Ads campaigns structured for maximum quality score and lower CPC.' },
      { name: 'Paid Social Media', desc: 'Laser-targeted paid campaigns on Meta (Facebook/Instagram), LinkedIn B2B, X (Twitter), and TikTok.' },
      { name: 'Programmatic Display & Video Ads', desc: 'Automated real-time bidding across global publisher networks, OTT, and connected TV.' },
      { name: 'Retargeting & Geofencing', desc: 'Serving dynamic ads to previous visitors or people who physically enter competitor retail locations or trade shows.' },
      { name: 'Affiliate & Partner Marketing', desc: 'Building, tracking, and scaling high-performing networks of commission-based promoters.' }
    ],
    deliverables: [
      'Omnichannel Paid Media Architecture & Budget Allocation',
      'Server-Side Conversions API (CAPI) & Advanced Offline Tracking',
      'Weekly Creative Refresh (Static, Carousel, Video & UGC Ads)',
      'Pin-code & Physical Geofence Ad Setups for Local Hyper-Targeting',
      'Real-Time Live Dashboard with Transparent Cost Per Acquisition'
    ],
    techStack: 'Google Ads Premier, Meta Ads Manager, LinkedIn Campaign Manager, StackAdapt, Triple Whale, GA4'
  },

  'creative-video': {
    title: 'Creative, Content & Video Production',
    badge: 'Pillar 05 • Cinematic Storytelling',
    overview: 'World-class visuals that command attention in saturated feeds. We deploy cinema-grade 4K equipment, professional drone pilots, kinetic motion graphics, and persuasive conversion copywriting.',
    metrics: [
      { label: 'Video Resolution', value: '4K Ultra HD' },
      { label: 'Avg Hook Retention', value: '84%' },
      { label: 'Monthly Asset Output', value: '45+ Assets' }
    ],
    subServices: [
      { name: 'High-End Video Production', desc: 'Commercial brand shoots, product launches, corporate documentaries, and event coverage.' },
      { name: 'Specialized Videography', desc: 'DGCA-licensed drone videography, kinetic typography, 3D motion graphics, and visual effects (VFX).' },
      { name: 'Graphic Design & 3D Renders', desc: 'Brochures, investor pitch decks, infographics, high-definition 3D product renders, and packaging design.' },
      { name: 'Conversion Copywriting', desc: 'Writing high-converting landing page copy, technical whitepapers, SEO blogs, and viral video scripts.' },
      { name: 'User-Generated Content (UGC)', desc: 'Sourcing, vetting, and editing authentic customer review videos and creator content.' }
    ],
    deliverables: [
      'On-Site 4K Video Production with Professional Crew & Lighting',
      'Licensed Drone Aerial Footage & Cinematic Overviews',
      'Social-First Vertical Video Bank (Reels, TikToks, Shorts)',
      'Sales Decks, Brochures, Product Catalogs & 3D Renderings',
      'Full Copyrights & High-Resolution Master Exports'
    ],
    techStack: 'Sony FX3 Cinema Cameras, DJI Mavic 3 Pro, DaVinci Resolve, Cinema 4D, Adobe Premiere, Blender'
  },

  'social-community': {
    title: 'Social Media & Community Management',
    badge: 'Pillar 06 • Attention & Community',
    overview: 'Transform casual followers into a passionate, loyal customer tribe. We handle daily multi-channel posting, active comment and DM moderation, viral trend hijacking, and verified influencer partnerships.',
    metrics: [
      { label: 'Monthly Reach', value: '15M+ Views' },
      { label: 'Avg Engagement Rate', value: '8.4%' },
      { label: 'Vetted Creator Network', value: '500+' }
    ],
    subServices: [
      { name: 'Organic Social Media Management', desc: 'End-to-end content calendar creation, strategic scheduling, and daily publishing across all major networks.' },
      { name: 'Active Community Engagement', desc: 'Real-time response to customer comments, direct messages, brand tags, and story replies to build trust.' },
      { name: 'Influencer Marketing', desc: 'Scouting, contract negotiation, gifting campaigns, and performance ROI tracking for influencer partnerships.' },
      { name: 'Social Listening & Intelligence', desc: 'Monitoring web and social channels 24/7 for brand mentions, competitor reviews, and industry discussions.' }
    ],
    deliverables: [
      'Monthly Thematic Content Calendar & Story Sequences',
      'Daily Post Publishing & Hashtag Optimization',
      'Dedicated Community Moderation & Lead Handoff to Sales',
      'Influencer Campaign Strategy & Barter/Paid Gifting Execution',
      'Monthly Sentiment & Social Growth Analytics Breakdown'
    ],
    techStack: 'Sprout Social, Later, Buffer, CreatorIQ, Mention, Brandwatch, Meta Business Suite'
  },

  'ai-martech': {
    title: 'AI, Automation & MarTech Integration',
    badge: 'Pillar 07 • 24/7 Automation',
    overview: 'Automate repetitive workflows and monetize leads around the clock. We implement enterprise CRMs, build intelligent WhatsApp & web AI chatbots, and design automated lifecycle email & SMS funnels.',
    metrics: [
      { label: 'Customer LTV Lift', value: '+38%' },
      { label: 'Cart Recovery Rate', value: '29.4%' },
      { label: 'AI Bot Response Time', value: '< 15 Seconds' }
    ],
    subServices: [
      { name: 'Email & SMS Marketing', desc: 'Automated predictive drip campaigns, weekly newsletters, browse abandonment, and win-back sequences.' },
      { name: 'CRM Implementation', desc: 'Deploying and optimizing platforms like HubSpot, Salesforce, and Zoho CRM with custom deal pipelines.' },
      { name: 'AI Chatbots & Voicebots', desc: 'Developing custom AI agents (like WhatsApp bots) for 24/7 instant customer service, catalog lookup, and lead qualification.' },
      { name: 'Marketing Automation Workflows', desc: 'Connecting web forms, ads, and internal apps via APIs (Zapier/Make) to eliminate repetitive manual work.' }
    ],
    deliverables: [
      'Turnkey CRM Setup with Lead Scoring & Auto-Assignment',
      'Click-to-WhatsApp 24/7 AI Lead Qualification Chatbot',
      'Klaviyo / Omnisend Lifecycle Email Architecture (10+ Flows)',
      'Automated SMS Order Updates & Promotional Broadcasts',
      'API Webhooks & Automated Google Sheets Sync'
    ],
    techStack: 'OpenAI API, Gemini API, WhatsApp Business API, HubSpot, Klaviyo, Wati, AiSensy, Zapier, Make'
  },

  'analytics-cro': {
    title: 'Analytics, Tracking & Conversion Rate Optimization',
    badge: 'Pillar 08 • Data Engineering',
    overview: 'Stop guessing what works. We install rigorous server-side tracking, build live executive dashboards, conduct deep heatmapping audits, and run multivariate A/B tests that multiply your conversion rate.',
    metrics: [
      { label: 'Average CRO Lift', value: '+54%' },
      { label: 'Tracking Accuracy', value: '99.8%' },
      { label: 'Attribution Blindspots', value: '0%' }
    ],
    subServices: [
      { name: 'Conversion Rate Optimization (CRO)', desc: 'Multivariate A/B split testing on landing page copy, value props, checkout buttons, and layout hierarchy.' },
      { name: 'Custom Data Dashboards', desc: 'Building live executive cloud reporting dashboards in Google Looker Studio or Power BI for 24/7 real-time ROI tracking.' },
      { name: 'Multi-Touch Attribution Modeling', desc: 'Tracking every customer touchpoint from initial ad click to final invoice to discover true revenue drivers.' },
      { name: 'Heatmapping & User Session Recordings', desc: 'Analyzing mouse movement, scroll depth, and rage clicks to diagnose UX friction points.' }
    ],
    deliverables: [
      'Server-Side Google Tag Manager (GTM) & GA4 Infrastructure',
      'Executive Google Looker Studio / Power BI Live Dashboard',
      'Quarterly CRO Sprint Roadmap with Statistical A/B Tests',
      'User Heatmapping & Checkout Drop-off Diagnostics',
      'Clear Return-on-Investment (ROI) Financial Reporting'
    ],
    techStack: 'Google Looker Studio, Power BI, Microsoft Clarity, Hotjar, GTM Server-Side, GA4, VWO'
  },

  'growth-whatsapp': {
    title: 'Growth Hacking & WhatsApp Commerce',
    badge: 'Pillar 09 • Next-Gen Indian Growth',
    overview: 'Innovative growth engineering tailored specifically for the Indian consumer landscape. In-chat WhatsApp catalogs with instant UPI checkout, multi-lingual vernacular marketing, and viral referral loops.',
    metrics: [
      { label: 'WhatsApp Open Rate', value: '98%' },
      { label: 'Viral K-Factor', value: '1.4x' },
      { label: 'Vernacular Engagement', value: '+340%' }
    ],
    subServices: [
      { name: 'WhatsApp Commerce & Catalogs', desc: 'Interactive in-chat product catalogs with direct UPI payment links and instant WhatsApp order confirmations.' },
      { name: 'Vernacular & Multi-Lingual Campaigns', desc: 'Culturally nuanced marketing localized in Marathi, Hindi, Tamil, Telugu, and Gujarati for deep regional resonance.' },
      { name: 'Viral Referral & Loyalty Loops', desc: 'Gamified customer invite systems, viral waitlists, and referral reward mechanisms that lower blended CAC.' },
      { name: 'Micro-Creator Seeding & Gifting', desc: 'Scaled seeding campaigns across 500+ nano and micro-influencers across tier-1, tier-2, and tier-3 Indian cities.' }
    ],
    deliverables: [
      'Full WhatsApp Commerce Setup with UPI Payment Integration',
      'Multi-Lingual Ad Copy & Video Scripting (Marathi, Hindi & English)',
      'Automated Customer Referral Engine & Viral Invite Funnels',
      'Scaled Micro-Influencer Seeding Playbook',
      'Monthly Customer Retention & Re-engagement Strategy'
    ],
    techStack: 'AiSensy, Interakt, Razorpay Magic Checkout, WhatsApp Cloud API, Viral Loops'
  }
};

function initServicesSuite() {
  const filterBtns = document.querySelectorAll('.service-filter-btn');
  const serviceCards = document.querySelectorAll('.service-card');
  const searchInput = document.getElementById('service-search-input');
  const searchClearBtn = document.getElementById('service-search-clear');

  // Filter Buttons
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filterValue = btn.getAttribute('data-filter');

      // Reset search bar on category click
      if (searchInput) {
        searchInput.value = '';
        if (searchClearBtn) searchClearBtn.style.display = 'none';
      }

      serviceCards.forEach(card => {
        const category = card.getAttribute('data-category');
        if (filterValue === 'all' || category === filterValue) {
          card.style.display = 'flex';
          card.style.animation = 'fadeIn 0.35s ease';
        } else {
          card.style.display = 'none';
        }
      });
    });
  });

  // Real-time live search filter
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      const query = e.target.value.toLowerCase().trim();
      if (searchClearBtn) {
        searchClearBtn.style.display = query.length > 0 ? 'flex' : 'none';
      }

      // Reset category filter to "All" during search
      filterBtns.forEach(b => b.classList.remove('active'));
      const allBtn = document.querySelector('.service-filter-btn[data-filter="all"]');
      if (allBtn) allBtn.classList.add('active');

      serviceCards.forEach(card => {
        const cardText = card.innerText.toLowerCase();
        const subPills = card.querySelectorAll('.sub-service-pill');

        if (!query) {
          card.style.display = 'flex';
          subPills.forEach(p => p.classList.remove('highlight'));
          return;
        }

        if (cardText.includes(query)) {
          card.style.display = 'flex';
          // Highlight matching pills
          subPills.forEach(p => {
            if (p.textContent.toLowerCase().includes(query)) {
              p.classList.add('highlight');
            } else {
              p.classList.remove('highlight');
            }
          });
        } else {
          card.style.display = 'none';
        }
      });
    });

    if (searchClearBtn) {
      searchClearBtn.addEventListener('click', () => {
        searchInput.value = '';
        searchInput.dispatchEvent(new Event('input'));
        searchInput.focus();
      });
    }
  }

  // Modal handlers
  const modalOverlay = document.getElementById('service-modal');
  const modalCloseBtn = document.getElementById('close-service-modal');
  const detailButtons = document.querySelectorAll('[data-service-detail]');

  if (modalOverlay) {
    detailButtons.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const serviceKey = btn.getAttribute('data-service-detail');
        const data = servicesData[serviceKey];
        if (!data) return;

        document.getElementById('modal-service-badge').textContent = data.badge;
        document.getElementById('modal-service-title').textContent = data.title;
        document.getElementById('modal-service-overview').textContent = data.overview;
        document.getElementById('modal-service-tech').textContent = data.techStack;

        // Metrics
        const metricsContainer = document.getElementById('modal-service-metrics');
        metricsContainer.innerHTML = data.metrics.map(m => `
          <div style="background: rgba(15,23,42,0.85); padding: 14px; border-radius: 10px; border: 1px solid rgba(56,189,248,0.2);">
            <div style="font-size: 1.45rem; font-weight: 800; color: #00f0ff; font-family: 'Space Grotesk', sans-serif;">${m.value}</div>
            <div style="font-size: 0.74rem; color: #94a3b8; text-transform: uppercase; margin-top: 2px;">${m.label}</div>
          </div>
        `).join('');

        // Sub-services deep list
        const subservicesContainer = document.getElementById('modal-service-sublist');
        if (subservicesContainer && data.subServices) {
          subservicesContainer.innerHTML = data.subServices.map(s => `
            <div class="service-modal-subitem">
              <strong>${s.name}</strong>
              <p>${s.desc}</p>
            </div>
          `).join('');
        }

        // Deliverables
        const deliverablesList = document.getElementById('modal-service-deliverables');
        deliverablesList.innerHTML = data.deliverables.map(d => `
          <li style="display:flex; align-items:flex-start; gap: 10px; margin-bottom: 9px; color: #e2e8f0; font-size: 0.9rem;">
            <span style="color: #00f0ff; font-weight: bold; flex-shrink: 0;">✦</span>
            <span>${d}</span>
          </li>
        `).join('');

        modalOverlay.classList.add('active');
      });
    });

    if (modalCloseBtn) {
      modalCloseBtn.addEventListener('click', () => {
        modalOverlay.classList.remove('active');
      });
    }

    modalOverlay.addEventListener('click', (e) => {
      if (e.target === modalOverlay) {
        modalOverlay.classList.remove('active');
      }
    });
  }
}

/* --------------------------------------------------------------------------
   4. INTERACTIVE GROWTH & ROI CALCULATOR (INR / INDIAN METRICS)
   -------------------------------------------------------------------------- */
function formatINR(number) {
  return new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 0
  }).format(number);
}

function initRoiCalculator() {
  const spendSlider = document.getElementById('calc-spend');
  const spendValue = document.getElementById('calc-spend-val');
  const industrySelect = document.getElementById('calc-industry');
  const speedSelect = document.getElementById('calc-speed');

  const projectedRevEl = document.getElementById('calc-proj-rev');
  const roasMultiplierEl = document.getElementById('calc-roas');
  const leadCountEl = document.getElementById('calc-leads');
  const applyBtn = document.getElementById('calc-apply-btn');

  if (!spendSlider || !spendValue || !projectedRevEl) return;

  const multipliers = {
    ecommerce: { baseRoas: 4.8, leadFactor: 0.09 },
    clinics: { baseRoas: 5.5, leadFactor: 0.06 },
    realestate: { baseRoas: 6.8, leadFactor: 0.03 },
    restaurants: { baseRoas: 4.2, leadFactor: 0.12 },
    services: { baseRoas: 5.0, leadFactor: 0.05 }
  };

  function updateCalculations() {
    const spend = parseInt(spendSlider.value, 10);
    spendValue.textContent = '₹' + formatINR(spend);

    const industry = industrySelect.value || 'ecommerce';
    const speed = speedSelect.value || 'aggressive';

    const base = multipliers[industry] || multipliers.ecommerce;
    const speedBoost = speed === 'aggressive' ? 1.2 : 1.0;

    const finalRoas = (base.baseRoas * speedBoost).toFixed(1);
    const projectedRevenue = Math.round(spend * finalRoas);
    const leadsGenerated = Math.max(15, Math.round(spend * base.leadFactor * speedBoost));

    projectedRevEl.textContent = '₹' + formatINR(projectedRevenue);
    roasMultiplierEl.textContent = finalRoas + 'x ROAS';
    leadCountEl.textContent = formatINR(leadsGenerated) + '+ Enquiries';
  }

  spendSlider.addEventListener('input', updateCalculations);
  industrySelect.addEventListener('change', updateCalculations);
  speedSelect.addEventListener('change', updateCalculations);

  updateCalculations();

  if (applyBtn) {
    applyBtn.addEventListener('click', () => {
      const bookingSection = document.getElementById('audit-form');
      if (bookingSection) {
        bookingSection.scrollIntoView({ behavior: 'smooth' });
        showToast('Growth projections loaded into your free strategy session!');
      }
    });
  }
}

/* --------------------------------------------------------------------------
   5. MULTI-STEP AUDIT & CONSULTATION WIZARD (INDIAN AUDIENCE)
   -------------------------------------------------------------------------- */
function initAuditWizard() {
  const wizard = document.getElementById('audit-wizard');
  if (!wizard) return;

  let currentStep = 1;
  const totalSteps = 3;

  const stepPanes = wizard.querySelectorAll('.wizard-step-pane');
  const stepCircles = wizard.querySelectorAll('.step-circle');
  const btnNext = wizard.querySelector('#wizard-next');
  const btnPrev = wizard.querySelector('#wizard-prev');
  const btnSubmit = wizard.querySelector('#wizard-submit');
  const successModal = document.getElementById('booking-success-modal');
  const closeSuccessBtn = document.getElementById('close-success-modal');

  const radioTiles = wizard.querySelectorAll('.radio-tile');
  radioTiles.forEach(tile => {
    tile.addEventListener('click', () => {
      const radio = tile.querySelector('input[type="radio"]');
      if (radio) {
        radio.checked = true;
        radioTiles.forEach(t => t.classList.remove('selected'));
        tile.classList.add('selected');
      }
    });
  });

  // Step Indicators Clickable
  stepCircles.forEach((circle, index) => {
    circle.style.cursor = 'pointer';
    circle.addEventListener('click', () => {
      const targetStep = index + 1;
      if (targetStep < currentStep) {
        currentStep = targetStep;
        showStep(currentStep);
      } else if (targetStep === currentStep + 1 && validateStep(currentStep)) {
        currentStep = targetStep;
        showStep(currentStep);
      }
    });
  });

  // Clear validation styling on typing
  ['audit-website', 'audit-name', 'audit-phone'].forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener('input', () => { el.style.borderColor = ''; });
    }
  });

  function showStep(step) {
    stepPanes.forEach(pane => {
      pane.classList.remove('active');
      if (parseInt(pane.getAttribute('data-step'), 10) === step) {
        pane.classList.add('active');
      }
    });

    stepCircles.forEach((circle, index) => {
      const circleStep = index + 1;
      circle.classList.remove('active', 'completed');
      if (circleStep === step) {
        circle.classList.add('active');
      } else if (circleStep < step) {
        circle.classList.add('completed');
        circle.innerHTML = '✓';
      } else {
        circle.textContent = circleStep;
      }
    });

    if (step === 1) {
      btnPrev.style.display = 'none';
      btnNext.style.display = 'inline-flex';
      btnSubmit.style.display = 'none';
    } else if (step === totalSteps) {
      btnPrev.style.display = 'inline-flex';
      btnNext.style.display = 'none';
      btnSubmit.style.display = 'inline-flex';
    } else {
      btnPrev.style.display = 'inline-flex';
      btnNext.style.display = 'inline-flex';
      btnSubmit.style.display = 'none';
    }
  }

  btnNext.addEventListener('click', () => {
    if (validateStep(currentStep)) {
      currentStep++;
      showStep(currentStep);
    }
  });

  btnPrev.addEventListener('click', () => {
    if (currentStep > 1) {
      currentStep--;
      showStep(currentStep);
    }
  });

  // Handle Form Submission
  async function handleFormSubmit(e) {
    if (e && e.preventDefault) e.preventDefault();
    if (!validateStep(3)) return;

    btnSubmit.disabled = true;
    btnSubmit.innerHTML = '<span>Saving &amp; Generating Roadmap...</span>';

    const userName = (document.getElementById('audit-name')?.value || '').trim() || 'Business Leader';
    const userPhone = (document.getElementById('audit-phone')?.value || '').trim();
    const userEmail = (document.getElementById('audit-email')?.value || '').trim();
    const userSite = (document.getElementById('audit-website')?.value || '').trim() || 'Direct Inquiry';
    const userCity = document.getElementById('audit-city') ? document.getElementById('audit-city').value : 'Pune & PCMC';
    const checkedGoal = wizard.querySelector('input[name="growth_goal"]:checked');
    const goalVal = checkedGoal ? checkedGoal.value : 'monthly_turnkey';

    // Map goal to package label & estimated value
    const packageMap = {
      'monthly_turnkey': { name: 'Standard Turnkey Plan (₹8,499/mo)', val: 8499 },
      'standard_plan': { name: 'Standard Plan (₹8,499/mo)', val: 8499 },
      'starter_basic': { name: 'Starter / Basic Plan (₹2,000–₹4,499)', val: 4499 },
      'pro_video_shoot': { name: 'Pro Plan (₹22,999/mo + Video Shoot)', val: 22999 },
      'elite_ads': { name: 'Elite Plan (₹29,999+/mo)', val: 29999 },
      'web_app_dev': { name: 'Custom UI/UX, Web & App Development', val: 35000 },
      'geo_seo': { name: 'Advanced SEO & GEO (AI Search Citation)', val: 18000 },
      'paid_performance': { name: 'Performance Paid Ads (Meta, Google, LinkedIn)', val: 25000 },
      'video_shoots': { name: '4K Commercial Shoots & Drone Production', val: 28000 },
      'ai_martech': { name: 'WhatsApp AI Chatbots & CRM Automation', val: 20000 }
    };

    const pkgInfo = packageMap[goalVal] || { name: 'Custom Agency Growth Retainer', val: 15000 };
    const leadId = `ECHO-${Date.now().toString().slice(-4)}`;

    const newQuery = {
      id: leadId,
      name: userName,
      phone: userPhone,
      email: userEmail,
      website: userSite,
      city: userCity,
      package: pkgInfo.name,
      goal: goalVal,
      status: "New",
      priority: "High",
      estValue: pkgInfo.val,
      createdAt: new Date().toISOString(),
      notes: `Inquiry submitted via Free Consultation Wizard on Echosphere Digitals website for ${pkgInfo.name}. Operating in: ${userCity}.`
    };

    // 1. Immediately save to localStorage
    try {
      const existing = JSON.parse(localStorage.getItem('echosphere_queries') || '[]');
      const filtered = existing.filter(q => q.id !== newQuery.id);
      filtered.unshift(newQuery);
      localStorage.setItem('echosphere_queries', JSON.stringify(filtered));
      window.dispatchEvent(new Event('storage'));
    } catch (err) {
      console.warn('LocalStorage save error:', err);
    }

    // 2. Transmit to server API (supports relative or absolute base)
    const apiBase = (window.location.origin && window.location.origin !== 'null' && window.location.protocol.startsWith('http')) ? '' : 'http://localhost:3000';
    try {
      const res = await fetch(`${apiBase}/api/queries`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newQuery)
      });
      if (res.ok) {
        console.log('✅ Lead saved to Echosphere Digitals server successfully:', newQuery);
      }
    } catch (apiErr) {
      console.warn('API server sync note:', apiErr);
    }

    showToast(`✅ Consultation booked! Welcome, ${userName}.`);

    setTimeout(() => {
      btnSubmit.disabled = false;
      btnSubmit.innerHTML = '<span>Claim Free First Consultation</span><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>';

      const recNameEl = document.getElementById('success-recipient-name');
      const brandNameEl = document.getElementById('success-brand-name');
      if (recNameEl) recNameEl.textContent = userName;
      if (brandNameEl) brandNameEl.textContent = userSite;

      if (successModal) {
        successModal.classList.add('active');
      }
      wizard.reset();
      currentStep = 1;
      showStep(1);
    }, 600);
  }

  // Attach submit listeners to both the button and form
  btnSubmit.addEventListener('click', handleFormSubmit);

  wizard.addEventListener('submit', (e) => {
    e.preventDefault();
    if (currentStep < totalSteps) {
      if (validateStep(currentStep)) {
        currentStep++;
        showStep(currentStep);
      }
    } else {
      handleFormSubmit(e);
    }
  });

  if (closeSuccessBtn && successModal) {
    closeSuccessBtn.addEventListener('click', () => {
      successModal.classList.remove('active');
    });
  }

  function validateStep(step) {
    if (step === 1) {
      const checkedGoal = wizard.querySelector('input[name="growth_goal"]:checked');
      if (!checkedGoal) {
        showToast('Please select your preferred service pillar or package.');
        return false;
      }
      return true;
    }
    if (step === 2) {
      const siteInput = document.getElementById('audit-website');
      const val = siteInput ? siteInput.value.trim() : '';
      if (!val) {
        showToast('Please enter your Business Instagram handle or Website.');
        if (siteInput) {
          siteInput.style.borderColor = '#ef4444';
          siteInput.focus();
        }
        return false;
      }
      if (siteInput) siteInput.style.borderColor = '';
      return true;
    }
    if (step === 3) {
      const nameInput = document.getElementById('audit-name');
      const phoneInput = document.getElementById('audit-phone');
      const nameVal = nameInput ? nameInput.value.trim() : '';
      const phoneVal = phoneInput ? phoneInput.value.trim() : '';
      const cleanDigits = phoneVal.replace(/\D/g, '');

      if (!nameVal) {
        showToast('Please enter your full name.');
        if (nameInput) {
          nameInput.style.borderColor = '#ef4444';
          nameInput.focus();
        }
        return false;
      }
      if (nameInput) nameInput.style.borderColor = '';

      if (!phoneVal || cleanDigits.length < 10) {
        showToast('Please enter a valid 10-digit WhatsApp phone number.');
        if (phoneInput) {
          phoneInput.style.borderColor = '#ef4444';
          phoneInput.focus();
        }
        return false;
      }
      if (phoneInput) phoneInput.style.borderColor = '';
      return true;
    }
    return true;
  }

  // Pre-select plan in wizard when clicking pricing cards
  document.querySelectorAll('a[href="#audit-form"]').forEach(btn => {
    btn.addEventListener('click', () => {
      const text = (btn.textContent || '').toLowerCase();
      let targetGoal = null;
      if (text.includes('starter') || text.includes('basic')) targetGoal = 'starter_basic';
      else if (text.includes('standard')) targetGoal = 'standard_plan';
      else if (text.includes('growth')) targetGoal = 'monthly_turnkey';
      else if (text.includes('pro')) targetGoal = 'pro_video_shoot';
      else if (text.includes('elite')) targetGoal = 'elite_ads';

      if (targetGoal) {
        const radio = wizard.querySelector(`input[name="growth_goal"][value="${targetGoal}"]`);
        if (radio) {
          radio.checked = true;
          radioTiles.forEach(t => t.classList.remove('selected'));
          radio.closest('.radio-tile')?.classList.add('selected');
        }
      }
    });
  });
}

/* --------------------------------------------------------------------------
   6. RATE CARD MODAL
   -------------------------------------------------------------------------- */
function initRateCardModal() {
  const openRateCardBtns = document.querySelectorAll('.open-ratecard-modal');
  const rateCardModal = document.getElementById('ratecard-modal');
  const closeRateCardBtn = document.getElementById('close-ratecard-modal');

  if (rateCardModal) {
    openRateCardBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        rateCardModal.classList.add('active');
      });
    });

    if (closeRateCardBtn) {
      closeRateCardBtn.addEventListener('click', () => {
        rateCardModal.classList.remove('active');
      });
    }

    rateCardModal.addEventListener('click', (e) => {
      if (e.target === rateCardModal) {
        rateCardModal.classList.remove('active');
      }
    });
  }
}

/* --------------------------------------------------------------------------
   7. FAQ ACCORDION
   -------------------------------------------------------------------------- */
function initFaqAccordion() {
  const faqItems = document.querySelectorAll('.faq-item');

  faqItems.forEach(item => {
    const header = item.querySelector('.faq-header');
    const content = item.querySelector('.faq-content');

    header.addEventListener('click', () => {
      const isOpen = item.classList.contains('active');

      faqItems.forEach(other => {
        other.classList.remove('active');
        const otherContent = other.querySelector('.faq-content');
        if (otherContent) otherContent.style.maxHeight = null;
      });

      if (!isOpen) {
        item.classList.add('active');
        content.style.maxHeight = content.scrollHeight + 'px';
      }
    });
  });
}

/* --------------------------------------------------------------------------
   8. NEWSLETTER FORM
   -------------------------------------------------------------------------- */
function initNewsletterForm() {
  const forms = document.querySelectorAll('.newsletter-form');
  forms.forEach(form => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = form.querySelector('input[type="email"]');
      if (input && input.value) {
        showToast('Subscribed! You will receive weekly Indian marketing case studies & tips.');
        input.value = '';
      }
    });
  });
}

/* --------------------------------------------------------------------------
   9. CARD 3D TILT EFFECT
   -------------------------------------------------------------------------- */
function initTiltEffects() {
  if (window.matchMedia('(hover: none)').matches) return;

  const tiltCards = document.querySelectorAll('.service-card, .case-card, .pricing-card-tier');

  tiltCards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      const centerX = rect.width / 2;
      const centerY = rect.height / 2;

      const rotateX = ((y - centerY) / centerY) * -4;
      const rotateY = ((x - centerX) / centerX) * 4;

      card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-5px)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
}

/* --------------------------------------------------------------------------
   TOAST HELPER
   -------------------------------------------------------------------------- */
function showToast(message) {
  let toast = document.querySelector('.toast-notice');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'toast-notice';
    document.body.appendChild(toast);
  }

  toast.innerHTML = `
    <span style="color: #00f0ff; font-size: 1.2rem;">✦</span>
    <span>${message}</span>
  `;

  toast.classList.add('show');
  setTimeout(() => {
    toast.classList.remove('show');
  }, 4000);
}
