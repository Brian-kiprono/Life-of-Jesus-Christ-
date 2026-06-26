/**
 * The Life of Jesus Christ - Interactive Gospel Navigation
 * Features: Sidebar active tracking, smooth scrolling, scroll-to-top button,
 * keyboard accessibility, and URL hash handling.
 */
(function() {
    'use strict';

    // ---------- DOM ELEMENTS ----------
    const sidebarLinks = document.querySelectorAll('.gospel-nav-link');
    const scrollToTopBtn = document.getElementById('scrollToTop');
    const sidebarNav = document.getElementById('gospelSidebar');

    // Collect all section IDs from sidebar links
    const sectionIds = Array.from(sidebarLinks).map(link => {
        const href = link.getAttribute('href');
        return href ? href.substring(1) : null;
    }).filter(Boolean);

    const sections = sectionIds.map(id => document.getElementById(id)).filter(Boolean);

    // ---------- Get current visible section ----------
    function getCurrentSectionId() {
        let currentId = sectionIds[0] || 'home';
        const viewportOffset = window.innerHeight / 3.5;

        for (let i = sections.length - 1; i >= 0; i--) {
            const section = sections[i];
            if (!section) continue;
            const rect = section.getBoundingClientRect();
            if (rect.top <= viewportOffset) {
                currentId = sectionIds[i];
                break;
            }
        }
        return currentId;
    }

    // ---------- Update active sidebar link ----------
    function updateActiveLink() {
        const currentId = getCurrentSectionId();
        sidebarLinks.forEach(link => {
            const href = link.getAttribute('href');
            if (!href) return;
            const targetId = href.substring(1);
            if (targetId === currentId) {
                link.classList.add('active');
                // Ensure active link is visible in sidebar (for mobile)
                if (window.innerWidth <= 900) {
                    link.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
                }
            } else {
                link.classList.remove('active');
            }
        });
    }

    // ---------- Smooth scroll to section ----------
    function scrollToSection(targetId) {
        const targetElement = document.getElementById(targetId);
        if (targetElement) {
            const sidebarHeight = sidebarNav ? sidebarNav.offsetHeight + 25 : 80;
            const elementPosition = targetElement.getBoundingClientRect().top + window.pageYOffset;
            const offsetPosition = elementPosition - sidebarHeight;

            window.scrollTo({
                top: offsetPosition,
                behavior: 'smooth'
            });

            // Update URL hash without page jump
            history.pushState(null, null, '#' + targetId);
        }
    }

    // ---------- Sidebar link click handler ----------
    sidebarLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const href = this.getAttribute('href');
            if (!href) return;
            const targetId = href.substring(1);
            scrollToSection(targetId);

            // Immediately update active class for responsiveness
            sidebarLinks.forEach(l => l.classList.remove('active'));
            this.classList.add('active');
        });
    });

    // ---------- Scroll to top button ----------
    if (scrollToTopBtn) {
        scrollToTopBtn.addEventListener('click', function() {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
            history.pushState(null, null, window.location.pathname);
        });

        // Show/hide based on scroll position
        function updateScrollButton() {
            if (window.pageYOffset > 600) {
                scrollToTopBtn.style.opacity = '1';
                scrollToTopBtn.style.pointerEvents = 'auto';
            } else {
                scrollToTopBtn.style.opacity = '0';
                scrollToTopBtn.style.pointerEvents = 'none';
            }
        }

        window.addEventListener('scroll', updateScrollButton);
        // Initial check
        updateScrollButton();
    }

    // ---------- Throttled scroll listener for active link ----------
    let ticking = false;
    window.addEventListener('scroll', function() {
        if (!ticking) {
            window.requestAnimationFrame(function() {
                updateActiveLink();
                ticking = false;
            });
            ticking = true;
        }
    });

    // ---------- Keyboard accessibility ----------
    sidebarLinks.forEach(link => {
        link.addEventListener('keydown', function(e) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                this.click();
            }
        });
    });

    // ---------- Handle browser back/forward navigation ----------
    window.addEventListener('popstate', function() {
        const hash = window.location.hash.substring(1);
        if (hash && sectionIds.includes(hash)) {
            scrollToSection(hash);
        }
    });

    // ---------- Handle initial page load with hash ----------
    function handleInitialHash() {
        const hash = window.location.hash.substring(1);
        if (hash && sectionIds.includes(hash)) {
            // Small delay to ensure DOM is fully rendered
            setTimeout(function() {
                scrollToSection(hash);
            }, 200);
        }
    }

    // ---------- Initialize ----------
    function initialize() {
        updateActiveLink();
        handleInitialHash();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initialize);
    } else {
        initialize();
    }

})();