document.addEventListener('DOMContentLoaded', () => {
    openTab(1);
    const loadingScreen = document.getElementById("loading-screen")
    setTimeout(() => {
        loadingScreen.classList.add("hidden");
    }, 500)
});

const rendersPath = 'portfolio-pages/3d_renders.html';
const gamesPath = 'portfolio-pages/games.html';
const storiesPath = 'portfolio-pages/stories.html';

async function openTab(projectId) {
    switch (projectId) {
        case 1:
            document.getElementById('tab-main-container').innerHTML = await fetch(rendersPath).then((response) => response.text());
            break;
        case 2:
            document.getElementById('tab-main-container').innerHTML = await fetch(gamesPath).then((response) => response.text());
            break;
        case 3:
            document.getElementById('tab-main-container').innerHTML = await fetch(storiesPath).then((response) => response.text());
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

function openImage(imageRef) {
    var modal = document.getElementById('modal-images');
    var modalImg = document.getElementById("imgBig");

    modal.style.display = "flex";
    modalImg.src = imageRef.src;
}

function closeModal() {
    var modal = document.getElementById('modal-images');

    modal.style.display = "none";
}


function showMoreRenders(containerId) {
    var container = document.getElementById(containerId);
    var button = event.currentTarget;

    container.classList.toggle('visible');

    if (container.classList.contains('visible')) {
        button.textContent = 'show less';
        button.classList.add('active');
    } else {
        button.textContent = 'view more';
        button.classList.remove('active');
    }
}