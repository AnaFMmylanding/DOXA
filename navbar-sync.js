// Sincroniza y unifica el menú del cuadrado amarillo y la cesta en todas las páginas según index.html.
(function () {
    function rewriteRelativeIndexAnchors(container) {
        if (!container) return;
        container.querySelectorAll('a[href]').forEach(function (a) {
            var href = a.getAttribute('href');
            if (href === '#menu-productos' || href === '#reservasProductsNav') {
                a.setAttribute('href', 'index.html' + href);
            }
        });
    }

    function markCurrentPageLink(menuEl) {
        if (!menuEl) return;
        var page = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();
        menuEl.querySelectorAll('.navbar-link').forEach(function (link) {
            var href = (link.getAttribute('href') || '').toLowerCase();
            if (href === page) {
                link.classList.add('active');
            } else {
                link.classList.remove('active');
            }
        });
    }

    function readCartLines() {
        try {
            var saved = localStorage.getItem('doxa_cart_lines');
            if (!saved) return [];
            var parsed = JSON.parse(saved);
            if (!Array.isArray(parsed)) return [];
            var clean = parsed.filter(function (l) {
                return l && typeof l === 'object' && (l.explicit || l.isGift) && (parseInt(l.qty || l.quantity, 10) || 0) > 0;
            });
            if (clean.length !== parsed.length) {
                localStorage.setItem('doxa_cart_lines', JSON.stringify(clean));
            }
            return clean;
        } catch (e) {
            return [];
        }
    }

    function renderUnifiedCartDropdown() {
        var wrap = document.getElementById('cartDropdownItemsWrap');
        var totalEl = document.getElementById('cartDropdownTotal');
        if (!wrap) return;

        var lines = readCartLines();
        if (lines.length === 0) {
            wrap.innerHTML = '<div style="color: rgba(255,255,255,0.7); font-size: 13px; text-align: center; padding: 14px 0; font-family: \'Lato\', sans-serif;">Tu cesta está vacía.</div>';
            if (totalEl) totalEl.textContent = '0.00€';
            return;
        }

        var total = 0;
        var html = '';
        lines.forEach(function (item, idx) {
            var qty = parseInt(item.qty || item.quantity, 10) || 1;
            var price = parseFloat(item.unitPrice || item.price) || 0;
            var subtotal = price * qty;
            total += subtotal;

            var img = item.productImage || 'Doxa.png';
            var name = item.productName || item.title || 'DOXA';
            if (item.varietyName && item.varietyName !== item.productName) {
                name += ' ' + item.varietyName;
            }
            var recipientHtml = item.recipientName
                ? '<span class="cart-dropdown-recipient">para ' + item.recipientName + '</span>'
                : '';

            html += '<div class="cart-dropdown-item">' +
                '<img src="' + img + '" alt="' + name + '" class="cart-dropdown-thumb" onerror="this.src=\'Doxa.png\'">' +
                '<span class="cart-dropdown-qty">' + qty + 'x</span>' +
                '<div class="cart-dropdown-info">' +
                '<span class="cart-dropdown-name">' + name + '</span>' +
                recipientHtml +
                '</div>' +
                '<span class="cart-dropdown-price">' + subtotal.toFixed(2) + '€</span>' +
                '<button type="button" class="cart-dropdown-del-btn" data-cart-del-idx="' + idx + '" title="Eliminar este artículo">&times;</button>' +
                '</div>';
        });

        wrap.innerHTML = html;
        if (totalEl) totalEl.textContent = total.toFixed(2) + '€';
    }

    function updateUnifiedCartBadge() {
        var lines = readCartLines();
        var count = lines.reduce(function (sum, item) {
            return sum + (parseInt(item.qty || item.quantity, 10) || 0);
        }, 0);

        document.querySelectorAll('.navbar-cart-badge').forEach(function (badge) {
            badge.textContent = count > 0 ? String(count) : '';
        });

        document.querySelectorAll('.navbar-cart-btn').forEach(function (btn) {
            if (count > 0) {
                btn.classList.add('has-items');
            } else {
                btn.classList.remove('has-items');
            }
            btn.style.removeProperty('display');
        });

        renderUnifiedCartDropdown();
    }

    function closeMenu() {
        var menu = document.getElementById('navbarMenu');
        var toggle = document.getElementById('mobileToggle');
        var overlay = document.getElementById('navbarOverlay');
        var cartDrop = document.getElementById('navbarCartDropdown');
        if (menu) menu.classList.remove('active');
        if (toggle) toggle.classList.remove('active');
        if (overlay && (!cartDrop || !cartDrop.classList.contains('active'))) {
            overlay.classList.remove('active');
            document.body.classList.remove('menu-open');
        }
    }

    function closeCartDropdown() {
        var cartDrop = document.getElementById('navbarCartDropdown');
        var overlay = document.getElementById('navbarOverlay');
        var menu = document.getElementById('navbarMenu');
        if (cartDrop) cartDrop.classList.remove('active');
        if (overlay && (!menu || !menu.classList.contains('active'))) {
            overlay.classList.remove('active');
            document.body.classList.remove('menu-open');
        }
    }

    function bindDelegatedNavControls() {
        if (window.__doxaUnifiedNavBound) return;
        window.__doxaUnifiedNavBound = true;

        // Reemplazar listeners locales antiguos en #mobileToggle y .navbar-cart-btn para evitar doble disparo
        var oldToggle = document.getElementById('mobileToggle');
        if (oldToggle && oldToggle.parentNode) {
            var cleanToggle = oldToggle.cloneNode(true);
            oldToggle.parentNode.replaceChild(cleanToggle, oldToggle);
        }
        document.querySelectorAll('.navbar-cart-btn').forEach(function (btn) {
            if (btn.parentNode) {
                var cleanBtn = btn.cloneNode(true);
                btn.parentNode.replaceChild(cleanBtn, btn);
            }
        });

        document.addEventListener('click', function (e) {
            var delBtn = e.target.closest('[data-cart-del-idx]');
            if (delBtn) {
                e.preventDefault();
                e.stopPropagation();
                var idx = parseInt(delBtn.getAttribute('data-cart-del-idx'), 10);
                var lines = readCartLines();
                if (!isNaN(idx) && idx >= 0 && idx < lines.length) {
                    lines.splice(idx, 1);
                    localStorage.setItem('doxa_cart_lines', JSON.stringify(lines));
                    updateUnifiedCartBadge();
                    if (typeof window.renderReservasGiftsList === 'function') window.renderReservasGiftsList();
                    if (typeof window.updateOrderSummary === 'function') window.updateOrderSummary();
                }
                return;
            }

            var toggleBtn = e.target.closest('#mobileToggle');
            if (toggleBtn) {
                e.preventDefault();
                e.stopPropagation();
                closeCartDropdown();
                var menu = document.getElementById('navbarMenu');
                var overlay = document.getElementById('navbarOverlay');
                if (menu) {
                    var isOpen = menu.classList.toggle('active');
                    toggleBtn.classList.toggle('active', isOpen);
                    if (overlay) overlay.classList.toggle('active', isOpen);
                    document.body.classList.toggle('menu-open', isOpen);
                }
                return;
            }

            var cartBtn = e.target.closest('.navbar-cart-btn');
            if (cartBtn) {
                e.preventDefault();
                e.stopPropagation();
                closeMenu();
                var cartDrop = document.getElementById('navbarCartDropdown');
                var overlayEl = document.getElementById('navbarOverlay');
                if (cartDrop) {
                    var willOpen = !cartDrop.classList.contains('active');
                    if (willOpen) {
                        renderUnifiedCartDropdown();
                        cartDrop.classList.add('active');
                        if (overlayEl) overlayEl.classList.add('active');
                        document.body.classList.add('menu-open');
                    } else {
                        closeCartDropdown();
                    }
                }
                return;
            }

            if (e.target.closest('#navbarOverlay') || e.target.closest('.navbar-menu .navbar-link')) {
                closeMenu();
                closeCartDropdown();
                return;
            }

            var openDrop = document.getElementById('navbarCartDropdown');
            var openMenu = document.getElementById('navbarMenu');
            if (openDrop && openDrop.classList.contains('active') && !openDrop.contains(e.target)) {
                closeCartDropdown();
            }
            if (openMenu && openMenu.classList.contains('active') && !openMenu.contains(e.target)) {
                closeMenu();
            }
        });

        window.updateNavbarCartBadge = updateUnifiedCartBadge;
        window.renderCartDropdownPreview = renderUnifiedCartDropdown;
        window.addEventListener('storage', updateUnifiedCartBadge);
        window.addEventListener('pageshow', updateUnifiedCartBadge);
        updateUnifiedCartBadge();
    }

    function syncNavbarFromIndex() {
        var navEl = document.getElementById('mainNavbar');
        if (!navEl) return;

        if (window.location.protocol !== 'http:' && window.location.protocol !== 'https:') {
            bindDelegatedNavControls();
            return;
        }

        fetch('index.html', { cache: 'no-store' })
            .then(function (res) { return res.ok ? res.text() : null; })
            .then(function (html) {
                if (!html) return;
                var navMatch = html.match(/<nav\b[^>]*id="mainNavbar"[^>]*>([\s\S]*?)<\/nav>/i);
                if (!navMatch) return;

                var temp = document.createElement('div');
                temp.innerHTML = navMatch[1];

                var srcMenu = temp.querySelector('#navbarMenu');
                var dstMenu = navEl.querySelector('#navbarMenu');
                if (srcMenu && dstMenu) {
                    rewriteRelativeIndexAnchors(srcMenu);
                    markCurrentPageLink(srcMenu);
                    if (dstMenu.innerHTML.trim() !== srcMenu.innerHTML.trim()) {
                        dstMenu.innerHTML = srcMenu.innerHTML;
                    }
                }

                var srcDrop = temp.querySelector('#navbarCartDropdown');
                var dstDrop = navEl.querySelector('#navbarCartDropdown');
                if (srcDrop && dstDrop && dstDrop.innerHTML.trim() !== srcDrop.innerHTML.trim()) {
                    dstDrop.innerHTML = srcDrop.innerHTML;
                }

                updateUnifiedCartBadge();
            })
            .catch(function () {
                // Mantiene el marcado estático si no es accesible por fetch.
            })
            .finally(function () {
                bindDelegatedNavControls();
            });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', syncNavbarFromIndex);
    } else {
        syncNavbarFromIndex();
    }
})();
