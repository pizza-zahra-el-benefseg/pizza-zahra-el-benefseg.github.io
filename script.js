// script.js
document.addEventListener('DOMContentLoaded', function() {
    const openBtn = document.getElementById('openMenu');
    const closeBtn = document.getElementById('closeMenu');
    const modal = document.getElementById('menuModal');
    const exitToast = document.getElementById('exitToast');

    const singleImageView = document.getElementById('singleImageView');
    const closeSingleView = document.getElementById('closeSingleView');
    const fullActiveImg = document.getElementById('fullActiveImg');
    const viewImgWrapper = document.getElementById('viewImgWrapper');
    const menuImages = document.querySelectorAll('.menu-img-sharp');

    let canExit = false;
    let exitTimer = null;

    history.replaceState({ page: 'home' }, null, '');
    history.pushState({ page: 'home' }, null, '');

    openBtn.addEventListener('click', function() {
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
        history.pushState({ page: 'menu' }, null, '#menu');
    });

    function hideModal() {
        modal.classList.remove('active');
        document.body.style.overflow = 'auto';
    }

    closeBtn.addEventListener('click', function() {
        if (location.hash === '#menu') history.back();
        else hideModal();
    });

    menuImages.forEach(img => {
        img.addEventListener('click', function() {
            fullActiveImg.src = this.src;
            resetZoom();
            singleImageView.classList.add('active');
            history.pushState({ page: 'image' }, null, '#image');
        });
    });

    function hideSingleView() {
        singleImageView.classList.remove('active');
        resetZoom();
    }

    closeSingleView.addEventListener('click', function() {
        if (location.hash === '#image') history.back();
        else hideSingleView();
    });

    window.addEventListener('popstate', function(e) {
        const isImageOpen = singleImageView.classList.contains('active');
        const isMenuOpen = modal.classList.contains('active');

        if (isImageOpen) {
            hideSingleView();
        } else if (isMenuOpen) {
            hideModal();
        } else {
            if (canExit) {
                history.back();
            } else {
                canExit = true;
                showExitToast();
                history.pushState({ page: 'home' }, null, '');

                clearTimeout(exitTimer);
                exitTimer = setTimeout(function() {
                    canExit = false;
                }, 2000);
            }
        }
    });

    function showExitToast() {
        exitToast.classList.add('show');
        setTimeout(function() {
            exitToast.classList.remove('show');
        }, 2000);
    }

    let scale = 1, translateX = 0, translateY = 0;
    let startX = 0, startY = 0, initialDistance = 0, isDragging = false;

    function resetZoom() {
        scale = 1;
        translateX = 0;
        translateY = 0;
        fullActiveImg.style.transition = 'transform 0.25s ease';
        updateTransform();
    }

    function updateTransform() {
        if (scale <= 1) {
            scale = 1;
            translateX = 0;
            translateY = 0;
        }
        fullActiveImg.style.transform = `translate(${translateX}px, ${translateY}px) scale(${scale})`;
    }

    viewImgWrapper.addEventListener('touchstart', function(e) {
        fullActiveImg.style.transition = 'none';

        if (e.touches.length === 2) {
            initialDistance = Math.hypot(
                e.touches[0].clientX - e.touches[1].clientX,
                e.touches[0].clientY - e.touches[1].clientY
            );
        } else if (e.touches.length === 1 && scale > 1) {
            isDragging = true;
            startX = e.touches[0].clientX - translateX;
            startY = e.touches[0].clientY - translateY;
        }
    });

    viewImgWrapper.addEventListener('touchmove', function(e) {
        if (e.touches.length === 2) {
            e.preventDefault();
            const currentDist = Math.hypot(
                e.touches.length >= 2 ? e.touches[0].clientX - e.touches[1].clientX : 0,
                e.touches.length >= 2 ? e.touches[0].clientY - e.touches[1].clientY : 0
            );
            if (initialDistance > 0) {
                const factor = currentDist / initialDistance;
                scale = Math.min(Math.max(1, scale * factor), 4);
                initialDistance = currentDist;
                updateTransform();
            }
        } else if (e.touches.length === 1 && isDragging && scale > 1) {
            e.preventDefault();
            translateX = e.touches[0].clientX - startX;
            translateY = e.touches[0].clientY - startY;
            updateTransform();
        }
    });

    viewImgWrapper.addEventListener('touchend', function(e) {
        if (e.touches.length < 2) initialDistance = 0;
        if (e.touches.length === 0) isDragging = false;
        
        if (scale <= 1) {
            resetZoom();
        }
    });
});
