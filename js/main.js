'use strict';
const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#navigation');
const navItems = [...document.querySelectorAll('.nav-item')];
const mobileNavigation = window.matchMedia('(max-width: 1100px)');
function setSubmenu(item, open) {
  item.classList.toggle('submenu-open', open);
  item.classList.toggle('submenu-dismissed', !open && !mobileNavigation.matches);
  item.querySelector('.nav-toggle')?.setAttribute('aria-expanded', String(open));
}
function setMenu(open) {
  menuButton?.setAttribute('aria-expanded', String(open));
  navigation?.classList.toggle('open', open);
  navItems.forEach(item => setSubmenu(item, false));
}
menuButton?.addEventListener('click', () => setMenu(menuButton.getAttribute('aria-expanded') !== 'true'));
navItems.forEach(item => {
  const toggle = item.querySelector('.nav-toggle');
  toggle?.addEventListener('click', () => setSubmenu(item, toggle.getAttribute('aria-expanded') !== 'true'));
  item.addEventListener('mouseenter', () => { if (!mobileNavigation.matches) setSubmenu(item, true); });
  item.addEventListener('mouseleave', () => { if (!mobileNavigation.matches && !item.contains(document.activeElement)) setSubmenu(item, false); });
  item.addEventListener('focusin', event => {
    if (!mobileNavigation.matches && event.target === item.querySelector('a')) setSubmenu(item, true);
  });
  item.addEventListener('focusout', event => {
    if (!mobileNavigation.matches && !item.contains(event.relatedTarget)) setSubmenu(item, false);
  });
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  if (mobileNavigation.matches && navigation?.classList.contains('open')) {
    setMenu(false);
    menuButton.focus();
  } else {
    const item = navItems.find(item => item.classList.contains('submenu-open') && item.contains(document.activeElement));
    if (item) {
      setSubmenu(item, false);
      item.querySelector('.nav-toggle').focus();
    }
  }
});
mobileNavigation.addEventListener('change', () => setMenu(false));
// Phones and tablets: the language switch sits next to the Menu button (as on siamoakmont.com and walailaklaw.com).
// The same element moves between the bar and the menu, so the markup stays single and the tools keep working.
const languageItem = document.querySelector('.site-header .lang-item');
const languageHome = languageItem && document.createComment('language switch');
if (languageItem && menuButton) {
  languageItem.before(languageHome);
  const placeLanguage = () => {
    setSubmenu(languageItem, false);
    if (mobileNavigation.matches) menuButton.before(languageItem);
    else languageHome.after(languageItem);
  };
  placeLanguage();
  mobileNavigation.addEventListener('change', placeLanguage);
  document.addEventListener('click', event => {
    if (mobileNavigation.matches && !languageItem.contains(event.target)) setSubmenu(languageItem, false);
  });
  menuButton.addEventListener('click', () => setSubmenu(languageItem, false));
}

// Phones in landscape: the contact button moves from the menu into the header bar, between the language switch and the menu button.
// Back in the menu in portrait and on tablets/desktop (tablets in landscape are taller than 600px).
const landscapePhone = window.matchMedia('(max-width: 1100px) and (orientation: landscape) and (max-height: 600px)');
const headerCta = navigation?.querySelector('.button.small');
if (headerCta && menuButton) {
  const ctaHome = document.createComment('contact button');
  headerCta.before(ctaHome);
  const placeCta = () => {
    const bar = menuButton.parentElement;
    if (landscapePhone.matches) {
      bar.insertBefore(headerCta, menuButton);
      headerCta.classList.add('header-cta');
    } else {
      ctaHome.after(headerCta);
      headerCta.classList.remove('header-cta');
    }
  };
  placeCta();
  landscapePhone.addEventListener('change', placeCta);
  mobileNavigation.addEventListener('change', placeCta);
}

