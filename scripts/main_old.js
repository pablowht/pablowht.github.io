document.addEventListener('DOMContentLoaded', () => {
    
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


    // DNI PARALLAX EFFECT ---------------------------------------------

    const profilePicDecor = document.querySelector('#dni-container');

    if (!profilePicDecor) return;

    let targetX = 0;
    let targetY = 0;

    let currentX = 0;
    let currentY = 0;

    const maxRotation = 8;
    const smoothing = 0.08;

    function animate() {
        currentX += (targetX - currentX) * smoothing;
        currentY += (targetY - currentY) * smoothing;

        profilePicDecor.style.transform = `
            perspective(1000px)
            rotateX(${currentY}deg)
            rotateY(${currentX}deg)
        `;

        requestAnimationFrame(animate);
    }

    animate();

    // DESKTOP - CURSOR MOVEMENT ------------------------------------

    profilePicDecor.addEventListener('mousemove', (event) => {
        const rect = profilePicDecor.getBoundingClientRect();

        const x = (event.clientX - rect.left) / rect.width * 2 - 1;
        const y = (event.clientY - rect.top) / rect.height * 2 - 1;

        targetX = x * maxRotation;
        targetY = -y * maxRotation;
    });

    profilePicDecor.addEventListener('mouseleave', () => {
        targetX = 0;
        targetY = 0;
    });

    // TELEPHONES - GYROSCOPE MOVEMENT -------------------------------
    function handleOrientation(event) {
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
        if (
            typeof DeviceOrientationEvent !== 'undefined' &&
            typeof DeviceOrientationEvent.requestPermission === 'function'
        ) {
            try {
                const permission =
                    await DeviceOrientationEvent.requestPermission();

                if (permission === 'granted') {
                    window.addEventListener(
                        'deviceorientation',
                        handleOrientation
                    );
                }
            } catch (error) {
                console.log('Gyroscope permission denied.');
            }
        } else {
            window.addEventListener(
                'deviceorientation',
                handleOrientation
            );
        }
    }

    if ('ontouchstart' in window) {
        window.addEventListener('touchstart', enableGyroscope, {
            once: true
        });
    }
});

function openTab(tabName) {
    const tabLinks = document.querySelectorAll('.tab-link');
    const tabContents = document.querySelectorAll('.tab-content-container');

    // Hide all tab content
    tabContents.forEach((content) => {
        content.classList.remove('active');
    });

    // Remove active class from all tab links
    tabLinks.forEach((link) => {
        link.classList.remove('active');
    });

    // Show the selected tab content
    document.getElementById(tabName).classList.add('active');

    // Add active class to the clicked tab link
    document.getElementById('tab-' + tabName).classList.add('active');
}

const stickers = document.querySelectorAll(".sticker-content");

stickers.forEach((sticker) => {
    sticker.addEventListener("click", (e) => {
        e.stopPropagation();

        const isActive = sticker.classList.contains("active");

        // Cerrar todos
        stickers.forEach((item) => {
            item.classList.remove("active");
        });

        // Abrir el seleccionado
        if (!isActive) {
            sticker.classList.add("active");
        }
    });
});

// Click fuera → cerrar
document.addEventListener("click", () => {
    stickers.forEach((sticker) => {
        sticker.classList.remove("active");
    });
});