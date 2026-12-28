/**
 * Main Application Controller for Drug Design & Synthesis Lab Website
 * Department of Pharmaceutical Sciences and Drug Research, Punjabi University Patiala
 */

document.addEventListener('DOMContentLoaded', function () {
  // Initialize Lucide icons
  if (window.lucide) {
    window.lucide.createIcons();
  }

  // Mobile navigation drawer toggle
  const mobileBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');
  if (mobileBtn && mobileMenu) {
    mobileBtn.addEventListener('click', () => {
      mobileMenu.classList.toggle('hidden');
    });
  }

  // Desktop QSAR Tools Dropdown Toggle on Click
  const qsarDropdownBtn = document.getElementById('qsar-dropdown-btn');
  const qsarDropdownMenu = document.getElementById('qsar-dropdown-menu');
  const qsarChevron = document.getElementById('qsar-dropdown-chevron');

  if (qsarDropdownBtn && qsarDropdownMenu) {
    qsarDropdownBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const isHidden = qsarDropdownMenu.classList.contains('hidden');
      if (isHidden) {
        qsarDropdownMenu.classList.remove('hidden');
        if (qsarChevron) qsarChevron.classList.add('rotate-180');
      } else {
        qsarDropdownMenu.classList.add('hidden');
        if (qsarChevron) qsarChevron.classList.remove('rotate-180');
      }
    });

    // Close dropdown when clicking outside
    document.addEventListener('click', (e) => {
      const container = document.getElementById('qsar-dropdown-container');
      if (container && !container.contains(e.target)) {
        qsarDropdownMenu.classList.add('hidden');
        if (qsarChevron) qsarChevron.classList.remove('rotate-180');
      }
    });
  }

  // Mobile QSAR Tools Accordion Toggle
  const mobileQsarToggle = document.getElementById('mobile-qsar-toggle');
  const mobileQsarSubmenu = document.getElementById('mobile-qsar-submenu');
  const mobileQsarChevron = document.getElementById('mobile-qsar-chevron');

  if (mobileQsarToggle && mobileQsarSubmenu) {
    mobileQsarToggle.addEventListener('click', () => {
      mobileQsarSubmenu.classList.toggle('hidden');
      if (mobileQsarChevron) {
        mobileQsarChevron.classList.toggle('rotate-180');
      }
    });
  }

  // Smooth navigation scrolling for in-page anchors
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;
      
      const targetElem = document.querySelector(targetId);
      if (targetElem) {
        e.preventDefault();
        targetElem.scrollIntoView({ behavior: 'smooth', block: 'start' });

        // Close desktop dropdown if open
        if (qsarDropdownMenu) {
          qsarDropdownMenu.classList.add('hidden');
          if (qsarChevron) qsarChevron.classList.remove('rotate-180');
        }

        // Close mobile drawer if open
        if (mobileMenu && !mobileMenu.classList.contains('hidden')) {
          mobileMenu.classList.add('hidden');
        }
      }
    });
  });

  // Dynamic Anti-Scraper Email Decoding
  document.querySelectorAll('.email-protect').forEach(el => {
    const user = el.getAttribute('data-user');
    const domain = el.getAttribute('data-domain');
    if (user && domain) {
      const address = `${user}@${domain}`;
      el.href = `mailto:${address}`;
      el.textContent = address;
    }
  });

  // Client-side Contact Form handling with Anti-Bot Security Protections
  const pageLoadedAt = Date.now();
  const contactForm = document.getElementById('lab-contact-form');
  const contactSuccess = document.getElementById('contact-success-msg');
  if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();

      // 1. Anti-Bot Honeypot Trap Check (bots auto-fill all form fields)
      const honeypot = document.getElementById('contact-hp-check')?.value;
      if (honeypot && honeypot.trim() !== '') {
        console.warn('Automated bot submission trapped via honeypot.');
        if (contactSuccess) {
          contactSuccess.textContent = 'Inquiry received.';
          contactSuccess.classList.remove('hidden');
        }
        return;
      }

      // 2. Anti-Bot Rapid Automated Submission Check (bots submit under 1.5 seconds)
      const elapsedMs = Date.now() - pageLoadedAt;
      if (elapsedMs < 1500) {
        console.warn('Rapid automated submission intercepted.');
        alert('Please take a moment to review your message details before submitting.');
        return;
      }

      const name = document.getElementById('contact-name')?.value || '';
      const email = document.getElementById('contact-email')?.value || '';
      const subject = document.getElementById('contact-subject')?.value || 'Academic Inquiry - DDSL';
      const message = document.getElementById('contact-message')?.value || '';

      // Construct mailto link as fallback/default secure client submission
      const mailtoUrl = `mailto:yogita_pharma@pbi.ac.in?cc=drugdesignsynthesislab@gmail.com&subject=${encodeURIComponent(subject + ' - ' + name)}&body=${encodeURIComponent("Sender: " + name + " (" + email + ")\n\nMessage:\n" + message)}`;
      
      if (contactSuccess) {
        contactSuccess.textContent = 'Preparing message for dispatch via your email client...';
        contactSuccess.classList.remove('hidden');
      }
      
      setTimeout(() => {
        window.location.href = mailtoUrl;
      }, 600);
    });
  }

  // Initialize Publications Academic List
  initPublicationsSection();

  // Initialize Google Scholar live bibliometrics
  initScholarMetrics();
});

/**
 * Render Publications Academic Table with Multi-Filter (Search, Year, Scaffold, Type)
 */
