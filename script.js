// script.js
document.addEventListener('DOMContentLoaded', function() {
    const exitToast = document.getElementById('exitToast');

    let canExit = false;
    let exitTimer = null;

    history.replaceState({ page: 'home' }, null, '');
    history.pushState({ page: 'home' }, null, '');

    window.addEventListener('popstate', function() {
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
    });

    function showExitToast() {
        exitToast.classList.add('show');
        setTimeout(function() {
            exitToast.classList.remove('show');
        }, 2000);
    }
});