// Add enquiry context only to contact links; general service navigation stays clean.
const inquiryContext = new URLSearchParams(location.search);
const validServices = ['buyer-support','remote-property-oversight','owner-care'];
const pageService = location.pathname.split('/').pop().replace(/\.html$/, '');
// Keep existing form values compatible with all translated forms.
const serviceAliases = {'property-oversight': 'remote-property-oversight', 'property-care': 'owner-care'};
const currentService = serviceAliases[pageService] || pageService;
const selectedService = validServices.includes(currentService) ? currentService : (validServices.includes(inquiryContext.get('service')) ? inquiryContext.get('service') : null);
const cityNames = {
  pattaya: 'Pattaya', rayong: 'Rayong', chonburi: 'Chonburi', bangkok: 'Bangkok',
  nonthaburi: 'Nonthaburi', phuket: 'Phuket', 'hua-hin': 'Hua Hin',
  'chiang-mai': 'Chiang Mai', 'koh-samui': 'Koh Samui'
};
// Only the supported cities are accepted from the URL ("Koh Samui", "koh-samui" and "KOH SAMUI" all match);
// anything else is dropped rather than copied into contact links, the form or later analytics hits.
function supportedCity(value) {
  const key = String(value || '').trim().toLowerCase().replace(/[\s_]+/g, '-');
  return Object.prototype.hasOwnProperty.call(cityNames, key) ? cityNames[key] : null;
}
const queryCity = supportedCity(inquiryContext.get('location'));
const queryService = validServices.includes(inquiryContext.get('service')) ? inquiryContext.get('service') : null;
// Unsupported ?location= values are already removed from the address by the inline bw:url-clean script in each
// page head, before Google Tag Manager loads. Do not rewrite the URL here: this deferred script runs after GA4,
// whose history-change tracking would count a late replaceState as a second page view.
const cityPage = location.pathname.match(/\/locations\/([^/]+?)(?:\.html)?\/?$/);
// The city currently being viewed takes precedence over an earlier query value.
const selectedCity = (cityPage && cityNames[cityPage[1]]) || queryCity;
document.querySelectorAll('a[href]').forEach(link => {
  const target = new URL(link.getAttribute('href'), location.href);
  if (target.origin !== location.origin) return;
  const isContact = /\/contact(?:\.html)?$/.test(target.pathname);
  const targetService = target.pathname.split('/').pop().replace(/\.html$/, '');
  const isService = validServices.includes(targetService) || Boolean(serviceAliases[targetService]);
  if (isService) {
    target.searchParams.delete('location');
    target.searchParams.delete('service');
    link.setAttribute('href', target.pathname + target.search + target.hash);
  }
  if (!isContact) return;
  if (!target.searchParams.has('location') && selectedCity) target.searchParams.set('location', selectedCity);
  if (!target.searchParams.has('service') && validServices.includes(selectedService)) target.searchParams.set('service', selectedService);
  if (target.search) link.setAttribute('href', target.pathname + target.search + target.hash);
});
const form = document.querySelector('#inquiry-form');
if (form) {
  const button = form.querySelector('button[type="submit"]');
  let sending = false;
  button.disabled = !form.elements.access_key?.value || !form.dataset.endpoint;
  if (queryService) form.elements.stage.value = queryService;
  if (queryCity && form.elements.location && !form.elements.location.value) form.elements.location.value = queryCity;
  const status = document.querySelector('#form-status');
  const fields = [...form.querySelectorAll('.field input, .field select, .field textarea')];
  function clearError(field) {
    field.removeAttribute('aria-invalid');
    document.querySelector('#' + field.id + '-error')?.remove();
    const descriptions = (field.getAttribute('aria-describedby') || '').split(' ').filter(id => id && id !== field.id + '-error');
    if (descriptions.length) field.setAttribute('aria-describedby', descriptions.join(' '));
    else field.removeAttribute('aria-describedby');
  }
  fields.forEach(field => field.addEventListener('input', () => clearError(field)));
  function announce(message, state = '') {
    status.className = 'form-status ' + state;
    status.textContent = message;
    status.focus();
  }
  // Status and validation copy lives on the form as data-msg-* attributes so each language
  // page supplies its own text; English defaults below only guard a missing attribute.
  const msg = Object.assign({
    msgBotcheck: 'Unable to send this inquiry. Please reload the page and try again.',
    msgRequired: 'Please complete this field.',
    msgEmail: 'Enter a valid email address.',
    msgUrl: 'Enter a full link beginning with https:// or http://.',
    msgGeneric: 'Please check this value.',
    msgUrlScheme: 'Use a link beginning with https:// or http://.',
    msgHighlighted: 'Please check the highlighted fields. Nothing has been sent.',
    msgUnavailable: 'Inquiry delivery is unavailable. Nothing has been sent.',
    msgSending: 'Sending your inquiry…',
    msgSuccess: 'Thank you for getting in touch. Your inquiry has been sent. We’ll review the details and reply by email.',
    msgError: 'We couldn’t confirm that your inquiry was sent. Your details are still here. Please try again.'
  }, form.dataset);
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (sending) return;
    if (form.elements.botcheck.checked) {
      announce(msg.msgBotcheck, 'error');
      return;
    }
    const invalid = [];
    fields.forEach(field => {
      clearError(field);
      if (field.type !== 'date') field.value = field.value.trim();
      let message = '';
      if (!field.validity.valid) message = field.validity.valueMissing ? msg.msgRequired : field.type === 'email' ? msg.msgEmail : field.type === 'url' ? msg.msgUrl : msg.msgGeneric;
      if (field.name === 'listingUrl' && field.value && !/^https?:\/\//i.test(field.value)) message = msg.msgUrlScheme;
      if (message) {
        invalid.push(field);
        field.setAttribute('aria-invalid', 'true');
        const error = document.createElement('span');
        error.id = field.id + '-error';
        error.className = 'field-error';
        error.textContent = message;
        field.after(error);
        field.setAttribute('aria-describedby', [field.getAttribute('aria-describedby'), error.id].filter(Boolean).join(' '));
      }
    });
    if (invalid.length) {
      status.className = 'form-status error';
      status.textContent = msg.msgHighlighted;
      invalid[0].focus();
      return;
    }
    // Web3Forms access keys are intended for public, client-side forms.
    const endpoint = form.dataset.endpoint;
    if (!endpoint) {
      announce(msg.msgUnavailable, 'error');
      return;
    }
    sending = true;
    const payload = Object.fromEntries(new FormData(form));
    button.disabled = true;
    form.setAttribute('aria-busy', 'true');
    announce(msg.msgSending);
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    try {
      const response = await fetch(endpoint, {method:'POST', headers:{'Content-Type':'application/json', 'Accept':'application/json'}, body:JSON.stringify(payload), signal:controller.signal, credentials:'omit'});
      const result = await response.json();
      // Require the provider’s documented success flag as well as a successful HTTP response.
      if (!response.ok || result.success !== true) throw new Error('Unconfirmed delivery');
      announce(msg.msgSuccess, 'success');
      window.dataLayer = window.dataLayer || [];
      // Analytics receives only an approved category, never what the visitor typed.
      window.dataLayer.push({
        event: 'generate_lead',
        lead_service: /^[a-z-]{1,40}$/.test(payload.stage || '') ? payload.stage : 'other',
        lead_location: leadLocationCategory(payload.location),
      });
      // Preserve any edits made while the earlier submission was in flight.
      if (JSON.stringify(Object.fromEntries(new FormData(form))) === JSON.stringify(payload)) form.reset();
    } catch {
      announce(msg.msgError, 'error');
    } finally {
      clearTimeout(timeout);
      sending = false;
      button.disabled = false;
      form.removeAttribute('aria-busy');
    }
  });
}

