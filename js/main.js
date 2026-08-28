/* HomeKinds — interactions & animations */
(() => {
  'use strict';

  /* ---------- page loader ---------- */
  const loader = document.getElementById('loader');
  const hideLoader = () => {
    if (!loader) return;
    loader.classList.add('done');
    setTimeout(() => loader.remove(), 750);
  };
  if (document.readyState === 'complete') hideLoader();
  else window.addEventListener('load', hideLoader);
  setTimeout(hideLoader, 3500); // safety net

  /* ---------- sticky header shadow ---------- */
  const header = document.getElementById('header');
  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      header.classList.toggle('scrolled', window.scrollY > 8);
      ticking = false;
    });
  };
  // /business has no sticky header; without this guard onScroll() would throw
  // and take every block below it (including the call-back modal) down with it.
  if (header) {
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---------- full-page mobile menu (with focus trap) ---------- */
  const menuBtn = document.getElementById('menuBtn');
  const overlay = document.getElementById('menuOverlay');
  const menuClose = document.getElementById('menuClose');
  const FOCUSABLE = 'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])';
  let lastFocused = null;

  const setMenu = (open) => {
    if (!overlay) return;
    overlay.classList.toggle('open', open);
    overlay.setAttribute('aria-hidden', String(!open));
    document.body.classList.toggle('menu-open', open);
    menuBtn?.setAttribute('aria-expanded', String(open));
    // Keep the closed overlay out of the tab order entirely.
    overlay.querySelectorAll(FOCUSABLE).forEach((el) => {
      if (open) el.removeAttribute('tabindex');
      else el.setAttribute('tabindex', '-1');
    });
    if (open) {
      lastFocused = document.activeElement;
      menuClose?.focus();
    } else if (lastFocused) {
      lastFocused.focus();
      lastFocused = null;
    }
  };

  menuBtn?.addEventListener('click', () => setMenu(true));
  menuClose?.addEventListener('click', () => setMenu(false));
  overlay?.querySelectorAll('.menu-links a').forEach((a) =>
    a.addEventListener('click', () => setMenu(false))
  );
  setMenu(false); // initialise aria-expanded + tabindex state

  overlay?.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab' || !overlay.classList.contains('open')) return;
    const items = [...overlay.querySelectorAll(FOCUSABLE)].filter((el) => el.offsetParent !== null);
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  });

  /* ==========================================================================
     Header search overlay (every page)
     ========================================================================== */
  const searchBtn = document.getElementById('searchBtn');
  const searchOverlay = document.getElementById('searchOverlay');
  if (searchBtn && searchOverlay) {
    const input = document.getElementById('so-q');
    const closeBtn = document.getElementById('searchClose');
    const resultsEl = document.getElementById('soResults');
    const chipsEl = document.getElementById('soChips');
    const hintEl = document.getElementById('soHint');
    const emptyEl = document.getElementById('soEmpty');
    const allEl = document.getElementById('soAll');
    const TYPE = { pg: 'PG', hostel: 'Hostel', apartment: 'Apartment' };
    let searchLastFocused = null;

    /* popular-location chips, built from the shared dataset */
    const areas = [...new Set((window.HOMEKINDS_STAYS || []).map((s) => s.area))].sort();
    chipsEl.innerHTML = areas
      .map((a) => `<a class="so-chip" href="listing.html?area=${encodeURIComponent(a)}">${a}</a>`)
      .join('');

    const escapeHtml = (s) =>
      s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

    const highlight = (text, words) => {
      let out = escapeHtml(text);
      words.forEach((w) => {
        if (!w) return;
        out = out.replace(new RegExp(`(${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi'), '<mark>$1</mark>');
      });
      return out;
    };

    const render = () => {
      const q = input.value.trim();
      const words = q.toLowerCase().split(/\s+/).filter(Boolean);
      const showBrowse = words.length === 0;

      hintEl.textContent = showBrowse ? 'Popular locations' : 'Matching stays';
      chipsEl.hidden = !showBrowse;
      resultsEl.hidden = showBrowse;
      emptyEl.hidden = true;
      allEl.hidden = true;
      input.setAttribute('aria-expanded', String(!showBrowse));

      if (showBrowse) {
        resultsEl.innerHTML = '';
        return;
      }

      const hits = (window.HOMEKINDS_STAYS || []).filter((s) => {
        const hay = `${s.name} ${s.locality} ${s.area} ${TYPE[s.type]}`.toLowerCase();
        return words.every((w) => hay.includes(w));
      });

      resultsEl.innerHTML = hits
        .slice(0, 6)
        .map(
          (s) => `<li><a class="so-row" href="details.html?stay=${s.slug}">
        <img src="${s.img}" alt="" width="54" height="54" loading="lazy" />
        <span><span class="so-name">${highlight(s.name, words)}</span>
        <span class="so-meta">${highlight(s.locality, words)} &middot; ${TYPE[s.type]}</span></span>
        <span class="so-price">₹${s.price.toLocaleString('en-IN')}</span></a></li>`
        )
        .join('');

      if (!hits.length) {
        emptyEl.hidden = false;
      } else if (hits.length > 6) {
        allEl.hidden = false;
        allEl.href = `listing.html?q=${encodeURIComponent(q)}`;
        allEl.textContent = `See all ${hits.length} matching stays`;
      }
    };

    const setSearch = (open) => {
      searchOverlay.classList.toggle('open', open);
      searchOverlay.setAttribute('aria-hidden', String(!open));
      document.body.classList.toggle('search-open', open);
      searchBtn.setAttribute('aria-expanded', String(open));
      searchOverlay.querySelectorAll(FOCUSABLE).forEach((el) => {
        if (open) el.removeAttribute('tabindex');
        else el.setAttribute('tabindex', '-1');
      });
      if (open) {
        const from = document.activeElement;
        searchLastFocused = from && from !== document.body ? from : searchBtn;
        render();
        setTimeout(() => input.focus(), 60);
      } else if (searchLastFocused) {
        searchLastFocused.focus();
        searchLastFocused = null;
      }
    };

    searchBtn.addEventListener('click', () => setSearch(true));
    closeBtn.addEventListener('click', () => setSearch(false));
    // click the dim backdrop to dismiss
    searchOverlay.addEventListener('click', (e) => {
      if (!e.target.closest('.so-panel')) setSearch(false);
    });

    let soDebounce;
    input.addEventListener('input', () => {
      clearTimeout(soDebounce);
      soDebounce = setTimeout(render, 140);
    });

    /* keyboard: arrows walk the results, Enter follows the highlighted one */
    input.addEventListener('keydown', (e) => {
      const rows = [...resultsEl.querySelectorAll('.so-row')];
      if (!rows.length) return;
      const current = rows.findIndex((r) => r.classList.contains('active'));
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        const next =
          e.key === 'ArrowDown'
            ? (current + 1) % rows.length
            : (current <= 0 ? rows.length : current) - 1;
        rows.forEach((r) => r.classList.remove('active'));
        rows[next].classList.add('active');
        rows[next].scrollIntoView?.({ block: 'nearest' });
      } else if (e.key === 'Enter' && current > -1) {
        e.preventDefault();
        rows[current].click();
      }
    });

    searchOverlay.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        setSearch(false);
        return;
      }
      if (e.key !== 'Tab') return;
      const items = [...searchOverlay.querySelectorAll(FOCUSABLE)].filter((el) => el.offsetParent !== null);
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    });

    // "/" opens search, the way most sites do it
    document.addEventListener('keydown', (e) => {
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || '');
      if (e.key === '/' && !typing && !searchOverlay.classList.contains('open')) {
        e.preventDefault();
        setSearch(true);
      }
    });

    setSearch(false); // initialise aria + tabindex state
  }

  /* ==========================================================================
     "Get a call back" — the form, and the modal that usually wraps it.

     Everything up to the `if (cbOverlay)` guard is shared: /business renders
     this exact form inline on the page, with no overlay around it.
     ========================================================================== */
  const cbForm = document.getElementById('cbForm');
  if (cbForm) {
    const cbOverlay = document.getElementById('cbOverlay'); // absent on /business
    const cbPhone = document.getElementById('cbPhone');
    const cbField = cbPhone.closest('.cb-field');
    const cbError = document.getElementById('cbError');
    const cbFormStep = document.getElementById('cbFormStep');
    const cbDoneStep = document.getElementById('cbDoneStep');
    let cbVariant = 'callback';

    /* ------------------------------------------------------------------
       Where call-back requests go. Paste the access key from web3forms.com
       (free, one field, no account needed beyond confirming your email).
       Until this is filled in, submissions are NOT delivered anywhere.
       ------------------------------------------------------------------ */
    const WEB3FORMS_KEY = '565359f6-0f1f-40c7-8202-f424d24bb329';
    const ENQUIRY_SUBJECT = {
      callback: 'call back request',
      contact: 'enquiry from a listing',
      owner: 'property owner wants to list',
    };

    const showStep = (done) => {
      cbFormStep.hidden = done;
      cbDoneStep.hidden = !done;
    };

    // digits only, and clear the error as soon as it's valid
    cbPhone.addEventListener('input', () => {
      cbPhone.value = cbPhone.value.replace(/\D/g, '').slice(0, 10);
      if (/^[6-9]\d{9}$/.test(cbPhone.value)) {
        cbError.hidden = true;
        cbField.classList.remove('invalid');
      }
    });

    cbForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const phone = cbPhone.value.trim();
      if (!/^[6-9]\d{9}$/.test(phone)) {
        cbError.textContent = 'Please enter a valid 10-digit mobile number.';
        cbError.hidden = false;
        cbField.classList.add('invalid');
        cbPhone.focus();
        return;
      }
      if (cbForm.querySelector('[name="company"]').value) return; // honeypot: bot

      const submitBtn = cbForm.querySelector('.cb-submit');
      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending…';
      cbError.hidden = true;

      try {
        if (!WEB3FORMS_KEY) {
          // Not configured yet — say so loudly here rather than silently dropping it.
          console.warn('[HomeKinds] WEB3FORMS_KEY is empty: this call-back request was NOT delivered.');
        } else {
          const res = await fetch('https://api.web3forms.com/submit', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify({
              access_key: WEB3FORMS_KEY,
              subject: `HomeKinds — ${ENQUIRY_SUBJECT[cbVariant] || 'call back request'}`,
              from_name: 'HomeKinds website',
              phone: `+91 ${phone}`,
              enquiry_type: cbVariant,
              stay: new URLSearchParams(location.search).get('stay') || '—',
              page: location.pathname + location.search,
            }),
          });
          const data = await res.json().catch(() => ({}));
          if (!res.ok || data.success === false) throw new Error(data.message || 'Request failed');
        }
        showStep(true);
        // The modal has a "Done" button to land on; the inline form does not.
        (cbDoneStep.querySelector('[data-cb-dismiss]') || cbDoneStep).focus?.();
      } catch (err) {
        // Never fake a confirmation — offer a route that definitely works.
        cbError.innerHTML =
          'Could not send just now. Please <a href="https://wa.me/917407595036">message us on WhatsApp</a> ' +
          'or call <a href="tel:+917319079291">+91 73190 79291</a>.';
        cbError.hidden = false;
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Request a call back';
      }
    });

    /* ---------- modal plumbing (every page except /business) ---------- */
    if (cbOverlay) {
      const cbCloseBtn = document.getElementById('cbClose');
      const cbTitleEl = cbOverlay.querySelector('[data-cb-title]');
      const cbSubEl = cbOverlay.querySelector('[data-cb-sub]');
      let cbLastFocused = null;

      const COPY = {
        callback: {
          title: 'Get a call back',
          sub: 'Leave your number and our team will call you to help you find the right stay.',
        },
        contact: {
          title: 'Need help choosing or booking? Let’s talk.',
          sub: '',
        },
        owner: {
          title: 'List your property with HomeKinds',
          sub: 'Tell us where your property is and our team will visit, verify and photograph it — free. You only meet tenants we have already screened.',
        },
      };

      const setCb = (open, variant = 'callback') => {
        if (open) {
          cbVariant = variant;
          cbTitleEl.innerHTML = COPY[variant].title;
          cbSubEl.textContent = COPY[variant].sub;
          cbSubEl.hidden = !COPY[variant].sub;
        }
        cbOverlay.classList.toggle('open', open);
        cbOverlay.setAttribute('aria-hidden', String(!open));
        document.body.classList.toggle('cb-open', open);
        cbOverlay.querySelectorAll(FOCUSABLE).forEach((el) => {
          if (open) el.removeAttribute('tabindex');
          else el.setAttribute('tabindex', '-1');
        });
        if (open) {
          const from = document.activeElement;
          cbLastFocused = from && from !== document.body ? from : null;
          showStep(false);
          cbForm.reset();
          cbError.hidden = true;
          cbField.classList.remove('invalid');
          setTimeout(() => cbPhone.focus(), 80);
        } else if (cbLastFocused) {
          cbLastFocused.focus();
          cbLastFocused = null;
        }
      };

      // Delegated so cards cloned at runtime (the "nearby" section) work too.
      document.addEventListener('click', (e) => {
        if (e.target.closest('[data-callback]')) {
          setCb(true, 'callback');
          return;
        }
        const trigger = e.target.closest('[data-contact]');
        if (trigger) {
          setMenu(false); // in case it was opened from the mobile menu
          setCb(true, trigger.dataset.contact || 'contact');
        }
      });
      cbCloseBtn.addEventListener('click', () => setCb(false));
      cbOverlay.querySelector('[data-cb-dismiss]').addEventListener('click', () => setCb(false));
      cbOverlay.addEventListener('click', (e) => {
        if (!e.target.closest('.cb-panel')) setCb(false);
      });

      cbOverlay.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          setCb(false);
          return;
        }
        if (e.key !== 'Tab') return;
        const items = [...cbOverlay.querySelectorAll(FOCUSABLE)].filter((el) => el.offsetParent !== null);
        if (!items.length) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      });

      setCb(false);
    }
  }

  /* ---------- hero search: the button reads "Explore all" until you type ----- */
  const heroField = document.querySelector('.hero-search');
  if (heroField) {
    const heroInput = heroField.querySelector('input[type="search"]');
    const heroBtn = heroField.querySelector('button[type="submit"]');
    if (heroInput && heroBtn) {
      const syncHeroBtn = () => {
        const typing = document.activeElement === heroInput || heroInput.value.trim() !== '';
        heroBtn.textContent = typing ? 'Search' : 'Explore all';
      };
      ['focus', 'blur', 'input'].forEach((ev) => heroInput.addEventListener(ev, syncHeroBtn));
      syncHeroBtn();
    }
  }

  /* ---------- scroll reveal ---------- */
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const reveal = (el) => el.classList.add('revealed');
  const targets = document.querySelectorAll('[data-reveal]');
  let revealObserver = null;
  if (reduced || !('IntersectionObserver' in window)) {
    targets.forEach(reveal);
  } else {
    revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            reveal(e.target);
            revealObserver.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -8% 0px' }
    );
    targets.forEach((el) => revealObserver.observe(el));
  }

  /* ---------- share (details page) ---------- */
  const shareBtn = document.getElementById('shareBtn');
  shareBtn?.addEventListener('click', async () => {
    const data = { title: document.title, url: location.href };
    try {
      if (navigator.share) await navigator.share(data);
      else {
        await navigator.clipboard.writeText(location.href);
        const label = shareBtn.lastChild;
        const prev = label.textContent;
        label.textContent = ' Link copied!';
        setTimeout(() => (label.textContent = prev), 1800);
      }
    } catch (_) { /* user cancelled */ }
  });

  /* ---------- FAQ accordion ---------- */
  document.querySelectorAll('.faq-item').forEach((item) => {
    const btn = item.querySelector('.faq-q');
    btn.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item.open').forEach((o) => {
        o.classList.remove('open');
        o.querySelector('.faq-q').setAttribute('aria-expanded', 'false');
      });
      if (!isOpen) {
        item.classList.add('open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });

  /* ---------- "View all FAQs" ---------- */
  const faqToggle = document.getElementById('faqToggle');
  const faqList = document.querySelector('.faq-list');
  faqToggle?.addEventListener('click', () => {
    const showAll = faqList.classList.toggle('show-all');
    faqToggle.setAttribute('aria-expanded', String(showAll));
    faqToggle.textContent = showAll ? 'Show fewer FAQs' : 'View all FAQs';
    if (!showAll) faqList.scrollIntoView({ block: 'nearest' });
  });

  /* ---------- details page: adapt to ?stay=<slug> ---------- */
  const staySlug = new URLSearchParams(location.search).get('stay');
  const stays = window.HOMEKINDS_STAYS || [];
  if (staySlug && stays.length && document.querySelector('[data-stay-name]')) {
    const stay = stays.find((s) => s.slug === staySlug);
    if (stay) {
      const inr = '₹' + stay.price.toLocaleString('en-IN');
      document.querySelectorAll('[data-stay-name]').forEach((el) => (el.textContent = stay.name));
      document.querySelectorAll('[data-stay-locality]').forEach((el) => (el.textContent = stay.locality));
      document.querySelectorAll('[data-stay-price]').forEach((el) => (el.textContent = inr));
      document.querySelectorAll('[data-stay-nearby]').forEach((el) => (el.textContent = stay.nearby));
      document.title = `${stay.name}, ${stay.area} — HomeKinds`;
    }
  }

  /* ==========================================================================
     Listing page: search + location + sort + filters
     ========================================================================== */
  const grid = document.getElementById('results');
  if (grid) {
    const cards = [...grid.querySelectorAll('[data-stay]')];
    const promo = grid.querySelector('article:not([data-stay])');
    const countEl = document.getElementById('resultCount');
    const pillsEl = document.getElementById('activePills');
    const noResults = document.getElementById('noResults');
    const nearbyEl = document.getElementById('nearby');
    const nearbyGrid = document.getElementById('nearbyGrid');
    const NEARBY_THRESHOLD = 6; // below this many results, suggest more stays
    const searchInput = document.getElementById('q');
    const dropdowns = [...document.querySelectorAll('.fdd')];

    const params = new URLSearchParams(location.search);
    const state = {
      q: (params.get('q') || '').trim(),
      area: params.get('area') || '',
      type: params.get('type') || '',
      gender: params.get('gender') || '',
      budget: params.get('budget') || '',
      sort: params.get('sort') || 'popular',
    };
    if (searchInput) searchInput.value = state.q;

    const AREA_LABEL = (v) => v || 'All of Kolkata';
    const BUDGET_LABEL = {
      '0-1800': 'Under ₹1,800',
      '1800-2400': '₹1,800 – ₹2,400',
      '2400-999999': 'Above ₹2,400',
    };
    const TYPE_LABEL = { pg: 'PG', hostel: 'Hostel', apartment: 'Apartment' };
    const GENDER_LABEL = { girls: 'Girls only', boys: 'Boys only', family: 'Families' };

    const matches = (card) => {
      const d = card.dataset;
      if (state.area && d.area !== state.area) return false;
      if (state.type && d.type !== state.type) return false;
      if (state.gender && d.gender !== state.gender) return false;
      if (state.budget) {
        const [lo, hi] = state.budget.split('-').map(Number);
        const p = Number(d.price);
        if (p < lo || p > hi) return false;
      }
      if (state.q) {
        const hay = `${d.name} ${d.locality} ${d.area} ${d.type} ${d.amenities}`.toLowerCase();
        // every word typed must appear somewhere
        if (!state.q.toLowerCase().split(/\s+/).every((w) => hay.includes(w))) return false;
      }
      return true;
    };

    const sorters = {
      popular: null,
      'price-asc': (a, b) => a.dataset.price - b.dataset.price,
      'price-desc': (a, b) => b.dataset.price - a.dataset.price,
      name: (a, b) => a.dataset.name.localeCompare(b.dataset.name),
    };

    const activeFilters = () => {
      const list = [];
      if (state.q) list.push(['q', `“${state.q}”`]);
      if (state.area) list.push(['area', state.area]);
      if (state.type) list.push(['type', TYPE_LABEL[state.type]]);
      if (state.gender) list.push(['gender', GENDER_LABEL[state.gender]]);
      if (state.budget) list.push(['budget', BUDGET_LABEL[state.budget]]);
      return list;
    };

    const syncUrl = () => {
      const p = new URLSearchParams();
      Object.entries(state).forEach(([k, v]) => {
        if (v && !(k === 'sort' && v === 'popular')) p.set(k, v);
      });
      const qs = p.toString();
      history.replaceState(null, '', qs ? `?${qs}` : location.pathname);
    };

    const apply = () => {
      const visible = cards.filter(matches);

      cards.forEach((c) => {
        c.hidden = !visible.includes(c);
      });

      // sort by reordering the DOM (promo card always stays 6th)
      const sorter = sorters[state.sort];
      const ordered = sorter ? [...visible].sort(sorter) : visible;
      const hidden = cards.filter((c) => c.hidden);
      ordered.forEach((c, i) => {
        grid.appendChild(c);
        if (i === 4 && promo) grid.appendChild(promo);
      });
      if (ordered.length <= 4 && promo) grid.appendChild(promo);
      hidden.forEach((c) => grid.appendChild(c));

      // reveal animation shouldn't hide freshly filtered cards
      ordered.forEach((c) => {
        if (!c.classList.contains('revealed')) {
          if (revealObserver) revealObserver.observe(c);
          if (c.getBoundingClientRect().top < window.innerHeight) reveal(c);
        }
      });

      // count + empty state
      const n = ordered.length;
      if (countEl) {
        countEl.textContent = n
          ? `${n} ${n === 1 ? 'stay' : 'stays'} available`
          : 'No stays found';
      }
      noResults?.classList.toggle('hidden', n > 0);
      if (promo) promo.hidden = n === 0;

      /* A thin result set gets a "more similar stays nearby" row: three of the
         filtered-out stays, closest in price to what is on screen. */
      if (nearbyEl && nearbyGrid) {
        let picks = [];
        if (n === 0) {
          // nothing matched — show a broad selection instead of a dead end
          picks = cards.slice(0, 9);
        } else if (n < NEARBY_THRESHOLD) {
          const avg = ordered.reduce((t, c) => t + Number(c.dataset.price), 0) / n;
          picks = cards
            .filter((c) => !ordered.includes(c))
            .sort((a, b) => Math.abs(a.dataset.price - avg) - Math.abs(b.dataset.price - avg))
            .slice(0, 3);
        }
        nearbyGrid.innerHTML = '';
        picks.forEach((c) => {
          const clone = c.cloneNode(true);
          clone.hidden = false;
          clone.removeAttribute('data-stay'); // stays out of the filtered set
          clone.removeAttribute('data-reveal');
          clone.classList.add('revealed');
          nearbyGrid.appendChild(clone);
        });
        nearbyEl.hidden = picks.length === 0;
      }

      // pills
      if (pillsEl) {
        pillsEl.innerHTML = '';
        activeFilters().forEach(([key, label]) => {
          const pill = document.createElement('span');
          pill.className = 'pill';
          pill.innerHTML =
            `${label}<button type="button" aria-label="Remove filter ${label}">` +
            '<svg viewBox="0 0 256 256" fill="currentColor" class="w-3 h-3" aria-hidden="true"><path d="M205.66,194.34a8,8,0,0,1-11.32,11.32L128,139.31,61.66,205.66a8,8,0,0,1-11.32-11.32L116.69,128,50.34,61.66A8,8,0,0,1,61.66,50.34L128,116.69l66.34-66.35a8,8,0,0,1,11.32,11.32L139.31,128Z"/></svg></button>';
          pill.querySelector('button').addEventListener('click', () => {
            state[key] = '';
            if (key === 'q' && searchInput) searchInput.value = '';
            syncMenus();
            apply();
          });
          pillsEl.appendChild(pill);
        });
      }

      // filter-count badge
      const badge = document.querySelector('[data-filter="more"] [data-count]');
      if (badge) {
        const n2 = ['type', 'gender', 'budget'].filter((k) => state[k]).length;
        badge.textContent = n2 || '';
        badge.classList.toggle('hidden', n2 === 0);
      }

      syncUrl();
    };

    /* --- dropdown plumbing --- */
    /* On phones the menus become bottom drawers. They are moved to <body>
       while open: any ancestor that creates a stacking context (a transform,
       an animation, a z-index) would otherwise trap a position: fixed drawer
       behind the cards, which is exactly what kept happening. */
    const isPhone = () => window.matchMedia('(max-width: 767px)').matches;
    const backdrop = document.createElement('div');
    backdrop.className = 'sheet-backdrop';
    document.body.appendChild(backdrop);

    const toSheet = (dd) => {
      const menu = menuOf(dd);
      if (!menu) return;
      clearTimeout(menu._returnTimer); // reopened before it finished going home
      menu._home = dd;
      if (menu.parentElement !== document.body) document.body.appendChild(menu);
      menu.classList.add('is-sheet');
      void menu.offsetHeight; // flush the starting transform before animating
      menu.classList.add('open');
      backdrop.classList.add('open');
    };

    const fromSheet = () => {
      backdrop.classList.remove('open');
      document.body.querySelectorAll(':scope > .fdd-menu.is-sheet').forEach((menu) => {
        // never pull down a drawer whose dropdown is still open
        if (menu._home?.classList.contains('open')) return;
        menu.classList.remove('open');
        const home = menu._home;
        clearTimeout(menu._returnTimer);
        menu._returnTimer = setTimeout(() => {
          // may have been reopened in the meantime
          if (menu.classList.contains('open')) return;
          menu.classList.remove('is-sheet');
          home?.appendChild(menu);
        }, 350); // after the slide-down
      });
    };

    const syncSheet = () => {
      const anyOpen = dropdowns.some((d) => d.classList.contains('open'));
      document.body.classList.toggle('sheet-open', anyOpen && isPhone());
    };

    const closeAll = (except) => {
      dropdowns.forEach((d) => {
        if (d !== except) {
          d.classList.remove('open');
          d.querySelector('.fdd-btn').setAttribute('aria-expanded', 'false');
        }
      });
      if (!except) fromSheet();
      syncSheet();
    };

    backdrop.addEventListener('click', () => closeAll());
    // a drawer that survives a rotation into desktop would be orphaned
    window.addEventListener('resize', () => {
      if (!isPhone() && document.body.querySelector(':scope > .fdd-menu.is-sheet')) closeAll();
    });

    // a drawer lives on <body> while open, so never assume the menu is a child
    const menuOf = (dd) =>
      dd.querySelector('.fdd-menu') ||
      [...document.body.querySelectorAll(':scope > .fdd-menu')].find((m) => m._home === dd);

    const syncMenus = () => {
      dropdowns.forEach((dd) => {
        const kind = dd.dataset.filter;
        (menuOf(dd)?.querySelectorAll('.fdd-opt') || []).forEach((opt) => {
          const group = opt.dataset.group || kind;
          const on = (state[group] || '') === opt.dataset.value;
          opt.setAttribute('aria-checked', String(on));
          if (on) {
            const label = dd.querySelector('[data-label]');
            if (label && !opt.dataset.group) {
              label.textContent =
                kind === 'area' ? AREA_LABEL(opt.dataset.value) : opt.textContent;
            }
          }
        });
      });
    };

    dropdowns.forEach((dd) => {
      const btn = dd.querySelector('.fdd-btn');
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const open = !dd.classList.contains('open');
        closeAll(dd);
        fromSheet(); // any other drawer goes home first
        dd.classList.toggle('open', open);
        btn.setAttribute('aria-expanded', String(open));
        if (open && isPhone()) toSheet(dd);
        syncSheet();
      });
      dd.querySelector('[data-close-sheet]')?.addEventListener('click', () => closeAll());
      dd.querySelectorAll('.fdd-opt').forEach((opt) => {
        opt.addEventListener('click', () => {
          const group = opt.dataset.group || dd.dataset.filter;
          state[group] = opt.dataset.value;
          if (!opt.dataset.group) closeAll();
          syncMenus();
          apply();
        });
      });
    });

    document.addEventListener('click', (e) => {
      // .fdd-menu is included because a drawer lives outside .fdd while open
      if (!e.target.closest('.fdd, .fdd-menu')) closeAll();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeAll();
    });

    const clearAll = () => {
      Object.assign(state, { q: '', area: '', type: '', gender: '', budget: '' });
      if (searchInput) searchInput.value = '';
      syncMenus();
      apply();
    };
    document.getElementById('clearAll')?.addEventListener('click', clearAll);
    document.getElementById('clearAll2')?.addEventListener('click', clearAll);
    document.getElementById('nearbyAll')?.addEventListener('click', () => {
      clearAll();
      document.getElementById('results')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    // live search without a page reload
    searchInput?.closest('form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      state.q = searchInput.value.trim();
      apply();
    });
    let debounce;
    searchInput?.addEventListener('input', () => {
      clearTimeout(debounce);
      debounce = setTimeout(() => {
        state.q = searchInput.value.trim();
        apply();
      }, 220);
    });

    syncMenus();
    apply();
  }

  /* ---------- Escape closes the mobile menu (after listing handlers) ---------- */
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && overlay?.classList.contains('open')) setMenu(false);
  });
})();
