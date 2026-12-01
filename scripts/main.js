document.addEventListener('DOMContentLoaded', () => {
    openTab(1);
    slideControl();
    touchPaging();
});

const aboutPath = 'index-pages/about_me.html';
const skillsPath = 'index-pages/skills.html';

async function openTab(projectId) {
    switch (projectId) {
        case 1:
            document.getElementById('tab-main-container').innerHTML = await fetch(aboutPath).then((response) => response.text());
            parallaxEffectForImage('profile-picture');
            break;
        case 2:
            const response = await fetch(skillsPath);
            const html = await response.text();
            
            document.getElementById('tab-main-container').innerHTML = html;
            parallaxEffectForImage('mini-diorama');
            break;
    }
    document.querySelectorAll('.tab-button').forEach((button) => {
        button.classList.remove('active');
    });
    document.getElementById(`tab-${projectId}`).classList.add('active');

    const container = document.getElementById('tab-main-container');

    container.scrollTo({
        top: 0,
        behavior: 'smooth'
    });

}


function slideControl() {
    // AUTO SLIDE PAGES --------------------------------------------------
    const header = document.querySelector('header');
    const sections = document.querySelectorAll('section');
    const backgroundColor = document.getElementById("background-color-container");
    const container = document.querySelector('.container');
    const themeColorMeta = document.querySelector('meta[name="theme-color"]');

    // Sincroniza el color de las barras del navegador (Safari / Chrome móvil)
    // con la slide visible. Los colores salen de --edge-top en el CSS.
    function setSlideTheme(slide) {
        if (document.documentElement.dataset.slide === slide) return;
        document.documentElement.dataset.slide = slide;
        if (themeColorMeta) {
            const color = getComputedStyle(document.documentElement)
                .getPropertyValue('--edge-top').trim();
            if (color) themeColorMeta.setAttribute('content', color);
        }
    }

    setSlideTheme('main');

    const observerOptions = {
        root: container,
        threshold: 0.6,
        rootMargin: "0px"
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                // Cambia el color de fondo del body al color de fondo de la sección visible
                //document.body.style.backgroundColor = window.getComputedStyle(entry.target).backgroundColor;
                
                // Mostrar u ocultar el header dependiendo de la sección
                if (entry.target.classList.contains('main-page')) {
                    header.style.opacity = '0';
                    header.style.pointerEvents = 'none';
                    backgroundColor.classList.add("hidden");
                    backgroundColor.classList.remove("visible");
                    setSlideTheme('main');
                } else {
                    header.style.opacity = '1';
                    header.style.pointerEvents = 'auto';
                    backgroundColor.classList.remove("hidden");
                    backgroundColor.classList.add("visible");
                    setSlideTheme('secondary');
                }
            }
        });
    }, observerOptions);

    // Observa cada sección
    sections.forEach(section => {
        observer.observe(section);
    });
}


