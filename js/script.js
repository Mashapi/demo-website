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
