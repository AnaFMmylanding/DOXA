// Sincroniza automáticamente el footer de todas las páginas con el de index.html cuando se sirve por HTTP(S).
(function () {
    if (window.location.protocol !== 'http:' && window.location.protocol !== 'https:') return;

    function syncFooterFromIndex() {
        var currentFooter = document.querySelector('footer.gallery-footer');
        if (!currentFooter) return;

        fetch('index.html', { cache: 'no-store' })
            .then(function (res) { return res.ok ? res.text() : null; })
            .then(function (html) {
                if (!html) return;
                var match = html.match(/<footer\b[^>]*class="[^"]*gallery-footer[^"]*"[^>]*>([\s\S]*?)<\/footer>/i);
                if (!match) return;
                var nextHtml = match[1].trim();
                if (currentFooter.innerHTML.trim() !== nextHtml) {
                    currentFooter.innerHTML = match[1];
                }
            })
            .catch(function () {
                // Si falla la carga, se conserva el footer estático idéntico embebido en el HTML.
            });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', syncFooterFromIndex);
    } else {
        syncFooterFromIndex();
    }
})();