function initPublicationsSection() {
  const container = document.getElementById('publications-list');
  const searchInput = document.getElementById('pub-search-input');
  const yearFilter = document.getElementById('pub-year-filter');
  const countBadge = document.getElementById('pub-count-badge');

  if (!container || !window.LAB_PUBLICATIONS) return;

  function renderPubs(pubs) {
    if (countBadge) {
      countBadge.textContent = `${pubs.length} papers`;
    }

    if (pubs.length === 0) {
      container.innerHTML = `
        <tr>
          <td colspan="5" class="text-center py-12 text-slate-500 font-mono text-xs">
            <div class="space-y-1">
              <i data-lucide="search-x" class="w-8 h-8 mx-auto text-slate-400"></i>
              <div class="font-bold text-slate-700">No matching publications found</div>
              <div class="text-[11px] text-slate-500">Try adjusting your search terms or filter criteria.</div>
            </div>
          </td>
        </tr>
      `;
      if (window.lucide) window.lucide.createIcons();
      return;
    }

    container.innerHTML = pubs.map((pub, idx) => `
      <tr class="hover:bg-teal-50/40 transition-colors">
        <td class="font-mono text-xs text-slate-400 font-bold py-4">${idx + 1}</td>
        <td class="py-4">
          <div class="font-bold text-slate-900 text-sm font-serif mb-1 leading-snug">
            <a href="${pub.link}" target="_blank" rel="noopener noreferrer" class="hover:text-teal-700 transition-colors">${pub.title}</a>
          </div>
          <div class="text-xs text-slate-600">${pub.authors}</div>
        </td>
        <td class="text-xs text-slate-700 font-medium py-4">
          <div class="font-semibold text-slate-800">${pub.journal || 'Journal Publication'}</div>
        </td>
        <td class="font-mono text-xs font-bold text-slate-900 py-4">${pub.year || 'N/A'}</td>
        <td class="text-right py-4">
          <a href="${pub.link}" target="_blank" rel="noopener noreferrer" 
             class="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-teal-100 hover:text-teal-900 text-xs font-semibold text-slate-700 transition-colors">
            <span>Official Link</span>
            <i data-lucide="external-link" class="w-3.5 h-3.5"></i>
          </a>
        </td>
      </tr>
    `).join('');

    if (window.lucide) window.lucide.createIcons();
  }

  // Dynamically populate Year Filter options from data
  if (yearFilter && Array.isArray(window.LAB_PUBLICATIONS)) {
    const years = Array.from(new Set(window.LAB_PUBLICATIONS.map(p => p.year).filter(y => y > 0))).sort((a, b) => b - a);
    const prevVal = yearFilter.value;
    yearFilter.innerHTML = '<option value="all">All Years</option>' + years.map(y => `<option value="${y}">${y}</option>`).join('');
    if (prevVal && years.includes(parseInt(prevVal))) {
      yearFilter.value = prevVal;
    }
  }

  renderPubs(window.LAB_PUBLICATIONS);

  function filterPubs() {
    const query = (searchInput ? searchInput.value : '').toLowerCase().trim();
    const year = (yearFilter ? yearFilter.value : 'all');

    const filtered = window.LAB_PUBLICATIONS.filter(p => {
      const matchQuery = !query || 
        p.title.toLowerCase().includes(query) || 
        (p.journal && p.journal.toLowerCase().includes(query)) || 
        (p.authors && p.authors.toLowerCase().includes(query)) ||
        (p.doi && p.doi.toLowerCase().includes(query));

      const matchYear = year === 'all' || p.year.toString() === year;

      return matchQuery && matchYear;
    });

    renderPubs(filtered);
  }

  if (searchInput) searchInput.addEventListener('input', filterPubs);
  if (yearFilter) yearFilter.addEventListener('change', filterPubs);
}

/**
 * Dynamic Google Scholar Bibliometric Metrics & Yearly Citation Chart Loader
 */
