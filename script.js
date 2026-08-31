/* =========================================================
   BEAUTY OF BANGLADESH — SCRIPT.JS
   Vanilla JS only. Organized by feature.
   Shared across the landing page and individual article pages,
   so every block guards against elements that don't exist on
   every page.
   ========================================================= */

document.addEventListener('DOMContentLoaded', function () {

  /* ---------------------------------------------------------
     1. STICKY NAVBAR ON SCROLL
  --------------------------------------------------------- */
  const navbar = document.getElementById('navbar');

  function handleNavbarScroll() {
    if (!navbar) return;
    if (window.scrollY > 40) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }
  window.addEventListener('scroll', handleNavbarScroll);
  handleNavbarScroll();

  /* ---------------------------------------------------------
     2. MOBILE HAMBURGER MENU
  --------------------------------------------------------- */
  const hamburger = document.getElementById('hamburger');
  const navLinksContainer = document.getElementById('navLinks');

  if (hamburger && navLinksContainer) {
    hamburger.addEventListener('click', function () {
      const isOpen = navLinksContainer.classList.toggle('open');
      hamburger.classList.toggle('open', isOpen);
      hamburger.setAttribute('aria-expanded', isOpen);
    });

    // Close mobile menu when a link is clicked
    navLinksContainer.querySelectorAll('.nav-link').forEach(function (link) {
      link.addEventListener('click', function () {
        navLinksContainer.classList.remove('open');
        hamburger.classList.remove('open');
        hamburger.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ---------------------------------------------------------
     3. DARK MODE TOGGLE + LOCALSTORAGE
  --------------------------------------------------------- */
  const darkModeToggle = document.getElementById('darkModeToggle');
  const themeIcon = document.getElementById('themeIcon');
  const SUN_PATH = 'M12 4V2M12 22v-2M4.93 4.93 3.5 3.5M20.5 20.5l-1.43-1.43M4 12H2m20 0h-2M4.93 19.07 3.5 20.5M20.5 3.5l-1.43 1.43M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10Z';
  const MOON_PATH = 'M12 3a9 9 0 1 0 9 9c0-.46-.04-.92-.1-1.36a5.389 5.389 0 0 1-4.4 2.26 5.403 5.403 0 0 1-3.14-9.8c-.44-.06-.9-.1-1.36-.1z';

  function applyTheme(isDark) {
    document.body.classList.toggle('dark-mode', isDark);
    if (themeIcon) {
      themeIcon.setAttribute('d', isDark ? SUN_PATH : MOON_PATH);
      themeIcon.setAttribute('fill', isDark ? 'currentColor' : 'none');
    }
  }

  // Restore saved preference on load
  const savedTheme = localStorage.getItem('bob-theme');
  applyTheme(savedTheme === 'dark');

  if (darkModeToggle) {
    darkModeToggle.addEventListener('click', function () {
      const isDark = !document.body.classList.contains('dark-mode');
      applyTheme(isDark);
      localStorage.setItem('bob-theme', isDark ? 'dark' : 'light');
    });
  }

  /* ---------------------------------------------------------
     4. DESTINATION CATEGORY FILTER
  --------------------------------------------------------- */
  const filterButtons = document.querySelectorAll('.filter-btn');
  const destinationCards = document.querySelectorAll('.destination-card');
  const noDestinationsMsg = document.getElementById('noDestinations');

  filterButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      filterButtons.forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');

      const filter = btn.getAttribute('data-filter');
      let visibleCount = 0;

      destinationCards.forEach(function (card) {
        const categories = card.getAttribute('data-category') || '';
        const matches = filter === 'all' || categories.split(' ').indexOf(filter) !== -1;

        if (matches) {
          card.classList.remove('hidden-card');
          visibleCount++;
        } else {
          card.classList.add('hidden-card');
        }
      });

      if (noDestinationsMsg) noDestinationsMsg.hidden = visibleCount !== 0;
    });
  });

  /* ---------------------------------------------------------
     5. SEARCH FUNCTIONALITY (modal + overlay)
  --------------------------------------------------------- */
  const searchToggle = document.getElementById('searchToggle');
  const searchOverlay = document.getElementById('searchOverlay');
  const searchClose = document.getElementById('searchClose');
  const searchInput = document.getElementById('searchInput');
  const searchResults = document.getElementById('searchResults');

  // Build a simple searchable index from headings already on the page
  function buildSearchIndex() {
    const index = [];
    document.querySelectorAll('[id] h2, .card h3, .tip-card h3').forEach(function (el) {
      const card = el.closest('section, article, div');
      const sectionEl = el.closest('section[id]');
      const targetId = sectionEl ? sectionEl.id : '';
      index.push({
        title: el.textContent.trim(),
        target: targetId,
        context: card ? card.querySelector('p') ? card.querySelector('p').textContent.trim() : '' : ''
      });
    });
    return index;
  }

  if (searchToggle && searchOverlay && searchClose && searchInput && searchResults) {
    const searchIndex = buildSearchIndex();

    function openSearch() {
      searchOverlay.classList.add('open');
      setTimeout(function () { searchInput.focus(); }, 150);
    }
    function closeSearch() {
      searchOverlay.classList.remove('open');
      searchInput.value = '';
      searchResults.innerHTML = '';
    }

    searchToggle.addEventListener('click', openSearch);
    searchClose.addEventListener('click', closeSearch);
    searchOverlay.addEventListener('click', function (e) {
      if (e.target === searchOverlay) closeSearch();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeSearch();
    });

    searchInput.addEventListener('input', function () {
      const query = searchInput.value.trim().toLowerCase();
      searchResults.innerHTML = '';

      if (query.length === 0) return;

      const matches = searchIndex.filter(function (item) {
        return item.title.toLowerCase().indexOf(query) !== -1 ||
               item.context.toLowerCase().indexOf(query) !== -1;
      });

      if (matches.length === 0) {
        searchResults.innerHTML = '<p class="search-empty">No results found. Try a different keyword like "beach", "biryani" or "Sylhet".</p>';
        return;
      }

      matches.slice(0, 8).forEach(function (item) {
        const a = document.createElement('a');
        a.href = item.target ? '#' + item.target : '#';
        a.textContent = item.title;
        a.addEventListener('click', closeSearch);
        searchResults.appendChild(a);
      });
    });
  }

  /* ---------------------------------------------------------
     6. "READ MORE / DISCOVER / READ ARTICLE" STORY BUTTONS
     Buttons without a real destination page fall back to a
     friendly acknowledgement — there's no backend.
  --------------------------------------------------------- */
  document.querySelectorAll('[data-story]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      const card = btn.closest('article');
      const heading = card ? card.querySelector('h3') : null;
      if (heading) {
        // simple, friendly acknowledgement without a backend
        btn.textContent = 'Opening story…';
        setTimeout(function () {
          btn.textContent = btn.getAttribute('data-original-text') || btn.textContent.replace('Opening story…', 'Read More →');
        }, 900);
      }
    });
  });

  /* ---------------------------------------------------------
     7. NEWSLETTER FORM VALIDATION
  --------------------------------------------------------- */
  const newsletterForm = document.getElementById('newsletterForm');
  const newsletterEmail = document.getElementById('newsletterEmail');
  const newsletterMessage = document.getElementById('newsletterMessage');

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  if (newsletterForm && newsletterEmail && newsletterMessage) {
    newsletterForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const value = newsletterEmail.value.trim();

      if (value === '' || !isValidEmail(value)) {
        newsletterMessage.textContent = 'Please enter a valid email address.';
        newsletterMessage.className = 'form-message error';
        return;
      }

      newsletterMessage.textContent = 'Thank you for subscribing!';
      newsletterMessage.className = 'form-message success';
      newsletterForm.reset();
    });
  }

  /* ---------------------------------------------------------
     8. CONTACT FORM VALIDATION
  --------------------------------------------------------- */
  const contactForm = document.getElementById('contactForm');
  const contactFormMessage = document.getElementById('contactFormMessage');

  if (contactForm && contactFormMessage) {
    const fields = {
      name: { input: document.getElementById('contactName'), error: document.getElementById('errName') },
      email: { input: document.getElementById('contactEmail'), error: document.getElementById('errEmail') },
      subject: { input: document.getElementById('contactSubject'), error: document.getElementById('errSubject') },
      message: { input: document.getElementById('contactMessage'), error: document.getElementById('errMessage') }
    };

    function validateContactForm() {
      let isValid = true;

      if (fields.name.input.value.trim() === '') {
        fields.name.error.textContent = 'Please enter your name.';
        isValid = false;
      } else {
        fields.name.error.textContent = '';
      }

      if (fields.email.input.value.trim() === '' || !isValidEmail(fields.email.input.value.trim())) {
        fields.email.error.textContent = 'Please enter a valid email.';
        isValid = false;
      } else {
        fields.email.error.textContent = '';
      }

      if (fields.subject.input.value.trim() === '') {
        fields.subject.error.textContent = 'Please add a subject.';
        isValid = false;
      } else {
        fields.subject.error.textContent = '';
      }

      if (fields.message.input.value.trim().length < 10) {
        fields.message.error.textContent = 'Message should be at least 10 characters.';
        isValid = false;
      } else {
        fields.message.error.textContent = '';
      }

      return isValid;
    }

    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();

      if (!validateContactForm()) {
        contactFormMessage.textContent = 'Please fix the errors above.';
        contactFormMessage.className = 'form-message error';
        return;
      }

      contactFormMessage.textContent = 'Thank you! Your message has been sent.';
      contactFormMessage.className = 'form-message success';
      contactForm.reset();
    });
  }

  /* ---------------------------------------------------------
     9. SCROLL-TO-TOP BUTTON
  --------------------------------------------------------- */
  const scrollTopBtn = document.getElementById('scrollTopBtn');

  if (scrollTopBtn) {
    window.addEventListener('scroll', function () {
      scrollTopBtn.classList.toggle('visible', window.scrollY > 500);
    });

    scrollTopBtn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ---------------------------------------------------------
     10. SCROLL REVEAL ANIMATIONS
  --------------------------------------------------------- */
  const revealElements = document.querySelectorAll('.reveal');

  const revealObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  revealElements.forEach(function (el) { revealObserver.observe(el); });

  /* ---------------------------------------------------------
     11. ACTIVE NAVIGATION LINK WHILE SCROLLING
  --------------------------------------------------------- */
  const sections = document.querySelectorAll('main section[id], .hero[id]');
  const navAnchorLinks = document.querySelectorAll('.nav-link');

  if (sections.length && navAnchorLinks.length) {
    const activeLinkObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute('id');
          navAnchorLinks.forEach(function (link) {
            link.classList.toggle('active-link', link.getAttribute('href') === '#' + id);
          });
        }
      });
    }, { rootMargin: '-40% 0px -50% 0px', threshold: 0 });

    sections.forEach(function (section) { activeLinkObserver.observe(section); });
  }

  /* ---------------------------------------------------------
     12. SMOOTH SCROLL FOR ALL ANCHOR LINKS
     (native CSS scroll-behavior handles most cases; this
     ensures fixed-navbar offset is respected)
  --------------------------------------------------------- */
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId.length <= 1) return;
      const targetEl = document.querySelector(targetId);
      if (!targetEl || !navbar) return;

      e.preventDefault();
      const navHeight = navbar.offsetHeight;
      const targetPosition = targetEl.getBoundingClientRect().top + window.scrollY - navHeight + 1;

      window.scrollTo({ top: targetPosition, behavior: 'smooth' });
    });
  });

});
