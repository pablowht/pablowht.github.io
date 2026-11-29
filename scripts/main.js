document.addEventListener('DOMContentLoaded', () => {
    openTab(1);
    slideControl();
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

    const observerOptions = {
        threshold: 0.5, // Cambia cuando el 50% de la sección es visible
        rootMargin: "0px 0px -50% 0px"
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
                } else {
                    header.style.opacity = '1';
                    header.style.pointerEvents = 'auto';
                    backgroundColor.classList.remove("hidden");
                    backgroundColor.classList.add("visible");
                }
            }
        });
    }, observerOptions);

    // Observa cada sección
    sections.forEach(section => {
        observer.observe(section);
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

    const enableButton1 = document.getElementById('arrow-down-element');
    const enableButton2 = document.getElementById('diorama-enabled-btn');

    if (enableButton1) {
        enableButton1.addEventListener('click', enableGyroscope);
    }
    else if (enableButton2) {
        enableButton2.addEventListener('click', enableGyroscope);
    }
}