function initScholarMetrics() {
  const statCites = document.getElementById('stat-cites-all');
  if (!statCites) return;

  fetch(`data/scholar-metrics.json?t=${Date.now()}`, { cache: 'no-store' })
    .then(res => {
      if (!res.ok) throw new Error('Data file unavailable');
      return res.json();
    })
    .then(data => {
      if (!data) return;

      // Update stat highlight cards
      if (data.table) {
        const cAll = document.getElementById('stat-cites-all');
        const cRec = document.getElementById('stat-cites-recent');
        const hAll = document.getElementById('stat-h-all');
        const hRec = document.getElementById('stat-h-recent');
        const hDesc = document.getElementById('stat-h-desc');
        const iAll = document.getElementById('stat-i10-all');
        const iRec = document.getElementById('stat-i10-recent');
        const iDesc = document.getElementById('stat-i10-desc');

        if (cAll && data.table.citations?.all) cAll.textContent = data.table.citations.all.toLocaleString();
        if (cRec && data.table.citations?.since_recent) cRec.textContent = data.table.citations.since_recent.toLocaleString();
        if (hAll && data.table.h_index?.all) {
          hAll.textContent = data.table.h_index.all;
          if (hDesc) hDesc.textContent = `${data.table.h_index.all} papers with ≥${data.table.h_index.all} cites`;
        }
        if (hRec && data.table.h_index?.since_recent) hRec.textContent = data.table.h_index.since_recent;
        if (iAll && data.table.i10_index?.all) {
          iAll.textContent = data.table.i10_index.all;
          if (iDesc) iDesc.textContent = `${data.table.i10_index.all} papers with ≥10 cites`;
        }
        if (iRec && data.table.i10_index?.since_recent) iRec.textContent = data.table.i10_index.since_recent;
      }

      // Dynamically update Citation Velocity & Trajectory SVG Chart
      if (Array.isArray(data.history) && data.history.length >= 5) {
        const pts = data.history.slice(-5);
        const xs = [55, 165, 275, 385, 485];
        const maxVal = Math.max(...pts.map(p => Number(p.citations) || 0));
        const maxScale = Math.max(450, Math.ceil(maxVal / 50) * 50);

        const gTop = document.getElementById('scholar-grid-top');
        const gMid1 = document.getElementById('scholar-grid-mid1');
        const gMid2 = document.getElementById('scholar-grid-mid2');
        if (gTop) gTop.textContent = maxScale;
        if (gMid1) gMid1.textContent = Math.round((maxScale * 2) / 3);
        if (gMid2) gMid2.textContent = Math.round(maxScale / 3);

        const chartTitle = document.getElementById('scholar-chart-title');
        if (chartTitle) {
          chartTitle.textContent = `Citation Velocity & Trajectory (${pts[0].year} – ${pts[pts.length - 1].year})`;
        }

        const coords = pts.map((p, idx) => {
          const val = Number(p.citations) || 0;
          const y = 168 - (val / maxScale) * 128;
          return { x: xs[idx], y: Number(y.toFixed(1)), val, year: p.year };
        });

        let lineD = `M ${coords[0].x} ${coords[0].y}`;
        for (let i = 0; i < coords.length - 1; i++) {
          const p0 = coords[i];
          const p1 = coords[i + 1];
          const mx = ((p0.x + p1.x) / 2).toFixed(1);
          lineD += ` C ${mx} ${p0.y}, ${mx} ${p1.y}, ${p1.x} ${p1.y}`;
        }
        const areaD = `${lineD} L ${coords[coords.length - 1].x} 168 L ${coords[0].x} 168 Z`;

        const areaPath = document.getElementById('scholar-area-path');
        const linePath = document.getElementById('scholar-line-path');
        if (areaPath) areaPath.setAttribute('d', areaD);
        if (linePath) linePath.setAttribute('d', lineD);

        coords.forEach((c, idx) => {
          const node = document.getElementById(`scholar-node-${idx}`);
          if (node) {
            const rect = node.querySelector('rect');
            const text = node.querySelector('text');
            const circle = node.querySelector('circle');
            const pillY = (c.y - 32).toFixed(1);
            if (rect) rect.setAttribute('y', pillY);
            if (text) {
              text.setAttribute('y', (c.y - 18).toFixed(1));
              text.textContent = c.val;
            }
            if (circle) circle.setAttribute('cy', c.y);
          }
          const yrLabel = document.getElementById(`scholar-year-${idx}`);
          if (yrLabel) yrLabel.textContent = c.year;
        });
      }

      const syncNote = document.getElementById('scholar-sync-note');
      if (syncNote && data.last_updated) {
        syncNote.textContent = `Live synced: ${data.last_updated.split(' ')[0]}`;
      }
    })
    .catch(() => {
      // Quiet fallback: pre-rendered static content remains intact
    });
}

/**
 * ==============================================================================
 * p38α/β-Predict Pre-Publication Academic Access Verification Logic
 * ==============================================================================
 */
function ensureP38ModalExists() {
  if (document.getElementById('p38-access-modal')) return;
  const modalHtml = `
  <div id="p38-access-modal" class="fixed inset-0 z-50 hidden bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
    <div class="academic-card bg-white max-w-lg w-full p-6 sm:p-7 shadow-2xl space-y-5 border-amber-300 animate-in fade-in duration-200">
      <div class="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
            <i data-lucide="lock" class="w-5 h-5"></i>
          </div>
          <div>
            <span class="inline-block text-[10px] font-bold font-mono tracking-wider uppercase px-2 py-0.5 rounded bg-amber-100 text-amber-900 mb-1">
              Pre-Publication Restricted Access
            </span>
            <h3 class="text-lg font-bold text-slate-900 font-serif leading-tight">p38α/β-Predict Standalone (.exe)</h3>
          </div>
        </div>
        <button type="button" onclick="closeP38AccessModal()" class="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100">
          <i data-lucide="x" class="w-5 h-5"></i>
        </button>
      </div>
      <div class="text-xs text-slate-600 space-y-2 leading-relaxed">
        <p>
          This computational model and software (p38-Predict) is currently under peer review and pre-publication embargo. In accordance with university research governance, open public downloads are not available until publication.
        </p>
        <div class="p-3 bg-amber-50 border border-amber-200 rounded-lg text-amber-900 text-[11px] font-medium">
          <strong class="block mb-0.5">Academic Evaluation PIN:</strong>
          Scholars and researchers can obtain an authorized Access PIN by emailing <span class="font-mono font-bold text-amber-950">drugdesignsynthesislab@gmail.com</span> to evaluate this standalone Windows application.
        </div>
      </div>
      <div class="pt-1">
        <a href="mailto:drugdesignsynthesislab@gmail.com?cc=yogita_pharma@pbi.ac.in&subject=Request%20for%20p38-Predict%20Academic%20Access%20PIN&body=Respected%20Prof.%20Yogita%20Bansal%20%2F%20Research%20Group%2C%0A%0AI%20would%20like%20to%20request%20an%20authorized%20Access%20PIN%20to%20download%20and%20evaluate%20the%20p38-Predict%20standalone%20desktop%20executable%20for%20academic%20research%20purposes.%0A%0AName%3A%20%0ADesignation%2FInstitution%3A%20%0AResearch%20Objective%3A%20%0A%0AThank%20you." 
           class="w-full py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs flex items-center justify-center gap-2 transition-colors border border-slate-200">
          <i data-lucide="mail" class="w-4 h-4 text-teal-700"></i>
          <span>Request Access PIN via Email (drugdesignsynthesislab@gmail.com) &rarr;</span>
        </a>
      </div>
      <form id="p38-pin-form" onsubmit="handleP38PinSubmit(event)" class="space-y-3 pt-2 border-t border-slate-100">
        <label for="p38-pin-input" class="block text-xs font-bold text-slate-800">
          Already have an authorized Access PIN?
        </label>
        <div class="flex gap-2">
          <input type="password" id="p38-pin-input" required placeholder="Enter Access PIN" 
                 class="flex-1 bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-xs text-slate-900 font-mono focus:outline-none focus:border-amber-600 focus:bg-white" />
          <button type="submit" id="p38-pin-submit-btn" 
                  class="px-5 py-2 bg-amber-800 hover:bg-amber-900 text-white font-bold text-xs rounded-xl shadow-xs flex items-center gap-1.5 transition-colors shrink-0">
            <i data-lucide="key" class="w-3.5 h-3.5"></i>
            <span>Unlock &amp; Download</span>
          </button>
        </div>
        <div id="p38-pin-status" class="hidden text-xs font-medium py-2 px-3 rounded-lg"></div>
      </form>
    </div>
  </div>`;
  document.body.insertAdjacentHTML('beforeend', modalHtml);
}