// TOUCH PAGING ---------------------------------------------------------
// Safari iOS no es fiable con scroll-snap en un contenedor con scroll
// (a veces deja la página a medias). En pantallas táctiles el contenedor
// deja de tener scroll nativo y lo controlamos nosotros: la página sigue
// al dedo y al soltar siempre termina en una sección.
function touchPaging() {
    const isTouch = window.matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
    if (!isTouch) return;

    const container = document.querySelector('.container');
    const footer = container.querySelector('footer');
    if (!container) return;

    document.documentElement.classList.add('touch-paging');

    const SWIPE_DISTANCE = 60;   // px para cambiar de sección
    const SWIPE_VELOCITY = 0.35; // px/ms para un gesto rápido corto
    const ANIMATION_MS = 450;

    let current = 0;
    let animationFrame = null;

    // Posiciones de parada: inicio de cada sección y el final (footer)
    function getStops() {
        const stops = [...container.querySelectorAll('section')].map((s) => s.offsetTop);
        const maxScroll = container.scrollHeight - container.clientHeight;
        if (footer && maxScroll > stops[stops.length - 1] + 1) stops.push(maxScroll);
        return stops.map((s) => Math.min(s, maxScroll));
    }

    function nearestStop(stops, y) {
        let best = 0;
        stops.forEach((s, i) => {
            if (Math.abs(s - y) < Math.abs(stops[best] - y)) best = i;
        });
        return best;
    }

    function cancelAnimation() {
        if (animationFrame) cancelAnimationFrame(animationFrame);
        animationFrame = null;
    }

    function animateTo(target, duration = ANIMATION_MS) {
        cancelAnimation();
        const start = container.scrollTop;
        const distance = target - start;
        if (Math.abs(distance) < 1) {
            container.scrollTop = target;
            return;
        }
        const t0 = performance.now();
        const ease = (t) => 1 - Math.pow(1 - t, 3); // easeOutCubic

        const step = (now) => {
            const t = Math.min(1, (now - t0) / duration);
            container.scrollTop = start + distance * ease(t);
            if (t < 1) {
                animationFrame = requestAnimationFrame(step);
            } else {
                animationFrame = null;
            }
        };
        animationFrame = requestAnimationFrame(step);
    }

    function goTo(index, duration) {
        const stops = getStops();
        current = Math.max(0, Math.min(stops.length - 1, index));
        animateTo(stops[current], duration);
    }

    // Elemento interno con scroll (p.ej. el contenido de las pestañas)
    function scrollableParent(el) {
        while (el && el !== container) {
            const style = getComputedStyle(el);
            if (/(auto|scroll)/.test(style.overflowY) && el.scrollHeight > el.clientHeight + 1) {
                return el;
            }
            el = el.parentElement;
        }
        return null;
    }

    let startY = 0;
    let startX = 0;
    let startScroll = 0;
    let lastY = 0;
    let lastTime = 0;
    let velocity = 0;
    let mode = null; // null | 'page' | 'inner' | 'ignore'
    let inner = null;

    container.addEventListener('touchstart', (e) => {
        if (e.touches.length > 1) {
            mode = 'ignore';
            return;
        }
        cancelAnimation();
        const touch = e.touches[0];
        startY = lastY = touch.clientY;
        startX = touch.clientX;
        startScroll = container.scrollTop;
        lastTime = performance.now();
        velocity = 0;
        mode = null;
        inner = scrollableParent(e.target);
        current = nearestStop(getStops(), startScroll);
    }, { passive: true });

    container.addEventListener('touchmove', (e) => {
        if (mode === 'ignore' || e.touches.length > 1) return;
        const touch = e.touches[0];
        const dy = touch.clientY - startY;
        const dx = touch.clientX - startX;

        if (mode === null) {
            if (Math.abs(dy) < 6 && Math.abs(dx) < 6) return;
            if (Math.abs(dx) > Math.abs(dy)) {
                mode = 'ignore';
                return;
            }
            // dy < 0: el dedo sube => el contenido avanza hacia abajo
            const innerCanScroll = inner && (dy < 0
                ? inner.scrollTop + inner.clientHeight < inner.scrollHeight - 1
                : inner.scrollTop > 0);
            mode = innerCanScroll ? 'inner' : 'page';
        }

        if (mode !== 'page') return;

        e.preventDefault();
        const now = performance.now();
        const dt = now - lastTime;
        if (dt > 0) velocity = (touch.clientY - lastY) / dt;
        lastY = touch.clientY;
        lastTime = now;

        // La página sigue al dedo, con resistencia en los extremos
        const stops = getStops();
        let target = startScroll - dy;
        const min = stops[0];
        const max = stops[stops.length - 1];
        if (target < min) target = min - (min - target) * 0.3;
        if (target > max) target = max + (target - max) * 0.3;
        container.scrollTop = target;
    }, { passive: false });

    function onTouchEnd() {
        if (mode !== 'page') {
            mode = null;
            return;
        }
        mode = null;
        const dy = lastY - startY;
        const fast = Math.abs(velocity) > SWIPE_VELOCITY && Math.abs(dy) > 15;

        if (Math.abs(dy) > SWIPE_DISTANCE || fast) {
            goTo(current + (dy < 0 ? 1 : -1));
        } else {
            goTo(current, 300);
        }
    }

    container.addEventListener('touchend', onTouchEnd);
    container.addEventListener('touchcancel', onTouchEnd);

    // Enlaces internos (flecha hacia abajo, logo) => animación propia
    container.querySelectorAll('a[href^="#"]').forEach((link) => {
        link.addEventListener('click', (e) => {
            const target = document.querySelector(link.getAttribute('href'));
            if (!target) return;
            e.preventDefault();
            const sections = [...container.querySelectorAll('section')];
            const index = sections.indexOf(target);
            if (index >= 0) goTo(index);
        });
    });

    // Al girar el móvil o cambiar el tamaño, recolocar en la sección actual
    window.addEventListener('resize', () => {
        const stops = getStops();
        cancelAnimation();
        container.scrollTop = stops[Math.min(current, stops.length - 1)];
    });
}


