// EPICTUS website interactions.
// Mobile navigation, theme switching, scroll reveals, and gallery controls.

const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('.main-nav');

function closeNavigation() {
    document.body.classList.remove('nav-open');
    if (menuButton) {
        menuButton.setAttribute('aria-expanded', 'false');
        menuButton.setAttribute('aria-label', 'Open navigation');
    }
}


// Open and close the mobile menu.
if (menuButton && navigation) {
    menuButton.addEventListener('click', () => {
        const isOpen = document.body.classList.toggle('nav-open');
        menuButton.setAttribute('aria-expanded', String(isOpen));
        menuButton.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
    });

    navigation.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', closeNavigation);
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') closeNavigation();
    });

    document.addEventListener('click', (event) => {
        if (!document.body.classList.contains('nav-open')) return;
        if (!navigation.contains(event.target) && !menuButton.contains(event.target)) {
            closeNavigation();
        }
    });
}


// Theme preference is remembered between pages.
const themeButton = document.querySelector('.theme-toggle');
const savedTheme = localStorage.getItem('epictus-theme');

if (savedTheme === 'light') {
    document.body.classList.add('light-mode');
}

function updateThemeButton() {
    if (!themeButton) return;

    const isLight = document.body.classList.contains('light-mode');
    themeButton.querySelector('.theme-icon').textContent = isLight ? '☾' : '☼';
    themeButton.setAttribute('aria-label', isLight ? 'Switch to dark mode' : 'Switch to light mode');
    themeButton.title = isLight ? 'Switch to dark mode' : 'Switch to light mode';
}

updateThemeButton();

if (themeButton) {
    themeButton.addEventListener('click', () => {
        document.body.classList.toggle('light-mode');
        localStorage.setItem(
            'epictus-theme',
            document.body.classList.contains('light-mode') ? 'light' : 'dark'
        );
        updateThemeButton();
    });
}


// Reveal elements as they enter the viewport.
if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                revealObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12 });

    document.querySelectorAll('.reveal').forEach((element) => {
        revealObserver.observe(element);
    });
}


// Update the copyright year automatically.
document.querySelectorAll('.year').forEach((element) => {
    element.textContent = new Date().getFullYear();
});


// Pause the moving image gallery while a visitor focuses or hovers it.
document.querySelectorAll('.visual-marquee').forEach((marquee) => {
    const track = marquee.querySelector('.visual-track');
    if (!track) return;

    marquee.addEventListener('mouseenter', () => {
        track.style.animationPlayState = 'paused';
    });

    marquee.addEventListener('mouseleave', () => {
        track.style.animationPlayState = 'running';
    });

    marquee.addEventListener('focusin', () => {
        track.style.animationPlayState = 'paused';
    });

    marquee.addEventListener('focusout', () => {
        track.style.animationPlayState = 'running';
    });
});


/* EPICTUS enquiry delivery: JSON request using FormSubmit's documented AJAX format. */
document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('enquiry-form');
  if (!form) return;
  const typeSelect = document.getElementById('enquiry-type');
  const replyTo = document.getElementById('enquiry-replyto');
  const feedback = document.getElementById('form-feedback');
  const submitButton = form.querySelector('button[type="submit"]');

  const params = new URLSearchParams(window.location.search);
  if (params.get('type') === 'quote' && typeSelect) typeSelect.value = 'Request a Quote';

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const emailField = form.querySelector('[name="email"]');
    if (replyTo && emailField) replyTo.value = emailField.value;
    const enquiryType = typeSelect ? typeSelect.value : 'Website enquiry';
    const subjectField = form.querySelector('[name="_subject"]');
    if (subjectField) subjectField.value = enquiryType === 'Request a Quote'
      ? 'New EPICTUS Request for a Quote' : 'New EPICTUS General Enquiry';

    submitButton.disabled = true;
    submitButton.textContent = 'Sending…';
    feedback.textContent = 'Sending your enquiry…';
    try {
      const payload = Object.fromEntries(new FormData(form).entries());
      const response = await fetch(form.action, {
        method: 'POST',
        headers: {'Content-Type':'application/json','Accept':'application/json'},
        body: JSON.stringify(payload)
      });
      const result = await response.json();
      if (String(result.success) !== 'true') {
        throw new Error(result.message || 'The email service rejected the enquiry.');
      }
      form.reset();
      feedback.textContent = 'Enquiry sent successfully. Refreshing…';
      window.setTimeout(() => { window.location.href = window.location.pathname; }, 900);
    } catch (error) {
      feedback.textContent = error.message
        ? 'Email delivery: ' + error.message + ' Check the recipient activation email and try again.'
        : 'Could not reach the email service. Check your internet connection and try again.';
      submitButton.disabled = false;
      submitButton.textContent = 'Submit enquiry ↗';
    }
  });
});