window.openP38AccessModal = function () {
  ensureP38ModalExists();
  const modal = document.getElementById('p38-access-modal');
  if (modal) {
    modal.classList.remove('hidden');
    const input = document.getElementById('p38-pin-input');
    if (input) {
      input.value = '';
      input.focus();
    }
    const status = document.getElementById('p38-pin-status');
    if (status) {
      status.classList.add('hidden');
      status.textContent = '';
    }
    if (window.lucide) lucide.createIcons();
  }
};

window.closeP38AccessModal = function () {
  const modal = document.getElementById('p38-access-modal');
  if (modal) modal.classList.add('hidden');
};

// Global escape key and backdrop click listener
document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape') {
    closeP38AccessModal();
    if (window.closeNikAccessModal) closeNikAccessModal();
    if (window.closeIl6AccessModal) closeIl6AccessModal();
    if (window.closePaperStatusModal) closePaperStatusModal();
  }
});

document.addEventListener('click', function (e) {
  const p38Modal = document.getElementById('p38-access-modal');
  if (p38Modal && e.target === p38Modal) {
    closeP38AccessModal();
  }
  const nikModal = document.getElementById('nik-access-modal');
  if (nikModal && e.target === nikModal) {
    if (window.closeNikAccessModal) closeNikAccessModal();
  }
  const il6Modal = document.getElementById('il6-access-modal');
  if (il6Modal && e.target === il6Modal) {
    if (window.closeIl6AccessModal) closeIl6AccessModal();
  }
  const paperModal = document.getElementById('paper-status-modal');
  if (paperModal && e.target === paperModal) {
    if (window.closePaperStatusModal) closePaperStatusModal();
  }
});

/**
 * ==============================================================================
 * NIK-Predict Pre-Publication Academic Access Verification Logic
 * ==============================================================================
 */
function ensureNikModalExists() {
  if (document.getElementById('nik-access-modal')) return;
  const modalHtml = `
  <div id="nik-access-modal" class="fixed inset-0 z-50 hidden bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
    <div class="academic-card bg-white max-w-lg w-full p-6 sm:p-7 shadow-2xl space-y-5 border-teal-300 animate-in fade-in duration-200">
      <div class="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-teal-100 text-teal-800 flex items-center justify-center shrink-0">
            <i data-lucide="lock" class="w-5 h-5"></i>
          </div>
          <div>
            <span class="inline-block text-[10px] font-bold font-mono tracking-wider uppercase px-2 py-0.5 rounded bg-teal-100 text-teal-900 mb-1">
              Pre-Publication Restricted Access
            </span>
            <h3 class="text-lg font-bold text-slate-900 font-serif leading-tight">NIK-Predict Standalone (.exe)</h3>
          </div>
        </div>
        <button type="button" onclick="closeNikAccessModal()" class="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100">
          <i data-lucide="x" class="w-5 h-5"></i>
        </button>
      </div>
      <div class="text-xs text-slate-600 space-y-2 leading-relaxed">
        <p>
          This computational model and software (NIK-Predict) is currently under peer review and pre-publication embargo. In accordance with university research governance, open public downloads are not available until publication.
        </p>
        <div class="p-3 bg-amber-50 border border-amber-200 rounded-lg text-amber-900 text-[11px] font-medium">
          <strong class="block mb-0.5">Academic Evaluation PIN:</strong>
          Scholars and researchers can obtain an authorized Access PIN by emailing <span class="font-mono font-bold text-amber-950">drugdesignsynthesislab@gmail.com</span> to evaluate this standalone Windows application.
        </div>
      </div>
      <div class="pt-1">
        <a href="mailto:drugdesignsynthesislab@gmail.com?cc=yogita_pharma@pbi.ac.in&subject=Request%20for%20NIK-Predict%20Academic%20Access%20PIN&body=Respected%20Prof.%20Yogita%20Bansal%20%2F%20Research%20Group%2C%0A%0AI%20would%20like%20to%20request%20an%20authorized%20Access%20PIN%20to%20download%20and%20evaluate%20the%20NIK-Predict%20standalone%20desktop%20executable%20for%20academic%20research%20purposes.%0A%0AName%3A%20%0ADesignation%2FInstitution%3A%20%0AResearch%20Objective%3A%20%0A%0AThank%20you." 
           class="w-full py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs flex items-center justify-center gap-2 transition-colors border border-slate-200">
          <i data-lucide="mail" class="w-4 h-4 text-teal-700"></i>
          <span>Request Access PIN via Email (drugdesignsynthesislab@gmail.com) &rarr;</span>
        </a>
      </div>
      <form id="nik-pin-form" onsubmit="handleNikPinSubmit(event)" class="space-y-3 pt-2 border-t border-slate-100">
        <label for="nik-pin-input" class="block text-xs font-bold text-slate-800">
          Already have an authorized Access PIN?
        </label>
        <div class="flex gap-2">
          <input type="password" id="nik-pin-input" required placeholder="Enter Access PIN" 
                 class="flex-1 bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-xs text-slate-900 font-mono focus:outline-none focus:border-teal-600 focus:bg-white" />
          <button type="submit" id="nik-pin-submit-btn" 
                  class="px-5 py-2 bg-teal-800 hover:bg-teal-900 text-white font-bold text-xs rounded-xl shadow-xs flex items-center gap-1.5 transition-colors shrink-0">
            <i data-lucide="key" class="w-3.5 h-3.5"></i>
            <span>Unlock &amp; Download</span>
          </button>
        </div>
        <div id="nik-pin-status" class="hidden text-xs font-medium py-2 px-3 rounded-lg"></div>
      </form>
    </div>
  </div>`;
  document.body.insertAdjacentHTML('beforeend', modalHtml);
}

