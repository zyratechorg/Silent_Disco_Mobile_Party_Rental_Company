/* ==========================================================================
   SILENT BEATS - MAIN INTERACTIVE JAVASCRIPT
   Handles: Theme, RTL, Mobile Drawer, 3-Channel Audio Visualizer,
            DJ Battle Mixer, Package Calculator, Gallery Lightbox, Form Validation
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // Initialize Lucide Icons
  if (window.lucide) {
    window.lucide.createIcons();
  }

  /* --------------------------------------------------------------------------
     1. THEME TOGGLE (Dark / Light Mode)
     -------------------------------------------------------------------------- */
  const currentTheme = localStorage.getItem('silentbeats_theme') || 'dark';
  document.documentElement.setAttribute('data-theme', currentTheme);

  const themeToggles = document.querySelectorAll('.theme-toggle');
  
  function updateThemeIcons(theme) {
    themeToggles.forEach(btn => {
      btn.innerHTML = theme === 'dark' 
        ? '<i data-lucide="sun"></i>' 
        : '<i data-lucide="moon"></i>';
    });
    if (window.lucide) window.lucide.createIcons();
  }

  updateThemeIcons(currentTheme);

  themeToggles.forEach(btn => {
    btn.addEventListener('click', () => {
      const activeTheme = document.documentElement.getAttribute('data-theme');
      const newTheme = activeTheme === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', newTheme);
      localStorage.setItem('silentbeats_theme', newTheme);
      updateThemeIcons(newTheme);
    });
  });

  /* --------------------------------------------------------------------------
     2. RTL TOGGLE (Left-to-Right / Right-to-Left)
     -------------------------------------------------------------------------- */
  const savedDir = localStorage.getItem('silentbeats_dir') || 'ltr';
  document.documentElement.setAttribute('dir', savedDir);

  const rtlToggles = document.querySelectorAll('.rtl-toggle');
  rtlToggles.forEach(btn => {
    btn.addEventListener('click', () => {
      // Temporarily freeze transitions to eliminate hamburger menu / drawer flashing
      document.documentElement.classList.add('no-transition');
      const allDrawers = document.querySelectorAll('.mobile-drawer, .dash-sidebar');
      allDrawers.forEach(d => { d.style.transition = 'none'; });

      const currentDir = document.documentElement.getAttribute('dir') || 'ltr';
      const newDir = currentDir === 'ltr' ? 'rtl' : 'ltr';
      document.documentElement.setAttribute('dir', newDir);
      localStorage.setItem('silentbeats_dir', newDir);

      // Restore transitions smoothly on next animation frame
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          document.documentElement.classList.remove('no-transition');
          allDrawers.forEach(d => { d.style.transition = ''; });
        });
      });
    });
  });

  /* --------------------------------------------------------------------------
     3. MOBILE DRAWER (<= 1024px)
     -------------------------------------------------------------------------- */
  const hamburgerBtns = document.querySelectorAll('.hamburger-btn');
  const drawerOverlay = document.querySelector('.mobile-drawer-overlay');
  const drawer = document.querySelector('.mobile-drawer');
  const drawerCloseBtns = document.querySelectorAll('.drawer-close-btn');
  const drawerLinks = document.querySelectorAll('.drawer-nav-link');

  function openDrawer() {
    if (drawerOverlay && drawer) {
      drawerOverlay.classList.add('active');
      drawer.classList.add('active');
      document.body.style.overflow = 'hidden';
    }
  }

  function closeDrawer() {
    if (drawerOverlay && drawer) {
      drawerOverlay.classList.remove('active');
      drawer.classList.remove('active');
      document.body.style.overflow = '';
    }
  }

  hamburgerBtns.forEach(btn => btn.addEventListener('click', openDrawer));
  drawerCloseBtns.forEach(btn => btn.addEventListener('click', closeDrawer));
  if (drawerOverlay) drawerOverlay.addEventListener('click', closeDrawer);
  drawerLinks.forEach(link => link.addEventListener('click', closeDrawer));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeDrawer();
  });

  /* --------------------------------------------------------------------------
     4. 3-CHANNEL LIVE SILENT DISCO AUDIO VISUALIZER
     -------------------------------------------------------------------------- */
  const visualizerCanvas = document.getElementById('visualizerCanvas');
  const channelPills = document.querySelectorAll('.channel-pill');
  const currentTrackName = document.getElementById('currentTrackName');
  const currentChannelBpm = document.getElementById('currentChannelBpm');

  const channelTracks = {
    '1': { name: 'Channel 1: Electric Dreams (EDM & Festival Bangers)', bpm: '128 BPM', color: '#3b82f6' },
    '2': { name: 'Channel 2: 90s Throwback & Hip-Hop Gold', bpm: '95 BPM', color: '#ef4444' },
    '3': { name: 'Channel 3: Top 40 & Global Pop Hits', bpm: '122 BPM', color: '#10b981' }
  };

  let activeChannel = '1';

  if (channelPills.length > 0) {
    channelPills.forEach(pill => {
      pill.addEventListener('click', () => {
        channelPills.forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        activeChannel = pill.getAttribute('data-channel');
        
        if (currentTrackName && channelTracks[activeChannel]) {
          currentTrackName.textContent = channelTracks[activeChannel].name;
        }
        if (currentChannelBpm && channelTracks[activeChannel]) {
          currentChannelBpm.textContent = channelTracks[activeChannel].bpm;
        }
      });
    });
  }

  if (visualizerCanvas) {
    const ctx = visualizerCanvas.getContext('2d');
    let animationFrameId;

    function resizeCanvas() {
      visualizerCanvas.width = visualizerCanvas.offsetWidth;
      visualizerCanvas.height = visualizerCanvas.offsetHeight;
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    let phase = 0;
    function renderVisualizer() {
      ctx.clearRect(0, 0, visualizerCanvas.width, visualizerCanvas.height);
      const width = visualizerCanvas.width;
      const height = visualizerCanvas.height;
      const barCount = 36;
      const barWidth = width / barCount - 4;

      const activeColor = channelTracks[activeChannel] ? channelTracks[activeChannel].color : '#8b5cf6';

      for (let i = 0; i < barCount; i++) {
        const freq = Math.sin(phase + i * 0.2) * 0.5 + 0.5;
        const noise = Math.random() * 0.2;
        const barHeight = (freq * 0.75 + noise * 0.25) * (height - 20) + 10;
        const x = i * (barWidth + 4) + 2;
        const y = height - barHeight;

        // Gradient Bar
        const gradient = ctx.createLinearGradient(0, height, 0, 0);
        gradient.addColorStop(0, 'rgba(139, 92, 246, 0.2)');
        gradient.addColorStop(1, activeColor);

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.roundRect(x, y, barWidth, barHeight, [4, 4, 0, 0]);
        ctx.fill();
      }

      phase += activeChannel === '1' ? 0.08 : (activeChannel === '2' ? 0.05 : 0.07);
      animationFrameId = requestAnimationFrame(renderVisualizer);
    }
    renderVisualizer();
  }

  /* --------------------------------------------------------------------------
     5. HOME 2: INTERACTIVE DJ BATTLE MIXER
     -------------------------------------------------------------------------- */
  const crossfader = document.getElementById('djCrossfader');
  const deckAIndicator = document.getElementById('deckAIndicator');
  const deckBIndicator = document.getElementById('deckBIndicator');
  const sfxButtons = document.querySelectorAll('.sfx-btn');

  if (crossfader) {
    crossfader.addEventListener('input', (e) => {
      const val = parseInt(e.target.value, 10);
      const deckAOpacity = 1 - (val / 100);
      const deckBOpacity = val / 100;
      if (deckAIndicator) deckAIndicator.style.opacity = Math.max(0.2, deckAOpacity);
      if (deckBIndicator) deckBIndicator.style.opacity = Math.max(0.2, deckBOpacity);
    });
  }

  if (sfxButtons.length > 0) {
    sfxButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        btn.classList.add('active');
        showToast(`Sound FX Triggered: ${btn.textContent.trim()} 🔊`);
        setTimeout(() => btn.classList.remove('active'), 500);
      });
    });
  }

  /* --------------------------------------------------------------------------
     6. DYNAMIC PACKAGE COST CALCULATOR (Packages & Booking)
     -------------------------------------------------------------------------- */
  const headsetSlider = document.getElementById('headsetCountSlider');
  const headsetCountDisplay = document.getElementById('headsetCountDisplay');
  const estimatedPriceDisplay = document.getElementById('estimatedPriceDisplay');
  const addonCheckboxes = document.querySelectorAll('.addon-calc-check');

  function calculatePackageTotal() {
    if (!headsetSlider) return;
    const count = parseInt(headsetSlider.value, 10);
    if (headsetCountDisplay) headsetCountDisplay.textContent = `${count} Headsets`;

    // Tiered calculation: base price $6.50 per headset up to 50, $5.50 for 50-200, $4.50 for 200+
    let unitPrice = 6.5;
    if (count > 50) unitPrice = 5.5;
    if (count > 200) unitPrice = 4.5;
    if (count > 500) unitPrice = 3.75;

    let subtotal = count * unitPrice + 75; // base transmitter pack

    addonCheckboxes.forEach(chk => {
      if (chk.checked) {
        subtotal += parseFloat(chk.getAttribute('data-price') || 0);
      }
    });

    if (estimatedPriceDisplay) {
      estimatedPriceDisplay.textContent = `$${Math.round(subtotal)}`;
    }
  }

  if (headsetSlider) {
    headsetSlider.addEventListener('input', calculatePackageTotal);
    addonCheckboxes.forEach(chk => chk.addEventListener('change', calculatePackageTotal));
    calculatePackageTotal();
  }

  /* --------------------------------------------------------------------------
     7. FILTERABLE GALLERY & LIGHTBOX MODAL
     -------------------------------------------------------------------------- */
  const galleryTabs = document.querySelectorAll('.gallery-tab-btn');
  const galleryItems = document.querySelectorAll('.gallery-item');
  const lightboxModal = document.querySelector('.lightbox-modal');
  const lightboxImg = document.querySelector('.lightbox-content img');
  const lightboxClose = document.querySelector('.lightbox-close');

  if (galleryTabs.length > 0) {
    galleryTabs.forEach(tab => {
      tab.addEventListener('click', () => {
        galleryTabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        const filter = tab.getAttribute('data-filter');

        galleryItems.forEach(item => {
          if (filter === 'all' || item.getAttribute('data-category') === filter) {
            item.style.display = 'block';
          } else {
            item.style.display = 'none';
          }
        });
      });
    });
  }

  if (galleryItems.length > 0 && lightboxModal && lightboxImg) {
    galleryItems.forEach(item => {
      item.addEventListener('click', () => {
        const img = item.querySelector('img');
        if (img) {
          lightboxImg.src = img.src;
          lightboxModal.classList.add('active');
        }
      });
    });

    if (lightboxClose) {
      lightboxClose.addEventListener('click', () => {
        lightboxModal.classList.remove('active');
      });
    }

    lightboxModal.addEventListener('click', (e) => {
      if (e.target === lightboxModal) {
        lightboxModal.classList.remove('active');
      }
    });
  }

  /* --------------------------------------------------------------------------
     8. FAQ ACCORDION
     -------------------------------------------------------------------------- */
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach(item => {
    const questionBtn = item.querySelector('.faq-question');
    if (questionBtn) {
      questionBtn.addEventListener('click', () => {
        const isOpen = item.classList.contains('active');
        faqItems.forEach(other => other.classList.remove('active'));
        if (!isOpen) {
          item.classList.add('active');
        }
      });
    }
  });

  /* --------------------------------------------------------------------------
     9. FORM VALIDATION (Step 12)
     -------------------------------------------------------------------------- */
  const validatedForms = document.querySelectorAll('form[data-validate="true"]');
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  validatedForms.forEach(form => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let isValid = true;

      // Validate inputs
      const requiredInputs = form.querySelectorAll('[required]');
      requiredInputs.forEach(input => {
        const errorMsg = (input.closest('.form-group') || input.parentElement).querySelector('.form-error-msg');
        let fieldValid = true;

        const isPasswordField = input.type === 'password' || 
                                input.id === 'password' || 
                                input.id === 'regPassword' || 
                                input.id === 'confirmPassword' ||
                                (input.name && input.name.toLowerCase().includes('password'));

        if (input.type === 'email') {
          if (!emailRegex.test(input.value.trim())) {
            fieldValid = false;
          }
        } else if (isPasswordField) {
          if (input.value.length < 8) {
            fieldValid = false;
          }
        } else if (input.type === 'checkbox') {
          if (!input.checked) {
            fieldValid = false;
          }
        } else {
          if (!input.value.trim()) {
            fieldValid = false;
          }
        }

        // Confirm Password Match Check
        if (input.id === 'confirmPassword' || input.name === 'confirmPassword') {
          const passInput = form.querySelector('#password, #regPassword, [name="password"]');
          if (passInput && passInput.value !== input.value) {
            fieldValid = false;
          }
        }

        if (!fieldValid) {
          isValid = false;
          input.classList.add('is-invalid');
          input.classList.remove('is-valid');
          if (errorMsg) errorMsg.classList.add('visible');
        } else {
          input.classList.remove('is-invalid');
          input.classList.add('is-valid');
          if (errorMsg) errorMsg.classList.remove('visible');
        }
      });

      if (isValid) {
        const customSuccessMsg = form.getAttribute('data-success-msg') || 'Form submitted successfully! 🎉';
        showToast(customSuccessMsg);
        
        // Handle Auth Redirect simulation
        if (form.id === 'loginForm') {
          setTimeout(() => { window.location.href = 'index.html'; }, 1000);
        } else if (form.id === 'registerForm') {
          setTimeout(() => { window.location.href = 'index.html'; }, 1000);
        } else {
          form.reset();
          requiredInputs.forEach(input => input.classList.remove('is-valid'));
        }
      }
    });

    // Real-time error removal on input
    form.querySelectorAll('input, select, textarea').forEach(input => {
      input.addEventListener('input', () => {
        input.classList.remove('is-invalid');
        const errorMsg = (input.closest('.form-group') || input.parentElement).querySelector('.form-error-msg');
        if (errorMsg) errorMsg.classList.remove('visible');
      });
    });
  });

  /* --------------------------------------------------------------------------
     10. GLOBAL TOAST ALERT FUNCTION
     -------------------------------------------------------------------------- */
  function showToast(message) {
    let toast = document.querySelector('.toast-alert');
    if (!toast) {
      toast = document.createElement('div');
      toast.className = 'toast-alert';
      document.body.appendChild(toast);
    }
    toast.innerHTML = `<i data-lucide="sparkles" style="color: var(--primary);"></i> <span>${message}</span>`;
    if (window.lucide) window.lucide.createIcons();
    toast.classList.add('show');
    setTimeout(() => {
      toast.classList.remove('show');
    }, 4000);
  }

  window.showToast = showToast;

  /* --------------------------------------------------------------------------
     11. BACK TO TOP CONTROLLER (ALL DEVICES)
     -------------------------------------------------------------------------- */
  let backToTopBtn = document.getElementById('backToTopBtn');
  if (!backToTopBtn) {
    backToTopBtn = document.createElement('button');
    backToTopBtn.id = 'backToTopBtn';
    backToTopBtn.className = 'back-to-top';
    backToTopBtn.setAttribute('aria-label', 'Back to top');
    backToTopBtn.setAttribute('title', 'Back to top');
    backToTopBtn.innerHTML = '<i data-lucide="arrow-up"></i>';
    document.body.appendChild(backToTopBtn);
    if (window.lucide) window.lucide.createIcons();
  }

  function toggleBackToTop() {
    if (window.scrollY > 300) {
      backToTopBtn.classList.add('visible');
    } else {
      backToTopBtn.classList.remove('visible');
    }
  }

  window.addEventListener('scroll', toggleBackToTop, { passive: true });
  toggleBackToTop();

  backToTopBtn.addEventListener('click', () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  });

  // Footer inline back to top buttons
  document.querySelectorAll('.footer-back-to-top, [data-action="back-to-top"]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    });
  });

  /* --------------------------------------------------------------------------
     12. PASSWORD VISIBILITY TOGGLE (Eye Icon)
     -------------------------------------------------------------------------- */
  const EYE_ICON_HTML = '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-eye"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/></svg>';
  const EYE_OFF_ICON_HTML = '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-eye-off"><path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49"/><path d="M14.084 14.158a3 3 0 0 1-4.242-4.242"/><path d="M17.479 17.499A10.75 10.75 0 0 1 2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 2.822-4.225"/><line x1="2" x2="22" y1="2" y2="22"/></svg>';

  const passwordToggles = document.querySelectorAll('.password-toggle-btn');
  passwordToggles.forEach(toggleBtn => {
    toggleBtn.addEventListener('click', (e) => {
      e.preventDefault();
      const wrap = toggleBtn.closest('.password-input-wrap');
      if (!wrap) return;
      const input = wrap.querySelector('input');
      if (!input) return;

      const isCurrentlyPassword = input.type === 'password';
      input.type = isCurrentlyPassword ? 'text' : 'password';
      toggleBtn.setAttribute('aria-label', isCurrentlyPassword ? 'Hide password' : 'Show password');
      toggleBtn.setAttribute('title', isCurrentlyPassword ? 'Hide password' : 'Show password');
      toggleBtn.setAttribute('aria-pressed', isCurrentlyPassword ? 'true' : 'false');
      toggleBtn.innerHTML = isCurrentlyPassword ? EYE_OFF_ICON_HTML : EYE_ICON_HTML;

      if (window.lucide && typeof window.lucide.createIcons === 'function') {
        window.lucide.createIcons();
      }
    });
  });

  /* --------------------------------------------------------------------------
     13. PACKAGES PAGE: EVENT-DATE AVAILABILITY CHECKER & RESERVATION PROCESS (Requirement 3)
     -------------------------------------------------------------------------- */
  const availForm = document.getElementById('availabilityCheckForm');
  const availDateInput = document.getElementById('availEventDate');
  const availResults = document.getElementById('availabilityResults');
  const schedDeliveryDate = document.getElementById('schedDeliveryDate');
  const schedEventDate = document.getElementById('schedEventDate');
  const schedReturnDate = document.getElementById('schedReturnDate');
  const availRecPackage = document.getElementById('availRecPackage');
  const btnAvailReserveDirect = document.getElementById('btnAvailReserveDirect');

  // Set minimum date to tomorrow
  if (availDateInput) {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    availDateInput.min = tomorrow.toISOString().split('T')[0];

    // Suggest an upcoming Saturday if not filled
    const defaultDate = new Date();
    defaultDate.setDate(defaultDate.getDate() + 14);
    while (defaultDate.getDay() !== 6) {
      defaultDate.setDate(defaultDate.getDate() + 1);
    }
    availDateInput.value = defaultDate.toISOString().split('T')[0];
  }

  function formatShortDate(dateObj) {
    const options = { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' };
    return dateObj.toLocaleDateString('en-US', options);
  }

  function runAvailabilityCheck(targetDateStr, guestRange) {
    if (!targetDateStr) return;
    const eventDate = new Date(targetDateStr + 'T12:00:00');
    
    // Delivery is 2 days before event
    const deliveryDate = new Date(eventDate);
    deliveryDate.setDate(deliveryDate.getDate() - 2);

    // Return is next Monday
    const returnDate = new Date(eventDate);
    const dayOfWeek = returnDate.getDay();
    const daysUntilMonday = dayOfWeek === 0 ? 1 : (8 - dayOfWeek);
    returnDate.setDate(returnDate.getDate() + daysUntilMonday);

    if (schedDeliveryDate) schedDeliveryDate.textContent = formatShortDate(deliveryDate);
    if (schedEventDate) schedEventDate.textContent = formatShortDate(eventDate);
    if (schedReturnDate) schedReturnDate.textContent = formatShortDate(returnDate);

    // Recommended package based on guest range
    const pkgMap = {
      '25-50': { name: 'Intimate Party (25–50 Headsets)', id: 'intimate' },
      '75-150': { name: 'Party Monster (100 Headsets)', id: 'monster' },
      '150-300': { name: 'Wedding Silent Rave (150 Headsets)', id: 'wedding' },
      '300-1000': { name: 'Festival Titan (300+ Headsets)', id: 'festival' }
    };

    const matchedPkg = pkgMap[guestRange] || pkgMap['75-150'];
    if (availRecPackage) {
      availRecPackage.textContent = matchedPkg.name;
    }

    if (availResults) {
      availResults.classList.add('active');
      if (window.lucide) window.lucide.createIcons();
    }
  }

  if (availForm) {
    availForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const guestVal = document.getElementById('availGuestCount')?.value || '75-150';
      const dateVal = availDateInput?.value;
      if (!dateVal) {
        showToast('Please select an event date first.');
        return;
      }
      runAvailabilityCheck(dateVal, guestVal);
      showToast('Date verified! Equipment inventory is available. 🎧');
    });
  }

  // Reservation Modal Logic
  const resModal = document.getElementById('packageReservationModal');
  const closeResModalBtn = document.getElementById('closeResModalBtn');
  const btnCancelRes = document.getElementById('btnCancelRes');
  const btnCloseSuccessModal = document.getElementById('btnCloseSuccessModal');
  const bookPackageBtns = document.querySelectorAll('.book-package-btn');
  const btnReserveCustomCalculator = document.getElementById('btnReserveCustomCalculator');

  const modalPkgSelect = document.getElementById('modalPkgSelect');
  const modalResPkgTitle = document.getElementById('modalResPkgTitle');
  const modalResPkgHeadsets = document.getElementById('modalResPkgHeadsets');
  const modalResBasePrice = document.getElementById('modalResBasePrice');
  const modalAddonChecks = document.querySelectorAll('.res-addon-check');
  const resModalDate = document.getElementById('resModalDate');

  const stepIndicator1 = document.getElementById('stepIndicator1');
  const stepIndicator2 = document.getElementById('stepIndicator2');
  const stepIndicator3 = document.getElementById('stepIndicator3');

  const resStepPane1 = document.getElementById('resStepPane1');
  const resStepPane2 = document.getElementById('resStepPane2');
  const resStepPane3 = document.getElementById('resStepPane3');
  const resStepPaneSuccess = document.getElementById('resStepPaneSuccess');

  const btnGoToStep2 = document.getElementById('btnGoToStep2');
  const btnBackToStep1 = document.getElementById('btnBackToStep1');
  const btnGoToStep3 = document.getElementById('btnGoToStep3');
  const btnBackToStep2 = document.getElementById('btnBackToStep2');
  const reservationProcessForm = document.getElementById('reservationProcessForm');

  const sumPkgName = document.getElementById('sumPkgName');
  const sumPkgCost = document.getElementById('sumPkgCost');
  const sumAddonsLine = document.getElementById('sumAddonsLine');
  const sumAddonsCost = document.getElementById('sumAddonsCost');
  const sumTotalCost = document.getElementById('sumTotalCost');

  const packagesInfo = {
    intimate: { title: 'Intimate Party Package', headsets: '25–50 Headsets Included', price: 249 },
    monster: { title: 'Party Monster Package', headsets: '100x LED Headsets Included', price: 499 },
    wedding: { title: 'Wedding Silent Rave Package', headsets: '150x LED Headsets + 2 White Bridal Sets', price: 649 },
    festival: { title: 'Festival Titan Package', headsets: '300–1,000+ Headsets in Flight Crates', price: 1199 },
    custom: { title: 'Custom Silent Disco Setup', headsets: 'Custom Count Included', price: 487 }
  };

  let currentSelectedPkgId = 'monster';

  function updateModalPackageInfo(pkgId, customPrice, customHeadsets) {
    currentSelectedPkgId = pkgId;
    const pkg = packagesInfo[pkgId] || packagesInfo['monster'];
    const price = customPrice !== undefined ? customPrice : pkg.price;
    const headsets = customHeadsets !== undefined ? customHeadsets : pkg.headsets;

    if (modalPkgSelect) modalPkgSelect.value = pkgId;
    if (modalResPkgTitle) modalResPkgTitle.textContent = pkg.title;
    if (modalResPkgHeadsets) modalResPkgHeadsets.textContent = headsets;
    if (modalResBasePrice) modalResBasePrice.textContent = `$${price}`;

    recalculateModalTotal();
  }

  function recalculateModalTotal() {
    let basePrice = packagesInfo[currentSelectedPkgId]?.price || 499;
    if (currentSelectedPkgId === 'custom' && window.calcCurrentTotal) {
      basePrice = window.calcCurrentTotal;
    }

    let addonsTotal = 0;
    if (modalAddonChecks) {
      modalAddonChecks.forEach(chk => {
        if (chk.checked) {
          addonsTotal += parseFloat(chk.getAttribute('data-price') || 0);
        }
      });
    }

    const finalTotal = basePrice + addonsTotal;

    if (sumPkgName) {
      sumPkgName.textContent = modalResPkgTitle ? modalResPkgTitle.textContent : 'Silent Disco Package';
    }
    if (sumPkgCost) sumPkgCost.textContent = `$${basePrice.toFixed(2)}`;

    if (sumAddonsLine && sumAddonsCost) {
      if (addonsTotal > 0) {
        sumAddonsLine.style.display = 'flex';
        sumAddonsCost.textContent = `+$${addonsTotal.toFixed(2)}`;
      } else {
        sumAddonsLine.style.display = 'none';
      }
    }

    if (sumTotalCost) {
      sumTotalCost.textContent = `$${finalTotal.toFixed(2)}`;
    }
  }

  function showModalStep(stepNum) {
    if (resStepPane1) resStepPane1.classList.remove('active');
    if (resStepPane2) resStepPane2.classList.remove('active');
    if (resStepPane3) resStepPane3.classList.remove('active');
    if (resStepPaneSuccess) resStepPaneSuccess.classList.remove('active');

    if (stepIndicator1) { stepIndicator1.classList.remove('active', 'completed'); }
    if (stepIndicator2) { stepIndicator2.classList.remove('active', 'completed'); }
    if (stepIndicator3) { stepIndicator3.classList.remove('active', 'completed'); }

    if (stepNum === 1) {
      if (resStepPane1) resStepPane1.classList.add('active');
      if (stepIndicator1) stepIndicator1.classList.add('active');
    } else if (stepNum === 2) {
      if (resStepPane2) resStepPane2.classList.add('active');
      if (stepIndicator1) stepIndicator1.classList.add('completed');
      if (stepIndicator2) stepIndicator2.classList.add('active');
    } else if (stepNum === 3) {
      if (resStepPane3) resStepPane3.classList.add('active');
      if (stepIndicator1) stepIndicator1.classList.add('completed');
      if (stepIndicator2) stepIndicator2.classList.add('completed');
      if (stepIndicator3) stepIndicator3.classList.add('active');
    } else if (stepNum === 4) {
      if (resStepPaneSuccess) resStepPaneSuccess.classList.add('active');
      if (stepIndicator1) stepIndicator1.classList.add('completed');
      if (stepIndicator2) stepIndicator2.classList.add('completed');
      if (stepIndicator3) stepIndicator3.classList.add('completed');
    }

    if (window.lucide) window.lucide.createIcons();
  }

  function openReservationModal(pkgId, customPrice, customHeadsets) {
    if (!resModal) return;
    updateModalPackageInfo(pkgId, customPrice, customHeadsets);
    
    // Pre-fill date from availability checker if available
    if (availDateInput && resModalDate && availDateInput.value) {
      resModalDate.value = availDateInput.value;
    }

    showModalStep(1);
    resModal.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeReservationModal() {
    if (!resModal) return;
    resModal.classList.remove('active');
    document.body.style.overflow = '';
  }

  // Event Listeners for Package Booking Buttons
  bookPackageBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const pkg = btn.getAttribute('data-package') || 'monster';
      openReservationModal(pkg);
    });
  });

  if (btnReserveCustomCalculator) {
    btnReserveCustomCalculator.addEventListener('click', () => {
      const estimatedPriceText = document.getElementById('estimatedPriceDisplay')?.textContent || '$487';
      const cleanPrice = parseFloat(estimatedPriceText.replace('$', '')) || 487;
      const headsetCount = document.getElementById('headsetCountDisplay')?.textContent || '75 Headsets';
      window.calcCurrentTotal = cleanPrice;
      packagesInfo.custom.price = cleanPrice;
      packagesInfo.custom.headsets = `${headsetCount} + Selected Add-ons`;
      openReservationModal('custom', cleanPrice, `${headsetCount} + Custom Add-ons`);
    });
  }

  if (btnAvailReserveDirect) {
    btnAvailReserveDirect.addEventListener('click', () => {
      const guestVal = document.getElementById('availGuestCount')?.value || '75-150';
      const pkgMap = {
        '25-50': 'intimate',
        '75-150': 'monster',
        '150-300': 'wedding',
        '300-1000': 'festival'
      };
      openReservationModal(pkgMap[guestVal] || 'monster');
    });
  }

  if (modalPkgSelect) {
    modalPkgSelect.addEventListener('change', (e) => {
      updateModalPackageInfo(e.target.value);
    });
  }

  if (modalAddonChecks) {
    modalAddonChecks.forEach(chk => {
      chk.addEventListener('change', recalculateModalTotal);
    });
  }

  if (btnGoToStep2) {
    btnGoToStep2.addEventListener('click', () => showModalStep(2));
  }
  if (btnBackToStep1) {
    btnBackToStep1.addEventListener('click', () => showModalStep(1));
  }
  if (btnGoToStep3) {
    btnGoToStep3.addEventListener('click', () => {
      if (resModalDate && !resModalDate.value) {
        resModalDate.focus();
        showToast('Please specify your event date.');
        return;
      }
      recalculateModalTotal();
      showModalStep(3);
    });
  }
  if (btnBackToStep2) {
    btnBackToStep2.addEventListener('click', () => showModalStep(2));
  }

  if (closeResModalBtn) closeResModalBtn.addEventListener('click', closeReservationModal);
  if (btnCancelRes) btnCancelRes.addEventListener('click', closeReservationModal);
  if (btnCloseSuccessModal) btnCloseSuccessModal.addEventListener('click', closeReservationModal);

  if (resModal) {
    resModal.addEventListener('click', (e) => {
      if (e.target === resModal) closeReservationModal();
    });
  }

  // Reservation Form Submission
  if (reservationProcessForm) {
    reservationProcessForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const hostName = document.getElementById('resHostName')?.value || 'Alex Morgan';
      const eventDate = document.getElementById('resModalDate')?.value || 'Upcoming Weekend';
      const refCode = '#NV-' + Math.floor(10000 + Math.random() * 90000);

      const confirmedRefBadge = document.getElementById('confirmedRefBadge');
      if (confirmedRefBadge) confirmedRefBadge.textContent = `Reservation Ref: ${refCode}`;

      const confirmedSummaryDate = document.getElementById('confirmedSummaryDate');
      if (confirmedSummaryDate) confirmedSummaryDate.textContent = `Event Date: ${eventDate}`;

      const confirmedSummaryPackage = document.getElementById('confirmedSummaryPackage');
      if (confirmedSummaryPackage) {
        confirmedSummaryPackage.textContent = `Package: ${modalResPkgTitle ? modalResPkgTitle.textContent : 'Silent Disco'} (${modalResPkgHeadsets ? modalResPkgHeadsets.textContent : ''})`;
      }

      // Persist in localStorage for dashboard integration
      const reservationData = {
        ref: refCode,
        host: hostName,
        date: eventDate,
        package: modalResPkgTitle ? modalResPkgTitle.textContent : 'Party Monster Package',
        status: 'Confirmed (Pre-Arrival Check)',
        total: sumTotalCost ? sumTotalCost.textContent : '$499.00'
      };
      localStorage.setItem('silentbeats_active_reservation', JSON.stringify(reservationData));

      showModalStep(4);
      showToast(`Reservation ${refCode} confirmed! 🎉 Equipment reserved.`);
    });
  }

  // Support URL query param ?pkg=... on page load
  const urlParams = new URLSearchParams(window.location.search);
  const pkgParam = urlParams.get('pkg');
  if (pkgParam && packagesInfo && packagesInfo[pkgParam]) {
    setTimeout(() => {
      openReservationModal(pkgParam);
    }, 400);
  }

  // Pre-fill contact form if user visits contact.html with a package parameter
  const contactQuoteForm = document.getElementById('contactQuoteForm');
  if (contactQuoteForm && pkgParam) {
    const selects = contactQuoteForm.querySelectorAll('select');
    if (selects.length > 0) {
      const pkgToRange = {
        'intimate': '25-50',
        'monster': '75-150',
        'wedding': '150-300',
        'festival': '500+'
      };
      if (pkgToRange[pkgParam]) {
        selects[0].value = pkgToRange[pkgParam];
      }
      if (pkgParam === 'wedding' && selects.length > 1) {
        selects[1].value = 'wedding';
      } else if (pkgParam === 'festival' && selects.length > 1) {
        selects[1].value = 'festival';
      }
    }
  }
});
