(function () {
    const mobileMenuRoot = document.getElementById('mobile-nav-menu');
    const mainView = document.getElementById('mobile-nav-main-view');
    const categoryView = document.getElementById('mobile-category-browser');
    const promotionView = document.getElementById('mobile-promotion-browser');
    const accountView = document.getElementById('mobile-account-browser');

    if (!mobileMenuRoot || !mainView || !categoryView || !promotionView || !accountView) return;

    const views = {
        'category': { 
            view: categoryView, 
            chips: document.getElementById('mobile-category-chips'), 
            content: document.getElementById('mobile-category-content'), 
            backBtn: document.getElementById('mobile-category-back') 
        },
        'promotion': { 
            view: promotionView, 
            chips: document.getElementById('mobile-promotion-chips'), 
            content: document.getElementById('mobile-promotion-content'), 
            backBtn: document.getElementById('mobile-promotion-back') 
        },
        'account': { 
            view: accountView, 
            backBtn: document.getElementById('mobile-account-back') 
        },
        'search': {
            view: document.getElementById('mobile-search-browser'),
            backBtn: document.getElementById('mobile-search-back')
        }
    };

    const TOFFIN_MENU_DATA = [
        { label: 'Beranda', href: 'index.html' },
        { label: 'Kategori', action: 'open-category-browser' },
        { label: 'Brand', href: 'brand.html' },
        { label: 'Promo', action: 'open-promotion-browser' }
    ];

    const MOBILE_PROMOTION_BROWSER_DATA = [
        {
            key: 'product-bundle', label: 'Product Bundle', sectionTitle: 'Product Bundle',
            items: [
                { label: 'Toffin for Home', href: 'product-bundle.html', image: 'images/product1.png' },
                { label: 'Toffin for Cafe', href: 'product-bundle.html', image: 'images/product1.png' },
                { label: 'Toffin for Office', href: 'product-bundle.html', image: 'images/product1.png' },
                { label: 'Toffin for Ingredients', href: 'product-bundle.html', image: 'images/product1.png' },
                { label: 'Toffin for Kitchen', href: 'product-bundle.html', image: 'images/product1.png' },
                { label: 'Toffin for Gelateria', href: 'product-bundle.html', image: 'images/product1.png' }
            ]
        },
        {
            key: 'promotion-program', label: 'Promo Program', sectionTitle: 'Promotion Program',
            items: [
                { label: 'Promo', href: 'promotion.html', image: 'images/product1.png' }
            ]
        }
    ];

    // Kategori: pohon lengkap, sama dengan filter daftar produk (CATS di tf-plp.js). Produksi: dari kategori Odoo.
    // Induk tanpa sub-kategori ditampilkan sebagai satu ubin dengan namanya sendiri. Foto masih contoh.
    const CATEGORY_TREE = [
        ['Beverage Maker', []],
        ['Coffee Machine', ['Home Espresso Machine', 'Commercial Espresso Machine', 'Fully Automatic Machine', 'Automatic Coffee Brewers', 'Accessories & Parts']],
        ['Ingredients', ['Sauce', 'Syrup', 'Coffee Beans', 'Bakery Ingredients', 'Pure Extract', 'Concentrate', 'Powder', 'Ancillary', 'Amarena Cherry']],
        ['Coffee Grinder', ['Manual Grinders', 'Espresso Grinders', 'Accessories & Parts']],
        ['Water Treatment', []],
        ['Manual Brew', ['Pour Over', 'Immersion', 'Coffee Press', 'Kettle', 'Server', 'Scale', 'Tea Equipment', 'Cold Brew Coffee', 'Syphon & Beam Heater', 'Paper Filter', 'Accessories & Parts']],
        ['Gelato & Soft Ice', ['Gelato Machine', 'Soft Ice Machine', 'Gelato Ingredients', 'Soft Ice Ingredients', 'Accessories']],
        ['Hot Kitchen Equipment', ['Oven', 'Dishwasher', 'Griddle', 'Burner', 'Fryer', 'Pasta Cooker', 'Grill', 'Wok', 'Toaster', 'Other Equipment']],
        ['Cold Kitchen Equipment', ['Chiller & Freezer', 'Ice Maker', 'Juicer & Blender', 'Pastry Showcase']],
        ['Other Equipment', ['Sinks & Taps', 'Serveware', 'Cream Dispenser', 'Soda Maker', 'Drink Mixer', 'Food Service', 'Safety', 'Cleaning', 'Utility Refuse']],
        ['Cleaner', []],
        ['SMEG', ['Coffee', 'Blender & Juicer', 'Kitchen', 'Bakeware', 'MDA']]
    ];
    function catHref(name) { return 'product-list.html?cat=' + encodeURIComponent(name); }
    const MOBILE_CATEGORY_BROWSER_DATA = CATEGORY_TREE.map(function (c, i) {
        return {
            key: 'cat-' + i, label: c[0], sectionTitle: c[0], titleHref: catHref(c[0]),
            items: (c[1].length ? c[1] : [c[0]]).map(function (s) { return { label: s, href: catHref(s), image: 'images/product1.png' }; })
        };
    });

    // Generic show view
    function showMobileView(viewKey) {
        mainView.classList.remove('is-active');
        Object.keys(views).forEach(key => {
            if (key === viewKey) {
                views[key].view.hidden = false;
                views[key].view.classList.add('is-active');
            } else {
                views[key].view.hidden = true;
                views[key].view.classList.remove('is-active');
            }
        });
    }

    function hideMobileView(viewKey) {
        if (typeof closeAllBottomSheets === 'function') closeAllBottomSheets();
        setTimeout(function () {
            views[viewKey].view.classList.remove('is-active');
            views[viewKey].view.hidden = true;
            mainView.classList.add('is-active');
        }, 400);
    }

    // Generic render browser
    function renderBrowserData(data, containerPrefix) {
        const chipsContainer = views[containerPrefix].chips;
        const contentContainer = views[containerPrefix].content;
        
        chipsContainer.innerHTML = '';
        contentContainer.innerHTML = '';

        data.forEach(function (section, index) {
            const chip = document.createElement('button');
            chip.type = 'button';
            chip.className = 'tf-mnav__chip' + (index === 0 ? ' is-active' : '');
            chip.textContent = section.label;
            chip.setAttribute('data-target', section.key);
            chipsContainer.appendChild(chip);

            const sectionEl = document.createElement('section');
            sectionEl.className = 'tf-mnav__section';
            sectionEl.id = `mobile-${containerPrefix}-section-${section.key}`;
            sectionEl.hidden = index !== 0;

            const header = document.createElement('div');
            header.className = 'tf-mnav__section-head';

            const title = document.createElement('h3');
            title.className = 'tf-mnav__section-title';
            if (section.titleHref) {   /* layar Kategori: judul = tautan ke seluruh induk kategori (tanpa "Lihat semua") */
                const tl = document.createElement('a');
                tl.href = section.titleHref;
                tl.textContent = section.sectionTitle;
                title.appendChild(tl);
            } else {
                title.textContent = section.sectionTitle;
            }
            header.appendChild(title);

            const grid = document.createElement('div');
            grid.className = 'tf-mnav__grid';

            section.items.forEach(function (item) {
                const card = document.createElement('a');
                card.className = 'tf-mnav__card';
                card.href = item.href || '#';

                const imageWrap = document.createElement('span');
                imageWrap.className = 'tf-mnav__card-img';

                const image = document.createElement('img');
                image.src = item.image;
                image.alt = item.label;
                imageWrap.appendChild(image);

                const label = document.createElement('span');
                label.className = 'tf-mnav__card-label';
                label.textContent = item.label;

                card.appendChild(imageWrap);
                card.appendChild(label);
                grid.appendChild(card);
            });

            sectionEl.appendChild(header);
            sectionEl.appendChild(grid);
            contentContainer.appendChild(sectionEl);
        });

        views[containerPrefix].backBtn.addEventListener('click', () => hideMobileView(containerPrefix));

        chipsContainer.addEventListener('click', function (event) {
            const chip = event.target.closest('.tf-mnav__chip');
            if (!chip) return;

            const targetKey = chip.getAttribute('data-target');

            chipsContainer.querySelectorAll('.tf-mnav__chip').forEach(function (item) {
                item.classList.toggle('is-active', item === chip);
            });

            contentContainer.querySelectorAll('.tf-mnav__section').forEach(function (section) {
                section.hidden = section.id !== `mobile-${containerPrefix}-section-${targetKey}`;
            });
        });
    }

    function createMainMenuList(items, level) {
        const list = document.createElement('ul');
        list.className = 'tf-mnav__sublist level-' + level;

        items.forEach(function (item) {
            const li = document.createElement('li');
            li.className = 'tf-mnav__item' + (item.children && item.children.length ? ' has-children' : '');
            li.setAttribute('data-level', String(level));

            if (item.action) {
                const button = document.createElement('button');
                button.type = 'button';
                button.className = 'tf-mnav__link';
                button.setAttribute('data-mobile-action', item.action);
                button.textContent = item.label;
                li.appendChild(button);
            } else if (item.children && item.children.length) {
                const button = document.createElement('button');
                button.type = 'button';
                button.className = 'tf-mnav__toggle';
                button.setAttribute('aria-expanded', 'false');

                const labelSpan = document.createElement('span');
                labelSpan.textContent = item.label;
                button.appendChild(labelSpan);

                const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
                icon.setAttribute('class', 'tf-i');
                icon.setAttribute('aria-hidden', 'true');
                icon.innerHTML = '<use href="#i-chevron-down"/>';
                button.appendChild(icon);

                const panel = document.createElement('div');
                panel.className = 'tf-mnav__panel';
                panel.style.display = 'none';
                panel.appendChild(createMainMenuList(item.children, level + 1));

                li.appendChild(button);
                li.appendChild(panel);
            } else {
                const link = document.createElement('a');
                link.className = 'tf-mnav__link';
                link.href = item.href || '#';
                if (item.isLogout) {
                    link.classList.add('tf-mnav__link--danger');
                    link.innerHTML = '<svg class="tf-i" aria-hidden="true"><use href="#i-logout"/></svg> ' + item.label;
                } else {
                    link.textContent = item.label;
                }
                li.appendChild(link);
            }

            list.appendChild(li);
        });

        return list;
    }

    function renderMobileMenu() {
        mobileMenuRoot.innerHTML = '';
        const topLevelList = createMainMenuList(TOFFIN_MENU_DATA, 0);
        while (topLevelList.firstChild) {
            mobileMenuRoot.appendChild(topLevelList.firstChild);
        }
    }

    function closeDescendants(item) {
        item.querySelectorAll('.tf-mnav__item.is-open').forEach(function (childItem) {
            childItem.classList.remove('is-open');
            const childButton = childItem.querySelector(':scope > .tf-mnav__toggle');
            const childPanel = childItem.querySelector(':scope > .tf-mnav__panel');
            if (childButton) childButton.setAttribute('aria-expanded', 'false');
            if (childPanel) childPanel.style.display = 'none';
        });
    }

    function closeSiblingItems(item) {
        const siblings = item.parentElement ? item.parentElement.children : [];
        Array.prototype.forEach.call(siblings, function (sibling) {
            if (sibling !== item) {
                sibling.classList.remove('is-open');
                const siblingButton = sibling.querySelector(':scope > .tf-mnav__toggle');
                const siblingPanel = sibling.querySelector(':scope > .tf-mnav__panel');
                if (siblingButton) siblingButton.setAttribute('aria-expanded', 'false');
                if (siblingPanel) siblingPanel.style.display = 'none';
                closeDescendants(sibling);
            }
        });
    }

    mobileMenuRoot.addEventListener('click', function (event) {
        const categoryTrigger = event.target.closest('[data-mobile-action="open-category-browser"]');
        if (categoryTrigger) {
            event.preventDefault();
            event.stopPropagation();
            showMobileView('category');
            return;
        }

        const promotionTrigger = event.target.closest('[data-mobile-action="open-promotion-browser"]');
        if (promotionTrigger) {
            event.preventDefault();
            event.stopPropagation();
            showMobileView('promotion');
            return;
        }

        const button = event.target.closest('.tf-mnav__toggle');
        if (!button) return;

        event.preventDefault();
        event.stopPropagation();

        const item = button.closest('.tf-mnav__item');
        const panel = item ? button.nextElementSibling : null;
        if (!item || !panel) return;

        const isOpen = item.classList.contains('is-open');
        closeSiblingItems(item);

        if (isOpen) {
            item.classList.remove('is-open');
            button.setAttribute('aria-expanded', 'false');
            panel.style.display = 'none';
            closeDescendants(item);
        } else {
            item.classList.add('is-open');
            button.setAttribute('aria-expanded', 'true');
            panel.style.display = 'block';
        }
    });

    document.addEventListener('click', function (e) {
        const triggers = [
            { id: '#btn-bottom-nav-category', view: 'category' },
            { id: '#btn-bottom-nav-promo', view: 'promotion' },
            { id: '#btn-bottom-nav-account', view: 'account' },
            { id: '#btn-open-mobile-search', view: 'search' }
        ];

        for (let trigger of triggers) {
            const btn = e.target.closest(trigger.id);
            if (btn) {
                e.preventDefault();
                if (typeof openBottomSheet === 'function' && typeof menuSheet !== 'undefined') {
                    openBottomSheet(menuSheet);
                }
                showMobileView(trigger.view);
                return;
            }
        }
    });

    if (views.account.backBtn) {
        views.account.backBtn.addEventListener('click', () => hideMobileView('account'));
    }
    if (views.search.backBtn) {
        views.search.backBtn.addEventListener('click', () => hideMobileView('search'));
    }

    // Layar Kategori: rel induk kategori di kiri + grid sub-kategori 3 kolom di kanan (gaya di tf-layout.css, .tf-mnav__view--rail)
    categoryView.classList.add('tf-mnav__view--rail');

    // Initialize
    renderMobileMenu();
    renderBrowserData(MOBILE_CATEGORY_BROWSER_DATA, 'category');
    renderBrowserData(MOBILE_PROMOTION_BROWSER_DATA, 'promotion');

})();
