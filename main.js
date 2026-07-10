/* Promethean Flow — Main JS */

(function () {
  'use strict';

  /* ---------- Tab Switching ---------- */
  function initTabs() {
    var tabLinks = document.querySelectorAll('[data-tab]');
    var tabPanes = document.querySelectorAll('.tab-pane');

    function showTab(tabName) {
      tabPanes.forEach(function(pane) { pane.classList.remove('active'); });
      var selectedTab = document.getElementById('tab-' + tabName);
      if (selectedTab) {
        selectedTab.classList.add('active');
        window.scrollTo(0, 0);
      }
    }

    tabLinks.forEach(function(link) {
      link.addEventListener('click', function(e) {
        var tabName = this.getAttribute('data-tab');
        if (tabName) {
          e.preventDefault();
          showTab(tabName);
          var navMobile = document.getElementById('navMobile');
          if (navMobile) navMobile.classList.remove('open');
        }
      });
    });

    window.addEventListener('hashchange', function() {
      var hash = window.location.hash.replace('#tab-', '');
      if (hash) showTab(hash);
    });

    if (window.location.hash && window.location.hash.startsWith('#tab-')) {
      showTab(window.location.hash.replace('#tab-', ''));
    } else {
      showTab('home');
    }
  }

  /* ---------- Subtab Switching ---------- */
  function initSubtabs() {
    var subtabBtns = document.querySelectorAll('.subtab-btn');
    subtabBtns.forEach(function(btn) {
      btn.addEventListener('click', function() {
        var subtabName = this.getAttribute('data-subtab');
        if (!subtabName) return;
        var parentNav = this.closest('.subtabs-nav');
        if (!parentNav) return;
        var subtabPanes = null;
        var current = parentNav.nextElementSibling;
        while (current) {
          if (current.classList.contains('subtab-panes')) {
            subtabPanes = current;
            break;
          }
          current = current.nextElementSibling;
        }
        if (!subtabPanes) return;
        parentNav.querySelectorAll('.subtab-btn').forEach(function(b) { b.classList.remove('active'); });
        subtabPanes.querySelectorAll('.subtab-pane').forEach(function(p) { p.classList.remove('active'); });
        this.classList.add('active');
        var selectedPane = subtabPanes.querySelector('#subtab-' + subtabName);
        if (selectedPane) selectedPane.classList.add('active');
      });
    });
  }

  // Initialize tabs when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function() {
      initTabs();
      initSubtabs();
    });
  } else {
    initTabs();
    initSubtabs();
  }

  // Nav scroll state
  const nav = document.getElementById('nav');
  function handleNavScroll() {
    if (window.scrollY > 40) {
      nav.classList.add('scrolled');
    } else {
      nav.classList.remove('scrolled');
    }
  }
  window.addEventListener('scroll', handleNavScroll, { passive: true });
  handleNavScroll();

  // Mobile nav toggle
  const navToggle = document.getElementById('navToggle');
  const navMobile = document.getElementById('navMobile');

  navToggle.addEventListener('click', function () {
    const isOpen = navMobile.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  });

  // Close mobile nav on link click
  navMobile.querySelectorAll('a').forEach(function (link) {
    link.addEventListener('click', function () {
      navMobile.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
    });
  });

  // Scroll-reveal
  const reveals = document.querySelectorAll('[data-reveal]');

  function buildRevealObserver() {
    if (!('IntersectionObserver' in window)) {
      reveals.forEach(function (el) { el.classList.add('visible'); });
      return;
    }

    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -60px 0px', threshold: 0.12 }
    );

    reveals.forEach(function (el) {
      el.classList.add('reveal');
      observer.observe(el);
    });
  }

  buildRevealObserver();

  // Apply reveal class to key sections
  var revealTargets = document.querySelectorAll(
    '.pillar, .process-step, .voice, .about-lead, .process-intro, .workshop-card'
  );

  revealTargets.forEach(function (el, i) {
    el.setAttribute('data-reveal', '');
    if (i % 3 === 1) el.classList.add('reveal-delay-1');
    if (i % 3 === 2) el.classList.add('reveal-delay-2');
  });

  buildRevealObserver();

  // Contact form validation and submission
  var form = document.querySelector('.contact-form');
  var successMsg = document.getElementById('formSuccess');

  if (form) {
    form.addEventListener('submit', function (e) {
      var valid = validateForm(form);

      if (!valid) {
        e.preventDefault();
        return;
      }

      // If Netlify form — allow native submission
      // But show the success state after a brief delay for UX
      var submitBtn = form.querySelector('.btn-submit');
      submitBtn.disabled = true;
      submitBtn.querySelector('.btn-text').textContent = 'Sending…';
    });
  }

  function validateForm(form) {
    var isValid = true;

    // Name
    var nameInput = form.querySelector('#name');
    var nameError = document.getElementById('name-error');
    if (!nameInput.value.trim()) {
      showError(nameInput, nameError, 'Name is required');
      isValid = false;
    } else {
      clearError(nameInput, nameError);
    }

    // Email
    var emailInput = form.querySelector('#email');
    var emailError = document.getElementById('email-error');
    var emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailInput.value.trim()) {
      showError(emailInput, emailError, 'Email is required');
      isValid = false;
    } else if (!emailRe.test(emailInput.value)) {
      showError(emailInput, emailError, 'Enter a valid email');
      isValid = false;
    } else {
      clearError(emailInput, emailError);
    }

    // Workshop
    var workshopInput = form.querySelector('#workshop');
    var workshopError = document.getElementById('workshop-error');
    if (!workshopInput.value) {
      showError(workshopInput, workshopError, 'Please select a workshop');
      isValid = false;
    } else {
      clearError(workshopInput, workshopError);
    }

    return isValid;
  }

  function showError(input, errorEl, msg) {
    input.classList.add('error');
    if (errorEl) errorEl.textContent = msg;
  }

  function clearError(input, errorEl) {
    input.classList.remove('error');
    if (errorEl) errorEl.textContent = '';
  }

  // Clear errors on input
  if (form) {
    form.querySelectorAll('input, select, textarea').forEach(function (input) {
      input.addEventListener('input', function () {
        this.classList.remove('error');
        var errorId = this.id + '-error';
        var errorEl = document.getElementById(errorId);
        if (errorEl) errorEl.textContent = '';
      });
    });
  }

})();