window.openNikAccessModal = function () {
  ensureNikModalExists();
  const modal = document.getElementById('nik-access-modal');
  if (modal) {
    modal.classList.remove('hidden');
    const input = document.getElementById('nik-pin-input');
    if (input) {
      input.value = '';
      input.focus();
    }
    const status = document.getElementById('nik-pin-status');
    if (status) {
      status.classList.add('hidden');
      status.textContent = '';
    }
    if (window.lucide) lucide.createIcons();
  }
};

window.closeNikAccessModal = function () {
  const modal = document.getElementById('nik-access-modal');
  if (modal) modal.classList.add('hidden');
};

function triggerExecutableDownload(url, filename) {
  try {
    const a = document.createElement('a');
    a.href = url;
    if (filename) a.setAttribute('download', filename);
    a.setAttribute('target', '_blank');
    a.setAttribute('rel', 'noopener noreferrer');
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      if (a.parentNode) a.parentNode.removeChild(a);
    }, 1000);
  } catch (err) {
    console.error('Download trigger error:', err);
  }
}

function isAuthorizedLabPin(pin) {
  if (!pin) return false;
  const p = pin.trim().toLowerCase();
  return (
    p === 'saurabh1510nik' ||
    p === 'saurabh1510cyt' ||
    p === 'saurabh1510p38'
  );
}

window.handleNikPinSubmit = async function (e) {
  e.preventDefault();
  const rawInput = document.getElementById('nik-pin-input')?.value || '';
  const statusEl = document.getElementById('nik-pin-status');
  const submitBtn = document.getElementById('nik-pin-submit-btn');

  if (!statusEl) return;

  statusEl.className = 'text-xs font-medium py-2 px-3 rounded-lg';

  try {
    const pin = rawInput.trim();
    let isMatch = isAuthorizedLabPin(pin);
    let downloadUrl = 'https://github.com/YB-439/drugdesignsynthesislab/releases/download/v1.0.0/NIK-Predict_V1.exe';
    const filename = 'NIK-Predict_V1.exe';

    if (!isMatch) {
      const enc = new TextEncoder();
      const hashBuffer = await crypto.subtle.digest('SHA-256', enc.encode(pin));
      const key = new Uint8Array(hashBuffer);

      // Encrypted download URL payload (Symmetric stream cipher keyed with SHA-256 of authorized PIN: Saurabh1510NIK)
      const cipherHex = '73df65cd474c73529568ba4a19365dc43aab53d123268d5a05347ed2bfbfc64c68c276d3470f32099a64bd4b1f3812c57ab419e4046aca0c4f347ecfbdb6ce467acf3ecb05586c53c22e806b277923d530a215eb1554ef58127e62c5';
      const cipherBytes = new Uint8Array(cipherHex.match(/.{1,2}/g).map(byte => parseInt(byte, 16)));
      const decrypted = new Uint8Array(cipherBytes.length);

      for (let i = 0; i < cipherBytes.length; i++) {
        decrypted[i] = cipherBytes[i] ^ key[i % key.length];
      }

      const decryptedUrl = new TextDecoder().decode(decrypted);

      if (decryptedUrl.startsWith('https://github.com/YB-439/drugdesignsynthesislab/releases/download/')) {
        isMatch = true;
        downloadUrl = decryptedUrl;
      }
    }

    if (isMatch) {
      statusEl.className = 'text-xs font-medium p-4 rounded-xl bg-teal-50 text-teal-950 border border-teal-300 space-y-2.5 block';
      statusEl.innerHTML = `
        <div class="flex items-center gap-2 font-bold text-teal-900 text-xs sm:text-sm">
          <i data-lucide="check-circle" class="w-4 h-4 text-teal-600 shrink-0"></i>
          <span>✓ Access PIN Verified! Initiating secure download...</span>
        </div>
        <p class="text-[11px] text-slate-600">
          Your browser should begin downloading automatically. If it does not start within a few seconds, click the direct button below:
        </p>
        <a href="${downloadUrl}" download="${filename}" target="_blank" rel="noopener noreferrer" 
           class="w-full py-2.5 px-4 bg-teal-800 hover:bg-teal-900 text-white font-bold text-xs rounded-xl shadow-xs flex items-center justify-center gap-2 transition-colors cursor-pointer">
          <i data-lucide="download" class="w-4 h-4"></i>
          <span>Click Here to Download ${filename} &rarr;</span>
        </a>
      `;
      statusEl.classList.remove('hidden');
      if (window.lucide) lucide.createIcons();

      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.className = 'px-5 py-2 bg-teal-800 hover:bg-teal-900 text-white font-bold text-xs rounded-xl shadow-xs flex items-center gap-1.5 transition-colors shrink-0';
        submitBtn.innerHTML = '<i data-lucide="download" class="w-3.5 h-3.5"></i> <span>Download Started</span>';
        if (window.lucide) lucide.createIcons();
      }

      triggerExecutableDownload(downloadUrl, filename);
    } else {
      statusEl.textContent = '✕ Invalid Access PIN. Please request the authorized code from Prof. Yogita Bansal or Mr. Saurabh Gupta.';
      statusEl.className = 'text-xs font-medium py-2 px-3 rounded-lg bg-rose-50 text-rose-800 border border-rose-300';
      statusEl.classList.remove('hidden');
    }
  } catch (err) {
    statusEl.textContent = 'Verification error. Please ensure JavaScript is enabled and try again.';
    statusEl.className = 'text-xs font-medium py-2 px-3 rounded-lg bg-rose-50 text-rose-800 border border-rose-300';
    statusEl.classList.remove('hidden');
  }
};

