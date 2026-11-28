// Site behaviour: menu scroll memory, smooth anchors, theme toggle,
// inline icons and the right-hand page outline (scrollspy).

// --- Header menu: remember horizontal scroll position (mobile) --- //
const menu = document.getElementById('menu');
if (menu) {
    menu.scrollLeft = localStorage.getItem('menu-scroll-position');
    menu.onscroll = () => localStorage.setItem('menu-scroll-position', menu.scrollLeft);
}

// --- Smooth scrolling for in-page links --- //
// Bound before the outline links exist, so outline links keep a plain jump (as before).
document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const id = this.getAttribute('href').substr(1);
        const target = document.querySelector(`[id='${decodeURIComponent(id)}']`);
        if (!target) return;
        const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        target.scrollIntoView(smooth ? { behavior: 'smooth' } : undefined);
        if (id === 'top') history.replaceState(null, null, ' ');
        else history.pushState(null, null, `#${id}`);
    });
});

// --- Light / dark toggle --- //
document.getElementById('theme-toggle').addEventListener('click', () => {
    const dark = document.body.classList.toggle('dark');
    localStorage.setItem('pref-theme', dark ? 'dark' : 'light');
});

// --- Icons written in content as <span class="iconify-inline" data-icon="..."> --- //
const ICONS = {
    'akar-icons:github-fill': ['0 0 24 24', '<path fill="currentColor" fill-rule="evenodd" clip-rule="evenodd" d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385c.6.105.825-.255.825-.57c0-.285-.015-1.23-.015-2.235c-3.015.555-3.795-.735-4.035-1.41c-.135-.345-.72-1.41-1.23-1.695c-.42-.225-1.02-.78-.015-.795c.945-.015 1.62.87 1.845 1.23c1.08 1.815 2.805 1.305 3.495.99c.105-.78.42-1.305.765-1.605c-2.67-.3-5.46-1.335-5.46-5.925c0-1.305.465-2.385 1.23-3.225c-.12-.3-.54-1.53.12-3.18c0 0 1.005-.315 3.3 1.23c.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23c.66 1.65.24 2.88.12 3.18c.765.84 1.23 1.905 1.23 3.225c0 4.605-2.805 5.625-5.475 5.925c.435.375.81 1.095.81 2.22c0 1.605-.015 2.895-.015 3.3c0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12"/>'],
};
document.querySelectorAll('span.iconify-inline[data-icon]').forEach((span) => {
    const icon = ICONS[span.dataset.icon];
    if (!icon) return;
    span.outerHTML = `<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" role="img" class="icon ${span.className}" width="1em" height="1em" viewBox="${icon[0]}" style="vertical-align: -0.125em;">${icon[1]}</svg>`;
});

// --- Page outline (port of Axentix ScrollSpy, auto mode) --- //
(function scrollspy() {
    const container = document.getElementById('scrollspy-auto');
    const headings = Array.from(document.querySelectorAll('h1,h2'));
    if (!container || headings.length === 0) return;

    const OFFSET = 200;
    const links = headings.map((h) => {
        const a = document.createElement('a');
        a.className = 'mt-1 font-w500 pl-2 bd-l-2';
        a.setAttribute('href', '#' + h.id);
        a.innerHTML = h.innerHTML;
        container.appendChild(a);
        return a;
    });
    let current = null;

    // A heading fully visible in the viewport and within OFFSET px of the top
    function visibleHeading() {
        const y = window.scrollY, x = window.scrollX, w = window.innerWidth, h = window.innerHeight;
        if (h + y >= document.body.offsetHeight - 2) return headings[headings.length - 1];
        return headings.find((el) => {
            const r = el.getBoundingClientRect();
            return r.top + y >= y && r.left + x >= x && r.right <= w && r.bottom <= h && r.top + y <= y + OFFSET;
        });
    }

    // Otherwise the closest heading above the reading line
    function closestHeading() {
        const y = window.scrollY;
        return headings.reduce((best, el) => {
            const top = el.getBoundingClientRect().top + y;
            const bestTop = best.getBoundingClientRect().top + y;
            if (top > y + OFFSET) return best;
            return Math.abs(top - y) < Math.abs(bestTop - y) ? el : best;
        });
    }

    function update() {
        const target = visibleHeading() || closestHeading();
        const link = links.find((a) => a.getAttribute('href').split('#')[1] === target.id);
        if (link === current) return;
        if (current) current.classList.remove('active');
        if (link) link.classList.add('active');
        current = link;
    }

    window.addEventListener('scroll', update);
    window.addEventListener('resize', update);
    update();

    // Short pages: nothing to scroll, highlight the first entry
    if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 2) {
        links.forEach((l) => l.classList.remove('active'));
        links[0].classList.add('active');
    }

    // A clicked entry stays highlighted until the user scrolls with the wheel
    let clicked = null;
    window.addEventListener('wheel', () => {
        if (clicked !== null && document.querySelectorAll('.active').length > 2) {
            links[clicked].classList.remove('active');
            clicked = null;
        }
    });
    links.forEach((link, index) => {
        link.addEventListener('click', () => {
            setTimeout(() => {
                links.forEach((l) => l.classList.remove('active'));
                link.classList.add('active');
                clicked = index;
            }, 0);
        });
    });
})();