function parallaxEffectForImage(imageId) {
    // DNI PARALLAX EFFECT ---------------------------------------------

    const parallaxImage = document.querySelector('#' + imageId);

    if (!parallaxImage) return;

    let targetX = 0;
    let targetY = 0;

    let currentX = 0;
    let currentY = 0;

    const maxRotation = 15;
    const smoothing = 0.08;

    function animate() {
        // Detener la animación si la imagen ya no existe
        if (!parallaxImage.isConnected) return;

        currentX += (targetX - currentX) * smoothing;
        currentY += (targetY - currentY) * smoothing;

        parallaxImage.style.transform = `
            perspective(1000px)
            rotateX(${currentY}deg)
            rotateY(${currentX}deg)
        `;

        requestAnimationFrame(animate);
    }

    animate();

    // DESKTOP - CURSOR MOVEMENT ------------------------------------

    parallaxImage.addEventListener('mousemove', (event) => {
        const rect = parallaxImage.getBoundingClientRect();

        const x = (event.clientX - rect.left) / rect.width * 2 - 1;
        const y = (event.clientY - rect.top) / rect.height * 2 - 1;

        targetX = x * maxRotation;
        targetY = -y * maxRotation;
    });

    parallaxImage.addEventListener('mouseleave', () => {
        targetX = 0;
        targetY = 0;
    });

    // TELEPHONES - GYROSCOPE MOVEMENT -------------------------------
    function handleOrientation(event) {
        if (event.beta === null || event.gamma === null) return;

        // beta  = inclinación delante/detrás
        // gamma = inclinación izquierda/derecha
        const maxRotation = 4;

        let beta = event.beta || 0;
        let gamma = event.gamma || 0;

        beta = Math.max(-20, Math.min(20, beta));
        gamma = Math.max(-20, Math.min(20, gamma));

        targetX = (gamma / 20) * maxRotation;
        targetY = (beta / 20) * maxRotation;
    }

    async function enableGyroscope() {
        try {
            // Comprobar si el navegador dispone de la API
            if (typeof DeviceOrientationEvent === 'undefined') {
                console.warn('DeviceOrientation no está disponible.');
                return;
            }

            // Safari iOS necesita autorización explícita
            if (typeof DeviceOrientationEvent.requestPermission === 'function') {

                const permission = await DeviceOrientationEvent.requestPermission();

                if (permission !== 'granted') {
                    console.warn('Permiso del giroscopio denegado.');
                    return;
                }

            }

            // Activar el sensor
            window.addEventListener(
                'deviceorientation',
                handleOrientation
            );

            console.log('Giroscopio activado correctamente.');

        } catch (error) {

            console.error('Error al activar el giroscopio:', error);

        }
    }

    // ACTIVACIÓN MEDIANTE INTERACCIÓN DEL USUARIO -------

    // const enableButton1 = document.getElementById('arrow-down-element');

    // if (enableButton1) {
    //     enableButton1.addEventListener('click', enableGyroscope);
    // }
}