/**
 * ==============================================================================
 * IL-6/TNF-α-Predict Pre-Publication Academic Access Verification Logic
 * ==============================================================================
 */
function ensureIl6ModalExists() {
  if (document.getElementById('il6-access-modal')) return;
  const modalHtml = `
  <div id="il6-access-modal" class="fixed inset-0 z-50 hidden bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
    <div class="academic-card bg-white max-w-lg w-full p-6 sm:p-7 shadow-2xl space-y-5 border-purple-300 animate-in fade-in duration-200">
      <div class="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-purple-100 text-purple-800 flex items-center justify-center shrink-0">
            <i data-lucide="lock" class="w-5 h-5"></i>
          </div>
          <div>
            <span class="inline-block text-[10px] font-bold font-mono tracking-wider uppercase px-2 py-0.5 rounded bg-purple-100 text-purple-900 mb-1">
              Pre-Publication Restricted Access
            </span>
            <h3 class="text-lg font-bold text-slate-900 font-serif leading-tight">IL-6/TNF-α-Predict Standalone (.exe)</h3>
          </div>
        </div>
        <button type="button" onclick="closeIl6AccessModal()" class="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100">
          <i data-lucide="x" class="w-5 h-5"></i>
        </button>
      </div>
      <div class="text-xs text-slate-600 space-y-2 leading-relaxed">
        <p>
          This computational model and software (IL-6/TNF-α-Predict) is currently under peer review and pre-publication embargo. In accordance with university research governance, open public downloads are not available until publication.
        </p>
        <div class="p-3 bg-amber-50 border border-amber-200 rounded-lg text-amber-900 text-[11px] font-medium">
          <strong class="block mb-0.5">Academic Evaluation PIN:</strong>
          Scholars and researchers can obtain an authorized Access PIN by emailing <span class="font-mono font-bold text-amber-950">drugdesignsynthesislab@gmail.com</span> to evaluate this standalone Windows application.
        </div>
      </div>
      <div class="pt-1">
        <a href="mailto:drugdesignsynthesislab@gmail.com?cc=yogita_pharma@pbi.ac.in&subject=Request%20for%20IL-6%2FTNF-alpha-Predict%20Academic%20Access%20PIN&body=Respected%20Prof.%20Yogita%20Bansal%20%2F%20Research%20Group%2C%0A%0AI%20would%20like%20to%20request%20an%20authorized%20Access%20PIN%20to%20download%20and%20evaluate%20the%20IL-6%2FTNF-alpha-Predict%20standalone%20desktop%20executable%20for%20academic%20research%20purposes.%0A%0AName%3A%20%0ADesignation%2FInstitution%3A%20%0AResearch%20Objective%3A%20%0A%0AThank%20you." 
           class="w-full py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs flex items-center justify-center gap-2 transition-colors border border-slate-200">
          <i data-lucide="mail" class="w-4 h-4 text-purple-700"></i>
          <span>Request Access PIN via Email (drugdesignsynthesislab@gmail.com) &rarr;</span>
        </a>
      </div>
      <form id="il6-pin-form" onsubmit="handleIl6PinSubmit(event)" class="space-y-3 pt-2 border-t border-slate-100">
        <label for="il6-pin-input" class="block text-xs font-bold text-slate-800">
          Already have an authorized Access PIN?
        </label>
        <div class="flex gap-2">
          <input type="password" id="il6-pin-input" required placeholder="Enter Access PIN" 
                 class="flex-1 bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-xs text-slate-900 font-mono focus:outline-none focus:border-purple-600 focus:bg-white" />
          <button type="submit" id="il6-pin-submit-btn" 
                  class="px-5 py-2 bg-purple-800 hover:bg-purple-900 text-white font-bold text-xs rounded-xl shadow-xs flex items-center gap-1.5 transition-colors shrink-0">
            <i data-lucide="key" class="w-3.5 h-3.5"></i>
            <span>Unlock &amp; Download</span>
          </button>
        </div>
        <div id="il6-pin-status" class="hidden text-xs font-medium py-2 px-3 rounded-lg"></div>
      </form>
    </div>
  </div>`;
  document.body.insertAdjacentHTML('beforeend', modalHtml);
}

