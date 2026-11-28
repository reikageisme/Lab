// Applies the saved or system theme before first paint.
(function () {
    var t = null;
    try { t = localStorage.getItem('ctf-academy-theme'); } catch (e) { /* storage blocked */ }
    if (t !== 'light' && t !== 'dark') t = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
    document.documentElement.dataset.theme = t;
})();