/* =========================================
   Community Games + Newsletter  (Supabase REST + Kit)
   Pure fetch — no SDK, no third-party CDN.
   ========================================= */
(function () {
  'use strict';

  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };

  /* ---------- Config ---------- */
  var CFG = window.PF_CONFIG || {};
  var SB_URL = (CFG.SUPABASE_URL || '').replace(/\/+$/, '');
  var SB_KEY = CFG.SUPABASE_ANON_KEY || '';
  var KIT_ACTION = CFG.KIT_FORM_ACTION || '';
  var KIT_ARCHIVE = CFG.KIT_ARCHIVE_URL || '';
  var SB_READY = !!(SB_URL && SB_KEY);

  function sbHeaders(extra) {
    var h = { 'apikey': SB_KEY, 'Authorization': 'Bearer ' + SB_KEY };
    if (extra) Object.keys(extra).forEach(function (k) { h[k] = extra[k]; });
    return h;
  }

  /* ---------- Gallery ---------- */
  var grid = $('#gamesGrid');
  var stateEl = $('#gamesState');
  var grid2 = $('#gamesGrid2');
  var stateEl2 = $('#gamesState2');

  function typeLabel(type) {
    if (type === 'github') return 'GitHub';
    if (type === 'url') return 'Live';
    return 'Game';
  }

  // Map a Supabase row to the card's expected shape.
  function mapRow(row) {
    return {
      title: row.title || 'Untitled',
      author: row.author_name || 'Anonymous',
      type: row.share_type,            // 'github' | 'url'
      description: row.description || '',
      thumbUrl: row.thumbnail_url || '',
      linkUrl: row.link || ''
    };
  }

  function makeThumbFallback(game) {
    var ph = document.createElement('div');
    ph.className = 'game-thumb game-thumb-fallback';
    ph.setAttribute('aria-hidden', 'true');
    ph.textContent = (game.title || '?').charAt(0).toUpperCase();
    return ph;
  }

  function buildCard(game) {
    var card = document.createElement('article');
    card.className = 'game-card';

    if (game.thumbUrl) {
      var img = document.createElement('img');
      img.className = 'game-thumb';
      img.loading = 'lazy';
      img.alt = game.title + ' thumbnail';
      img.src = game.thumbUrl;
      // If the linked image fails, swap in the lettered placeholder.
      img.addEventListener('error', function () {
        if (img.parentNode) img.parentNode.replaceChild(makeThumbFallback(game), img);
      });
      card.appendChild(img);
    } else {
      card.appendChild(makeThumbFallback(game));
    }

    var body = document.createElement('div');
    body.className = 'game-body';

    var badge = document.createElement('span');
    badge.className = 'game-type';
    badge.textContent = typeLabel(game.type);
    body.appendChild(badge);

    var h3 = document.createElement('h3');
    h3.textContent = game.title;
    body.appendChild(h3);

    var author = document.createElement('span');
    author.className = 'game-author';
    author.textContent = 'by ' + game.author;
    body.appendChild(author);

    var desc = document.createElement('p');
    desc.className = 'game-desc';
    desc.textContent = game.description;
    body.appendChild(desc);

    if (game.linkUrl) {
      var link = document.createElement('a');
      link.className = 'game-action';
      link.href = game.linkUrl;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.innerHTML =
        (game.type === 'github' ? 'View on GitHub' : 'Open game') +
        ' <span aria-hidden="true">↗</span>';
      body.appendChild(link);
    }

    card.appendChild(body);
    return card;
  }

  function loadGames() {
    // Load for both game grids (workshops and gallery)
    var grids = [];
    if (grid) grids.push({ grid: grid, stateEl: stateEl });
    if (grid2) grids.push({ grid: grid2, stateEl: stateEl2 });

    if (grids.length === 0) return;

    if (!SB_READY) {
      grids.forEach(function(g) {
        g.stateEl.textContent = 'Gallery is being set up — check back soon.';
        g.stateEl.hidden = false;
      });
      return;
    }

    var url = SB_URL + '/rest/v1/submissions'
      + '?status=eq.approved'
      + '&select=id,title,author_name,share_type,link,thumbnail_url,description,created_at'
      + '&order=created_at.desc';

    fetch(url, { headers: sbHeaders() })
      .then(function (r) { return r.ok ? r.json() : Promise.reject(); })
      .then(function (rows) {
        grids.forEach(function(g) {
          g.grid.innerHTML = '';
          if (!rows.length) {
            g.stateEl.textContent = 'No games yet — be the first to submit one.';
            g.stateEl.hidden = false;
            return;
          }
          g.stateEl.hidden = true;
          rows.forEach(function (row) { g.grid.appendChild(buildCard(mapRow(row))); });
        });
      })
      .catch(function () {
        grids.forEach(function(g) {
          g.stateEl.textContent = 'Could not load games right now. Please try again later.';
          g.stateEl.hidden = false;
        });
      });
  }

  /* ---------- Next workshop banner ---------- */
  function formatWhen(iso) {
    try {
      var d = new Date(iso);
      var day = d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
      var time = d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
      return day + ' · ' + time;
    } catch (e) { return iso; }
  }

  function loadNextWorkshop() {
    var el = $('#nextWorkshop');
    if (!el || !SB_READY) return;
    var nowIso = new Date().toISOString();
    var url = SB_URL + '/rest/v1/workshops'
      + '?starts_at=gte.' + encodeURIComponent(nowIso)
      + '&select=title,starts_at,location,format,signup_link'
      + '&order=starts_at.asc&limit=1';

    fetch(url, { headers: sbHeaders() })
      .then(function (r) { return r.ok ? r.json() : Promise.reject(); })
      .then(function (rows) {
        if (!rows.length) return; // nothing scheduled — keep banner hidden
        var w = rows[0];
        $('#nwTitle').textContent = w.title || 'Workshop';
        $('#nwDate').textContent = formatWhen(w.starts_at);
        var meta = [w.format, w.location].filter(Boolean).join(' · ');
        $('#nwMeta').textContent = meta;
        if (w.signup_link) {
          var cta = $('#nwCta');
          cta.href = w.signup_link;
          cta.target = '_blank';
          cta.rel = 'noopener noreferrer';
        }
        el.hidden = false;
      })
      .catch(function () { /* keep hidden on error */ });
  }

  /* ---------- Submit modal(s) ---------- */
  function setupSubmitModal(modalId, formId, openBtnId, closeDataAttr) {
    var submitModal = $('#' + modalId);
    var submitForm = $('#' + formId);
    var typeSelect = $('#' + formId.replace('Form', '') + '-type', submitForm);
    var linkGroup = $('#' + formId.replace('Form', '') + 'Group', submitForm);
    var linkInput = $('#' + formId.replace('Form', '') + '-link', submitForm);

    if (!submitForm) return;

    function openSubmit() {
      if (!submitModal) return;
      submitModal.hidden = false;
      document.body.style.overflow = 'hidden';
    }
    function closeSubmit() {
      submitModal.hidden = true;
      document.body.style.overflow = '';
    }
    var openBtn = $('#' + openBtnId);
    if (openBtn) openBtn.addEventListener('click', openSubmit);
    if (submitModal) {
      submitModal.querySelectorAll('[data-close-' + closeDataAttr + ']').forEach(function (el) {
        el.addEventListener('click', closeSubmit);
      });
    }

    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      if (submitModal && !submitModal.hidden) closeSubmit();
    });

    function syncTypeFields() {
      if (!typeSelect) return;
      var t = typeSelect.value;
      var isLink = t === 'github' || t === 'url';
      if (linkGroup) linkGroup.hidden = !isLink;
      if (linkInput) linkInput.required = isLink;
    }
    if (typeSelect) typeSelect.addEventListener('change', syncTypeFields);

    function setError(id, msg) {
      var el = $('#' + id + '-error');
      var input = $('#' + id);
      if (el) el.textContent = msg || '';
      if (input) { if (msg) input.classList.add('error'); else input.classList.remove('error'); }
    }

    submitForm.querySelectorAll('input, select, textarea').forEach(function (input) {
      input.addEventListener('input', function () {
        this.classList.remove('error');
        var el = $('#' + this.id + '-error');
        if (el) el.textContent = '';
      });
    });

    submitForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true;
      var emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      var titleId = formId.replace('Form', '') + '-title';
      var authorId = formId.replace('Form', '') + '-author';
      var emailId = formId.replace('Form', '') + '-email';
      var typeId = formId.replace('Form', '') + '-type';
      var linkId = formId.replace('Form', '') + '-link';
      var thumbId = formId.replace('Form', '') + '-thumb';
      var descId = formId.replace('Form', '') + '-desc';

      var title = $('#' + titleId).value.trim();
      var authorName = $('#' + authorId).value.trim();
      var email = $('#' + emailId).value.trim();
      var type = $('#' + typeId).value;
      var link = $('#' + linkId) ? $('#' + linkId).value.trim() : '';
      var thumb = $('#' + thumbId).value.trim();
      var desc = $('#' + descId).value.trim();

      if (!title) { setError(titleId, 'Required'); ok = false; }
      if (!authorName) { setError(authorId, 'Required'); ok = false; }
      if (!emailRe.test(email)) { setError(emailId, 'Valid email required'); ok = false; }
      if (type !== 'github' && type !== 'url') { setError(typeId, 'Choose one'); ok = false; }
      if (!link) { setError(linkId, 'A link is required'); ok = false; }
      if (!desc) { setError(descId, 'Required'); ok = false; }

      if (!ok) return;

      if (!SB_READY) { setError(descId, 'Submissions are temporarily unavailable.'); return; }

      var btn = submitForm.querySelector('.btn-submit');
      var btnText = btn.querySelector('.btn-text');
      btn.disabled = true;
      btnText.textContent = 'Submitting…';

      var payload = {
        title: title,
        author_name: authorName,
        author_email: email,
        share_type: type,
        link: link,
        thumbnail_url: thumb || null,
        description: desc,
        status: 'pending'
      };

      fetch(SB_URL + '/rest/v1/submissions', {
        method: 'POST',
        headers: sbHeaders({ 'Content-Type': 'application/json', 'Prefer': 'return=minimal' }),
        body: JSON.stringify(payload)
      })
        .then(function (r) {
          if (!r.ok) return r.text().then(function (t) { throw new Error(t || 'Submission failed'); });
        })
        .then(function () {
          var successId = formId.replace('Form', '') + '-Success';
          var successTextId = formId.replace('Form', '') + '-SuccessText';
          $('#' + successTextId).textContent = 'Thanks! Your game is in the review queue.';
          $('#' + successId).classList.add('visible');
          submitForm.reset();
          syncTypeFields();
          setTimeout(function () {
            $('#' + successId).classList.remove('visible');
            closeSubmit();
          }, 2600);
        })
        .catch(function () {
          setError(descId, 'Something went wrong. Please try again.');
        })
        .finally(function () {
          btn.disabled = false;
          btnText.textContent = 'Submit for review';
        });
    });
  }

  // Setup both submit modals
  setupSubmitModal('submitModal', 'submitForm', 'openSubmit', 'submit');
  setupSubmitModal('submitModal2', 'submitForm2', 'openSubmit2', 'submit2');

  // Footer submit links
  var footerSubmit2 = document.querySelector('.footerSubmit2');
  if (footerSubmit2) {
    footerSubmit2.addEventListener('click', function() {
      var openBtn = $('#openSubmit2');
      if (openBtn) setTimeout(function() { openBtn.click(); }, 50);
    });
  }

  /* ---------- Newsletter (Kit) ---------- */
  var nForm = $('#newsletterForm');
  if (nForm) {
    var nInput = $('#n-email');
    var nError = $('#n-email-error');
    var nSuccess = $('#newsletterSuccess');

    // Show the "Read past issues" link if an archive URL is configured.
    if (KIT_ARCHIVE) {
      var archiveWrap = $('#newsletterArchive');
      var archiveLink = $('#newsletterArchiveLink');
      if (archiveWrap && archiveLink) {
        archiveLink.href = KIT_ARCHIVE;
        archiveWrap.hidden = false;
      }
    }

    nInput.addEventListener('input', function () {
      nInput.classList.remove('error');
      nError.textContent = '';
    });

    nForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      var email = nInput.value.trim();
      if (!emailRe.test(email)) {
        nInput.classList.add('error');
        nError.textContent = 'Enter a valid email address.';
        return;
      }
      if (!KIT_ACTION) {
        nInput.classList.add('error');
        nError.textContent = 'Newsletter signup is being set up — check back soon.';
        return;
      }

      var btn = nForm.querySelector('button');
      btn.disabled = true;

      var body = new URLSearchParams();
      body.set('email_address', email);

      fetch(KIT_ACTION, {
        method: 'POST',
        headers: { 'Accept': 'application/json' },
        body: body
      })
        .then(function (r) {
          return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, j: j }; });
        })
        .then(function (res) {
          if (!res.ok) throw new Error('Signup failed');
          nForm.hidden = true;
          nSuccess.classList.add('visible');
        })
        .catch(function () {
          nInput.classList.add('error');
          nError.textContent = 'Something went wrong. Try again.';
        })
        .finally(function () { btn.disabled = false; });
    });
  }

  /* ---------- Boot ---------- */
  loadGames();
  loadNextWorkshop();
})();