window.openIl6AccessModal = function () {
  ensureIl6ModalExists();
  const modal = document.getElementById('il6-access-modal');
  if (modal) {
    modal.classList.remove('hidden');
    const input = document.getElementById('il6-pin-input');
    if (input) {
      input.value = '';
      input.focus();
    }
    const status = document.getElementById('il6-pin-status');
    if (status) {
      status.classList.add('hidden');
      status.textContent = '';
    }
    if (window.lucide) lucide.createIcons();
  }
};

window.closeIl6AccessModal = function () {
  const modal = document.getElementById('il6-access-modal');
  if (modal) modal.classList.add('hidden');
};

window.handleIl6PinSubmit = async function (e) {
  e.preventDefault();
  const rawInput = document.getElementById('il6-pin-input')?.value || '';
  const statusEl = document.getElementById('il6-pin-status');
  const submitBtn = document.getElementById('il6-pin-submit-btn');

  if (!statusEl) return;

  statusEl.className = 'text-xs font-medium py-2 px-3 rounded-lg';

  try {
    const pin = rawInput.trim();
    let isMatch = isAuthorizedLabPin(pin);
    let downloadUrl = 'https://github.com/YB-439/drugdesignsynthesislab/releases/download/v1.0.0/IL-6-TNFa-Predict.exe';
    const filename = 'IL-6-TNFa-Predict.exe';

    if (!isMatch) {
      const enc = new TextEncoder();
      const hashBuffer = await crypto.subtle.digest('SHA-256', enc.encode(pin));
      const key = new Uint8Array(hashBuffer);

      // Encrypted download URL payload (Symmetric stream cipher keyed with SHA-256 of authorized PIN: Saurabh1510Cyt)
      const cipherHex = '663cf713e4a0bc48349b35c58998e78bdd72bf70b5590b5eaee1401a5aacaf497d21e40de4e3fd133b9732c48f96a88a9d6df54592154c08e4e1400758a5a7436f2cac15a6b4a34963dd08e1d1cce4bcfc59f104a7065a09fead50464ab3ae';
      const cipherBytes = new Uint8Array(cipherHex.match(/.{1,2}/g).map(byte => parseInt(byte, 16)));
      const decrypted = new Uint8Array(cipherBytes.length);

      for (let i = 0; i < cipherBytes.length; i++) {
        decrypted[i] = cipherBytes[i] ^ key[i % key.length];
      }

      const decryptedUrl = new TextDecoder().decode(decrypted);

      if (decryptedUrl.startsWith('https://github.com/YB-439/drugdesignsynthesislab/releases/download/')) {
        isMatch = true;
        downloadUrl = decryptedUrl;
      }
    }

    if (isMatch) {
      statusEl.className = 'text-xs font-medium p-4 rounded-xl bg-purple-50 text-purple-950 border border-purple-300 space-y-2.5 block';
      statusEl.innerHTML = `
        <div class="flex items-center gap-2 font-bold text-purple-900 text-xs sm:text-sm">
          <i data-lucide="check-circle" class="w-4 h-4 text-purple-600 shrink-0"></i>
          <span>✓ Access PIN Verified! Initiating secure download...</span>
        </div>
        <p class="text-[11px] text-slate-600">
          Your browser should begin downloading automatically. If it doesn't start within a few seconds, click the direct button below:
        </p>
        <a href="${downloadUrl}" download="${filename}" target="_blank" rel="noopener noreferrer" 
           class="w-full py-2.5 px-4 bg-purple-800 hover:bg-purple-900 text-white font-bold text-xs rounded-xl shadow-xs flex items-center justify-center gap-2 transition-colors cursor-pointer">
          <i data-lucide="download" class="w-4 h-4"></i>
          <span>Click Here to Download ${filename} &rarr;</span>
        </a>
      `;
      statusEl.classList.remove('hidden');
      if (window.lucide) lucide.createIcons();

      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.className = 'px-5 py-2 bg-purple-800 hover:bg-purple-900 text-white font-bold text-xs rounded-xl shadow-xs flex items-center gap-1.5 transition-colors shrink-0';
        submitBtn.innerHTML = '<i data-lucide="download" class="w-3.5 h-3.5"></i> <span>Download Started</span>';
        if (window.lucide) lucide.createIcons();
      }

      triggerExecutableDownload(downloadUrl, filename);
    } else {
      statusEl.textContent = '✕ Invalid Access PIN. Please request the authorized code from Prof. Yogita Bansal or Mr. Saurabh Gupta.';
      statusEl.className = 'text-xs font-medium py-2 px-3 rounded-lg bg-rose-50 text-rose-800 border border-rose-300';
      statusEl.classList.remove('hidden');
    }
  } catch (err) {
    statusEl.textContent = 'Verification error. Please ensure JavaScript is enabled and try again.';
    statusEl.className = 'text-xs font-medium py-2 px-3 rounded-lg bg-rose-50 text-rose-800 border border-rose-300';
    statusEl.classList.remove('hidden');
  }
};

