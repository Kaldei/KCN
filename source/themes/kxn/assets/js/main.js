// Site behaviour: drawer, smooth anchors, theme toggle
// and the right-hand page outline (scrollspy).

// --- Drawer: the left panel opens from the top bar button below 960px --- //
(function drawer() {
    const button = document.getElementById('menu-toggle');
    const backdrop = document.getElementById('sidenav-backdrop');
    const root = document.documentElement;
    if (!button) return;

    function setOpen(open) {
        root.classList.toggle('nav-open', open);
        button.setAttribute('aria-expanded', open);
    }

    button.addEventListener('click', () => setOpen(!root.classList.contains('nav-open')));
    if (backdrop) backdrop.addEventListener('click', () => setOpen(false));
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && root.classList.contains('nav-open')) {
            setOpen(false);
            button.focus();
        }
    });
    // Leaving the drawer width (rotation, resize) closes it
    window.matchMedia('(min-width: 960px)').addEventListener('change', (e) => {
        if (e.matches) setOpen(false);
    });
    // Back/forward cache can restore the page with the drawer still open
    window.addEventListener('pageshow', (e) => {
        if (e.persisted) setOpen(false);
    });
})();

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

// --- Theme toggle: cycles system -> dark -> light --- //
// The mode is set before first paint by _partials/theme-init.html.
(function themeToggle() {
    const button = document.getElementById('theme-toggle');
    const systemDark = window.matchMedia('(prefers-color-scheme: dark)');
    const labels = { auto: 'Theme: system', dark: 'Theme: dark', light: 'Theme: light' };
    const next = { auto: 'dark', dark: 'light', light: 'auto' };

    function apply(mode) {
        document.body.dataset.theme = mode;
        document.body.classList.toggle('dark', mode === 'dark' || (mode === 'auto' && systemDark.matches));
        if (button) button.title = `${labels[mode]} (Alt + T)`;
        // Lets pages react to theme changes (e.g. the WSTG map picks its image)
        document.dispatchEvent(new CustomEvent('themechange'));
    }

    apply(document.body.dataset.theme || 'auto');

    // Follow the OS while in system mode
    systemDark.addEventListener('change', () => {
        if (document.body.dataset.theme === 'auto') apply('auto');
    });

    if (button) button.addEventListener('click', () => {
        const mode = next[document.body.dataset.theme] || 'auto';
        localStorage.setItem('pref-theme', mode);
        apply(mode);
    });
})();

// --- Page outline (port of Axentix ScrollSpy, auto mode) --- //
(function scrollspy() {
    const container = document.getElementById('scrollspy-auto');
    const headings = Array.from(document.querySelectorAll('h1,h2'));
    if (!container || headings.length === 0) return;

    const OFFSET = 200;
    const links = headings.map((h) => {
        const a = document.createElement('a');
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
        if (clicked !== null && container.querySelectorAll('.active').length > 1) {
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
