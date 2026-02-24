/**
 * LA MINA GOLD — Panel de Interactividad
 * Versión 2.0 | Menú Responsive + UX Profesional
 */

(function () {
    'use strict';

    /* ─────────────────────────────────────────────
       REFERENCIAS DEL DOM
    ───────────────────────────────────────────── */
    const menuToggle    = document.getElementById('mobile-menu');
    const navList       = document.getElementById('nav-list');
    const navOverlay    = document.getElementById('nav-overlay');
    const dropdownLinks = document.querySelectorAll('.dropdown-link');
    const nestedLinks   = document.querySelectorAll('.nested-link');
    const BREAKPOINT    = 992;

    if (!menuToggle || !navList || !navOverlay) {
        console.warn('[LaMina] Elementos de navegación no encontrados.');
        return;
    }

    /* ─────────────────────────────────────────────
       ESTADO INTERNO
    ───────────────────────────────────────────── */
    let isMenuOpen = false;

    /* ─────────────────────────────────────────────
       ABRIR / CERRAR MENÚ
    ───────────────────────────────────────────── */
    function openMenu() {
        isMenuOpen = true;
        navList.classList.add('active');
        navOverlay.classList.add('active');
        menuToggle.classList.add('open');
        menuToggle.setAttribute('aria-expanded', 'true');
        document.body.style.overflow = 'hidden';
    }

    function closeMenu() {
        isMenuOpen = false;
        navList.classList.remove('active');
        navOverlay.classList.remove('active');
        menuToggle.classList.remove('open');
        menuToggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
        navList.querySelectorAll('.submenu.open, .nested-submenu.open')
               .forEach(function (el) { el.classList.remove('open'); });
    }

    function toggleMenu() {
        isMenuOpen ? closeMenu() : openMenu();
    }

    /* ─────────────────────────────────────────────
       TOGGLE HAMBURGUESA
    ───────────────────────────────────────────── */
    menuToggle.setAttribute('aria-expanded', 'false');

    menuToggle.addEventListener('click', function (e) {
        e.stopPropagation();
        toggleMenu();
    });

    menuToggle.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            toggleMenu();
        }
    });

    /* ─────────────────────────────────────────────
       OVERLAY — CLIC FUERA CIERRA EL MENÚ
    ───────────────────────────────────────────── */
    navOverlay.addEventListener('click', closeMenu);

    /* ─────────────────────────────────────────────
       SUBMENÚS EN MÓVIL — NIVEL 1
    ───────────────────────────────────────────── */
    dropdownLinks.forEach(function (link) {
        link.addEventListener('click', function (e) {
            if (window.innerWidth > BREAKPOINT) return;
            e.preventDefault();
            e.stopPropagation();

            var submenu = this.nextElementSibling;
            if (!submenu || !submenu.classList.contains('submenu')) return;

            var isOpen = submenu.classList.contains('open');

            navList.querySelectorAll('.submenu.open').forEach(function (el) {
                if (el !== submenu) {
                    el.classList.remove('open');
                    el.querySelectorAll('.nested-submenu.open').forEach(function (n) {
                        n.classList.remove('open');
                    });
                }
            });

            submenu.classList.toggle('open', !isOpen);
        });
    });

    /* ─────────────────────────────────────────────
       SUBMENÚS EN MÓVIL — NIVEL 2 (ANIDADO)
    ───────────────────────────────────────────── */
    nestedLinks.forEach(function (link) {
        link.addEventListener('click', function (e) {
            if (window.innerWidth > BREAKPOINT) return;
            e.preventDefault();
            e.stopPropagation();

            var nestedSubmenu = this.nextElementSibling;
            if (!nestedSubmenu || !nestedSubmenu.classList.contains('nested-submenu')) return;

            var isOpen = nestedSubmenu.classList.contains('open');

            var parentSubmenu = this.closest('.submenu');
            if (parentSubmenu) {
                parentSubmenu.querySelectorAll('.nested-submenu.open').forEach(function (el) {
                    if (el !== nestedSubmenu) el.classList.remove('open');
                });
            }

            nestedSubmenu.classList.toggle('open', !isOpen);
        });
    });

    /* ─────────────────────────────────────────────
       LINKS DE SECCIÓN — CIERRA MENÚ AL NAVEGAR
    ───────────────────────────────────────────── */
    navList.querySelectorAll('a:not(.dropdown-link):not(.nested-link)').forEach(function (link) {
        link.addEventListener('click', function () {
            if (isMenuOpen) closeMenu();
        });
    });

    /* ─────────────────────────────────────────────
       TECLA ESC — CIERRA MENÚ
    ───────────────────────────────────────────── */
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && isMenuOpen) closeMenu();
    });

    /* ─────────────────────────────────────────────
       RESIZE — CIERRA MENÚ SI VUELVE A DESKTOP
    ───────────────────────────────────────────── */
    var resizeTimer;
    window.addEventListener('resize', function () {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(function () {
            if (window.innerWidth > BREAKPOINT && isMenuOpen) closeMenu();
        }, 100);
    });

    /* ─────────────────────────────────────────────
       SCROLL — ACTIVE LINK SEGÚN SECCIÓN VISIBLE
    ───────────────────────────────────────────── */
    var sections = Array.from(document.querySelectorAll('section[id]'));
    var navLinks = Array.from(navList.querySelectorAll('a[href^="#"]'));

    function setActiveLink() {
        var scrollY = window.scrollY + 110;
        var currentSection = null;

        sections.forEach(function (section) {
            if (scrollY >= section.offsetTop) {
                currentSection = section.id;
            }
        });

        navLinks.forEach(function (a) {
            if (a.getAttribute('href') === '#' + currentSection) {
                a.classList.add('active');
            } else {
                a.classList.remove('active');
            }
        });
    }

    window.addEventListener('scroll', setActiveLink, { passive: true });
    setActiveLink();

    /* ─────────────────────────────────────────────
       REVEAL ANIMADO — TARJETAS AL ENTRAR EN PANTALLA
    ───────────────────────────────────────────── */
    var revealElements = document.querySelectorAll(
        '.product-card, .condition-card, .about-image, .about-content, .footer-section'
    );

    if ('IntersectionObserver' in window) {
        var revealObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('revealed');
                    revealObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

        revealElements.forEach(function (el, i) {
            el.classList.add('reveal-ready');
            el.style.transitionDelay = (i % 3) * 0.1 + 's';
            revealObserver.observe(el);
        });
    } else {
        revealElements.forEach(function (el) { el.classList.add('revealed'); });
    }

    /* ─────────────────────────────────────────────
       HEADER SCROLL — ENCOGE AL BAJAR
    ───────────────────────────────────────────── */
    var header = document.querySelector('header');
    if (header) {
        function onHeaderScroll() {
            header.classList.toggle('scrolled', window.scrollY > 50);
        }
        window.addEventListener('scroll', onHeaderScroll, { passive: true });
        onHeaderScroll();
    }

})();