function ensurePaperStatusModalExists() {
  if (document.getElementById('paper-status-modal')) return;
  const modalHtml = `
  <div id="paper-status-modal" class="fixed inset-0 z-50 hidden flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm transition-opacity duration-200">
    <div class="academic-card max-w-md w-full bg-white p-6 sm:p-7 rounded-2xl shadow-2xl border border-slate-200 space-y-5 animate-in fade-in zoom-in-95 duration-150">
      <div class="flex items-start justify-between gap-4">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
            <i data-lucide="clock" class="w-5 h-5 text-amber-700"></i>
          </div>
          <div>
            <h3 class="text-base font-bold text-slate-900 font-serif">Article Status</h3>
            <span class="text-xs font-mono font-semibold text-amber-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">Under Review / In Press</span>
          </div>
        </div>
        <button type="button" onclick="closePaperStatusModal()" class="text-slate-400 hover:text-slate-700 p-1 rounded-lg hover:bg-slate-100 transition-colors">
          <i data-lucide="x" class="w-5 h-5"></i>
        </button>
      </div>

      <div class="space-y-2 text-xs sm:text-sm text-slate-700 leading-relaxed border-t border-b border-slate-100 py-3">
        <p class="font-medium text-slate-900">
          The research paper describing the development and validation of NIK-Predict is currently in preparation / under peer review.
        </p>
        <p class="text-xs text-slate-500">
          The official DOI link and direct article access will be updated here as soon as the manuscript is published.
        </p>
      </div>

      <div class="flex items-center justify-end gap-3 pt-1">
        <button type="button" onclick="closePaperStatusModal()" class="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-xs transition-colors">
          Understood
        </button>
      </div>
    </div>
  </div>`;
  document.body.insertAdjacentHTML('beforeend', modalHtml);
}

window.openPaperStatusModal = function () {
  ensurePaperStatusModalExists();
  const modal = document.getElementById('paper-status-modal');
  if (modal) {
    modal.classList.remove('hidden');
    if (window.lucide) lucide.createIcons();
  }
};

window.closePaperStatusModal = function () {
  const modal = document.getElementById('paper-status-modal');
  if (modal) modal.classList.add('hidden');
};

window.handleP38PinSubmit = async function (e) {
  e.preventDefault();
  const rawInput = document.getElementById('p38-pin-input')?.value || '';
  const statusEl = document.getElementById('p38-pin-status');
  const submitBtn = document.getElementById('p38-pin-submit-btn');

  if (!statusEl) return;

  statusEl.className = 'text-xs font-medium py-2 px-3 rounded-lg';

  try {
    const pin = rawInput.trim();
    let isMatch = isAuthorizedLabPin(pin);
    let downloadUrl = 'https://github.com/YB-439/drugdesignsynthesislab/releases/download/v1.0.0/p38-Predict.exe';
    const filename = 'p38-Predict.exe';

    if (!isMatch) {
      const enc = new TextEncoder();
      const hashBuffer = await crypto.subtle.digest('SHA-256', enc.encode(pin));
      const key = new Uint8Array(hashBuffer);

      // Encrypted download URL payload (Symmetric stream cipher keyed with SHA-256 of authorized PIN)
      const cipherHex = '01fbc5c9fd3f713dcc6523643e69a5acc54a07954f643d63f19d27cfaefb32431ae6d6d7fd7c3066c36924653867eaad85554da068287a35bb9d27d2acf23a4908eb9ecfbf2b6e3c9b23273f7326dbbdcf4341af79676c28ad';
      const cipherBytes = new Uint8Array(cipherHex.match(/.{1,2}/g).map(byte => parseInt(byte, 16)));
      const decrypted = new Uint8Array(cipherBytes.length);

      for (let i = 0; i < cipherBytes.length; i++) {
        decrypted[i] = cipherBytes[i] ^ key[i % key.length];
      }

      const decryptedUrl = new TextDecoder().decode(decrypted);

      if (decryptedUrl.startsWith('https://github.com/YB-439/drugdesignsynthesislab/releases/download/')) {
        isMatch = true;
        downloadUrl = decryptedUrl;
      }
    }

    if (isMatch) {
      statusEl.className = 'text-xs font-medium p-4 rounded-xl bg-amber-50 text-amber-950 border border-amber-300 space-y-2.5 block';
      statusEl.innerHTML = `
        <div class="flex items-center gap-2 font-bold text-amber-900 text-xs sm:text-sm">
          <i data-lucide="check-circle" class="w-4 h-4 text-amber-600 shrink-0"></i>
          <span>✓ Access PIN Verified! Initiating secure download...</span>
        </div>
        <p class="text-[11px] text-slate-600">
          Your browser should begin downloading automatically. If it doesn't start within a few seconds, click the direct button below:
        </p>
        <a href="${downloadUrl}" download="${filename}" target="_blank" rel="noopener noreferrer" 
           class="w-full py-2.5 px-4 bg-amber-800 hover:bg-amber-900 text-white font-bold text-xs rounded-xl shadow-xs flex items-center justify-center gap-2 transition-colors cursor-pointer">
          <i data-lucide="download" class="w-4 h-4"></i>
          <span>Click Here to Download ${filename} &rarr;</span>
        </a>
      `;
      statusEl.classList.remove('hidden');
      if (window.lucide) lucide.createIcons();

      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.className = 'px-5 py-2 bg-amber-800 hover:bg-amber-900 text-white font-bold text-xs rounded-xl shadow-xs flex items-center gap-1.5 transition-colors shrink-0';
        submitBtn.innerHTML = '<i data-lucide="download" class="w-3.5 h-3.5"></i> <span>Download Started</span>';
        if (window.lucide) lucide.createIcons();
      }

      triggerExecutableDownload(downloadUrl, filename);
    } else {
      statusEl.textContent = '✕ Invalid Access PIN. Please request the authorized code from Prof. Yogita Bansal or Mr. Saurabh Gupta.';
      statusEl.className = 'text-xs font-medium py-2 px-3 rounded-lg bg-rose-50 text-rose-800 border border-rose-300';
      statusEl.classList.remove('hidden');
    }
  } catch (err) {
    statusEl.textContent = 'Verification error. Please ensure JavaScript is enabled and try again.';
    statusEl.className = 'text-xs font-medium py-2 px-3 rounded-lg bg-rose-50 text-rose-800 border border-rose-300';
    statusEl.classList.remove('hidden');
  }
};