// Maps the free-text enquiry location to an approved analytics category (the enquiry keeps the full text).
const LEAD_LOCATIONS = [
  ['bangkok', ['bangkok', 'krungthep', 'bkk', 'กรุงเทพ']],
  ['pattaya', ['pattaya', 'pataya', 'พัทยา']],
  ['chonburi', ['chonburi', 'ชลบุรี']],
  ['phuket', ['phuket', 'puket', 'ภูเก็ต']],
  ['koh-samui', ['samui', 'สมุย']],
  ['hua-hin', ['huahin', 'หัวหิน']],
  ['chiang-mai', ['chiangmai', 'เชียงใหม่']],
  ['rayong', ['rayong', 'ระยอง']],
  ['nonthaburi', ['nonthaburi', 'nontaburi', 'นนทบุรี']],
];
function leadLocationCategory(value) {
  const text = String(value || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\s.,'’-]/g, '');
  if (!text) return 'unknown';
  const match = LEAD_LOCATIONS.find(([, names]) => names.some(name => text.includes(name)));
  return match ? match[0] : 'other';
}

// Which channel floats (WhatsApp or LINE) is set per language in each page's markup.
const backToTop = document.querySelector('#back-to-top');
if (backToTop) {
  const updateBackToTop = () => { backToTop.hidden = window.scrollY < 500; };
  window.addEventListener('scroll', updateBackToTop, { passive: true });
  updateBackToTop();
  backToTop.addEventListener('click', () => {
    const target = document.querySelector('.site-header .wordmark');
    target?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  });
}


// Illustrative property concerns, not quotations from client inquiries.
const propertyTicker = document.querySelector('.property-ticker');
if (propertyTicker) {
  const windowElement = propertyTicker.querySelector('.ticker-window');
  const track = propertyTicker.querySelector('.ticker-track');
  const phrases = propertyTicker.querySelector('.ticker-phrases');
  const toggle = propertyTicker.querySelector('.ticker-toggle');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const copy = phrases.cloneNode(true);
  copy.classList.add('ticker-copy');
  copy.setAttribute('aria-hidden', 'true');
  copy.querySelectorAll('a').forEach((link) => { link.tabIndex = -1; });
  let paused = false;
  const updateMotion = () => {
    copy.remove();
    propertyTicker.classList.toggle('is-moving', !reducedMotion.matches);
    toggle.hidden = reducedMotion.matches;
    if (!reducedMotion.matches) {
      track.append(copy);
      windowElement.scrollLeft = 0;
    }
  };
  const updateSpeed = () => {
    propertyTicker.style.setProperty('--ticker-duration', `${phrases.getBoundingClientRect().width / 28}s`);
  };
  // The pause/resume labels are supplied per language via data attributes on the button,
  // with its initial aria-label (the pause state) as the fallback.
  const pauseLabel = toggle.dataset.labelPause || toggle.getAttribute('aria-label');
  const resumeLabel = toggle.dataset.labelResume || pauseLabel;
  toggle.addEventListener('click', () => {
    paused = !paused;
    propertyTicker.classList.toggle('is-paused', paused);
    toggle.setAttribute('aria-pressed', String(paused));
    toggle.setAttribute('aria-label', paused ? resumeLabel : pauseLabel);
    toggle.firstElementChild.textContent = paused ? '▶' : 'Ⅱ';
  });
  reducedMotion.addEventListener('change', updateMotion);
  new ResizeObserver(updateSpeed).observe(phrases);
  updateSpeed();
  updateMotion();
}

// Step cards fade up one after another as they scroll into view.
(() => {
  if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const cards = document.querySelectorAll('.process-steps>li, .qa-card, .pillar, .ab-card, .ab-checks-row li');
  const seen = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      seen.unobserve(el);
      el.classList.add('in');
      setTimeout(() => { el.classList.remove('js-reveal', 'in'); el.style.transitionDelay = ''; }, 1400);
    });
  }, { threshold: 0.12 });
  cards.forEach((el) => {
    el.style.transitionDelay = `${([...el.parentElement.children].indexOf(el) % 4) * 90}ms`;
    el.classList.add('js-reveal');
    seen.observe(el);
  });
})();

// Track WhatsApp/LINE/phone/email CTA clicks to GTM/GA4.
document.addEventListener('click', (event) => {
  const link = event.target.closest('a[href]');
  if (!link) return;
  const href = link.getAttribute('href');
  let method = null;
  if (href.indexOf('wa.me') !== -1 || href.indexOf('api.whatsapp.com') !== -1) method = 'whatsapp';
  else if (href.indexOf('line.me') !== -1) method = 'line';
  else if (href.indexOf('tel:') === 0) method = 'phone';
  else if (href.indexOf('mailto:') === 0) method = 'email';
  if (!method) return;

  const wrap = link.closest('.contact-channels');
  let location = 'body';
  if (wrap) {
    if (wrap.classList.contains('header-channels')) location = 'header';
    else if (wrap.classList.contains('closing-channels')) location = 'closing';
    else if (wrap.classList.contains('footer-channels')) location = 'footer';
  } else if (link.classList.contains('sticky-whatsapp') || link.classList.contains('sticky-line')) {
    location = 'sticky';
  }

  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({
    event: method + '_click',
    link_location: location,
    link_url: href,
  });
});

// The On This Page bar stays under the header and marks the part being read.
const jumpBar = document.querySelector('.jump-links');
if (jumpBar) {
  const header = document.querySelector('.site-header');
  const row = jumpBar.querySelector('.container');
  const parts = [...jumpBar.querySelectorAll('a[href*="#"]')]
    .map((link) => ({ link, target: document.getElementById(link.hash.slice(1)) }))
    .filter((part) => part.target);
  let current = null;
  const mark = () => {
    const line = jumpBar.getBoundingClientRect().bottom + 40;
    let next = null;
    let best = -Infinity;
    // Nothing is marked until the bar has reached the header.
    const stuck = !header || jumpBar.getBoundingClientRect().top <= header.offsetHeight + 20;
    if (stuck) parts.forEach((part) => {
      const { top } = part.target.getBoundingClientRect();
      if (top <= line && top > best) { best = top; next = part; }
    });
    if (next === current) return;
    current?.link.removeAttribute('aria-current');
    current = next;
    if (!current) return;
    current.link.setAttribute('aria-current', 'true');
    // Moves only the bar sideways, never the page.
    row.scrollLeft = current.link.offsetLeft - row.offsetLeft - (row.clientWidth - current.link.offsetWidth) / 2;
  };
  const measure = () => {
    document.documentElement.style.setProperty('--header-height', `${header.offsetHeight}px`);
    mark();
  };
  if (header) new ResizeObserver(measure).observe(header);
  window.addEventListener('scroll', mark, { passive: true });
  measure();
}
