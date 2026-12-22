        /* ============ قائمة التنقل للهاتف المحمول ============ */
        const mobileMenuBtn = document.getElementById('mobileMenuBtn');
        const mainNav = document.getElementById('mainNav');

        mobileMenuBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            const isOpen = mainNav.classList.toggle('mobile-open');
            mobileMenuBtn.setAttribute('aria-expanded', isOpen);
        });

        mainNav.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                mainNav.classList.remove('mobile-open');
                mobileMenuBtn.setAttribute('aria-expanded', 'false');
            });
        });

        /* ============ التحكم بقائمة الحساب وتسجيل الدخول ============ */
        const accountTrigger = document.getElementById('accountTrigger');
        const accountDropdown = document.getElementById('accountDropdown');
        const loggedInView = document.getElementById('loggedInView');
        const guestView = document.getElementById('guestView');
        const logoutBtn = document.getElementById('logoutBtn');
        const openLoginModalBtn = document.getElementById('openLoginModalBtn');
        const loginModal = document.getElementById('loginModal');
        const closeLoginModal = document.getElementById('closeLoginModal');
        const loginForm = document.getElementById('loginForm');
        const displayUserName = document.getElementById('displayUserName');
        const displayUserEmail = document.getElementById('displayUserEmail');
        const loginNameInput = document.getElementById('loginName');
        const loginPhoneInput = document.getElementById('loginPhone');

        accountTrigger.addEventListener('click', (e) => {
            e.stopPropagation();
            mainNav.classList.remove('mobile-open');
            const isOpen = accountDropdown.classList.toggle('open');
            accountTrigger.classList.toggle('active', isOpen);
            accountTrigger.setAttribute('aria-expanded', isOpen);
        });

        document.addEventListener('click', (e) => {
            if (!accountDropdown.contains(e.target) && !accountTrigger.contains(e.target)) {
                accountDropdown.classList.remove('open');
                accountTrigger.classList.remove('active');
                accountTrigger.setAttribute('aria-expanded', 'false');
            }
            if (!mainNav.contains(e.target) && !mobileMenuBtn.contains(e.target)) {
                mainNav.classList.remove('mobile-open');
                mobileMenuBtn.setAttribute('aria-expanded', 'false');
            }
        });

        logoutBtn.addEventListener('click', () => {
            loggedInView.style.display = 'none';
            guestView.style.display = 'block';
            displayUserName.textContent = 'زائر';
            displayUserEmail.textContent = 'تم حفظ السلة والتفضيلات تلقائياً';
            try {
                localStorage.removeItem('bags_user_v1');
            } catch (err) {}
        });

        // استعادة حالة تسجيل الدخول إن وُجدت (الافتراضي: تسجيل خروج)
        try {
            const savedUser = JSON.parse(localStorage.getItem('bags_user_v1') || 'null');
            if (savedUser && savedUser.loggedIn) {
                displayUserName.textContent = savedUser.name || 'مستخدم مسجّل';
                displayUserEmail.textContent = savedUser.phone || 'تم تسجيل الدخول بنجاح';
                guestView.style.display = 'none';
                loggedInView.style.display = 'block';
            } else {
                loggedInView.style.display = 'none';
                guestView.style.display = 'block';
            }
        } catch (err) {
            loggedInView.style.display = 'none';
            guestView.style.display = 'block';
        }

        openLoginModalBtn.addEventListener('click', () => {
            accountDropdown.classList.remove('open');
            accountTrigger.classList.remove('active');
            loginModal.classList.add('open');
        });

        closeLoginModal.addEventListener('click', () => {
            loginModal.classList.remove('open');
        });

        loginModal.addEventListener('click', (e) => {
            if (e.target === loginModal) {
                loginModal.classList.remove('open');
            }
        });

        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const nameVal = loginNameInput.value.trim();
            const phoneVal = loginPhoneInput.value.trim();

            displayUserName.textContent = nameVal || 'مستخدم مسجّل';
            displayUserEmail.textContent = phoneVal || 'تم تسجيل الدخول بنجاح';

            try {
                localStorage.setItem('bags_user_v1', JSON.stringify({
                    loggedIn: true,
                    name: nameVal,
                    phone: phoneVal
                }));
            } catch (err) {}

            loginModal.classList.remove('open');
            guestView.style.display = 'none';
            loggedInView.style.display = 'block';
            accountDropdown.classList.add('open');
            accountTrigger.classList.add('active');
        });

        /* ============ التحكم بصفحة سلة المشتريات ============ */
        const cartTrigger = document.getElementById('cartTrigger');
        const dropdownCartBtn = document.getElementById('dropdownCartBtn');
        const homePageView = document.getElementById('homePageView');
        const cartPageView = document.getElementById('cartPageView');
        const backToShopBtn = document.getElementById('backToShopBtn');
        const emptyBackBtn = document.getElementById('emptyBackBtn');
        const navHomeLink = document.getElementById('navHomeLink');
        const logoLink = document.getElementById('logoLink');
        const cartBadge = document.getElementById('cartBadge');
        const cartItemsList = document.getElementById('cartItemsList');
        const cartLayout = document.getElementById('cartLayout');
        const cartEmpty = document.getElementById('cartEmpty');
        const cartSubtotal = document.getElementById('cartSubtotal');
        const cartShipping = document.getElementById('cartShipping');
        const cartTotal = document.getElementById('cartTotal');
        const checkoutBtn = document.getElementById('checkoutBtn');

        const USD_TO_IQD_RATE = 1310;
        const STORAGE_KEYS = {
            cart: 'bags_cart_v1',
            currency: 'bags_currency_v1',
            visitorId: 'bags_visitor_id_v1',
            theme: 'bags_theme',
            activePage: 'bags_active_page_v1'
        };

        const DEFAULT_CART_ITEMS = [];

        function loadSavedData(key, fallback) {
            try {
                const raw = localStorage.getItem(key);
                return raw ? JSON.parse(raw) : fallback;
            } catch (e) {
                return fallback;
            }
        }

        function saveData(key, value) {
            try {
                localStorage.setItem(key, JSON.stringify(value));
            } catch (e) {}
        }

        // إنشاء معرّف زائر تلقائي وحفظه بدون تسجيل دخول
        let visitorId = null;
        try {
            visitorId = localStorage.getItem(STORAGE_KEYS.visitorId);
            if (!visitorId) {
                visitorId = 'guest_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
                localStorage.setItem(STORAGE_KEYS.visitorId, visitorId);
            }
        } catch (e) {
            visitorId = 'guest_local';
        }

        let currentCurrency = loadSavedData(STORAGE_KEYS.currency, 'IQD');
        if (currentCurrency !== 'IQD' && currentCurrency !== 'USD') {
            currentCurrency = 'IQD';
        }

        /* ===== تصاميم قياس 40x50 =====
           code  : رمز داخلي للتاجر فقط (لا يظهر للمشتري أبدًا)
           name  : اسم العرض الذي يراه المشتري. التصميم الفارغ (بدون name و image) لا يظهر في المتجر
           sub   : سطر فرعي تحت الاسم (اختياري)
           image : رابط/مسار الصورة (مثال 'images/A2.jpg')
           image2: صورة الوجه الثاني للكيس (تُستخدم في عرض 3D). إن لم تُوضع يظهر نفس الوجه الأول على الخلف
           view3d: [وجه1, وجه2] اختياري: صور نظيفة بدون خلفية لعرض 3D بدل image/image2
           hole  : اختياري: مكان فتحة اليد [x0,y0,x1,y1] كنسب من الوجه الأول (من الزاوية العليا اليمنى لليسار والأعلى للأسفل)، وتُقص نفس الفتحة تلقائياً في الوجه الثاني. null لإلغائها
           badge : شارة على الصورة (اختياري، مثل 'وصل حديثاً')
           cat   : فئة الشريط: 'women' نسائي | 'men' رجالي | 'kids' أطفال | 'sport' رياضي | 'general' عام (الافتراضي women)
           stock : الكمية المتوفرة. 0 = نفد                                           */
        const SIZE_40X50_PRICE_IQD = 3500;
        /* الخصم التراكمي لقياس 40x50: كل قطعة تالية أرخص بـ STEP حتى تصل إلى MIN */
        const SIZE_40X50_DISCOUNT_STEP_IQD = 20;
        const SIZE_40X50_MIN_PRICE_IQD = 3000;
        function pieceUnitPrice(k) { return Math.max(SIZE_40X50_MIN_PRICE_IQD, SIZE_40X50_PRICE_IQD - SIZE_40X50_DISCOUNT_STEP_IQD * k); }
        function piecesCost(startIndex, qty) { let t = 0; for (let i = 0; i < qty; i++) t += pieceUnitPrice(startIndex + i); return t; }
        const DESIGNS_40X50 = [
            { code: 'A1', name: 'حقيبة mavi', sub: 'عارضة محجبة بحقيبة خضراء ولافتة زرقاء', image: 'images/A1.jpg', view3d: null, badge: 'وصل حديثاً', stock: 100 },
            { code: 'A2',  name: 'حقيبة SUNFASHION', sub: 'عارضة بالنقاب في الصحراء بألوان وردية وغروب', image: 'images/A2.jpg', badge: 'جديد', stock: 100 },
            { code: 'A3',  name: 'حقيبة Fashion Style', sub: 'عارضة محجبة بتصميم أنيق وعبارات عصرية', image: 'images/A3.jpg', badge: 'جديد', stock: 100 },
            { code: 'A4',  name: 'حقيبة Do What You Love', sub: 'ورود وقلوب وهدايا على خلفية وردية', image: 'images/A4.jpg', badge: '', stock: 100 },
            { code: 'A5',  name: 'حقيبة Women Fashion', sub: 'مجلة أزياء نسائية بصور وعناوين عصرية', image: 'images/A5.jpg', cat: 'women', badge: '', stock: 100 },
            { code: 'A6',  name: '', sub: '', image: '', badge: '', stock: 100 },
            { code: 'A7',  name: 'حقيبة ZARA الحمراء', sub: 'عارضة بوشاح ونظارة على خلفية بيضاء وأحمر', image: 'images/A7.jpg', cat: 'women', badge: '', stock: 100 },
            { code: 'A8',  name: 'حقيبة QUIKSILVER', sub: 'أزياء رجالية بشريط عمودي ولافتة زرقاء', image: 'images/A8.jpg', cat: 'men', badge: '', stock: 100 },
            { code: 'A9',  name: 'حقيبة NIKE Just Do It', sub: 'تصميم رياضي أحمر بشعار أبيض', image: 'images/A9.jpg', cat: 'sport', badge: '', stock: 100 },
            { code: 'A10', name: '', sub: '', image: '', badge: '', stock: 100 },
            { code: 'A11',  name: 'حقيبة Happy Halloween', sub: 'شخصيات أطفال كرتونية على خلفية داكنة', image: 'images/A11.jpg', cat: 'kids', badge: '', stock: 100 },
            { code: 'A12',  name: 'حقيبة Wilson للأطفال', sub: 'أطفال بحقائب مدرسية ولافتة حمراء', image: 'images/A12.jpg', cat: 'kids', badge: '', stock: 100 },
            { code: 'A13', name: 'حقيبة أزياء رجالية', sub: 'وجهان: Alberta Ferretti وPaul Smith بتصميم رجالي أنيق', image: 'images/A13.jpg', image2: 'images/A13-2.jpg', cat: 'men', badge: '', stock: 100 },
            { code: 'A14', name: '', sub: '', image: '', badge: '', stock: 100 },
            { code: 'A15', name: 'حقيبة Welcome Spring', sub: 'أزهار بيضاء وأوراق خضراء بأجواء الربيع', image: 'images/A15.jpg', cat: 'general', badge: '', stock: 100 },
            { code: 'A16', name: 'حقيبة Thank You', sub: 'عبارات شكر ملوّنة على خلفية سوداء', image: 'images/A16.jpg', cat: 'general', badge: '', stock: 100 },
            { code: 'A17', name: 'حقيبة MANGO', sub: 'عارضة بفستان أسود وشريط أزرق عمودي', image: 'images/A17.jpg', cat: 'women', badge: '', stock: 100 },
            { code: 'A18', name: 'حقيبة DeFacto', sub: 'عارضة بوشاح أزرق وحقيبة يد', image: 'images/A18.jpg', cat: 'women', badge: '', stock: 100 },
            { code: 'A19', name: '', sub: '', image: '', badge: '', stock: 100 },
            { code: 'A20', name: '', sub: '', image: '', badge: '', stock: 100 },
            { code: 'A21', name: 'حقيبة الوشاح الكلاسيكي', sub: 'عارضة بوشاح بني مزخرف على خلفية هادئة', image: 'images/A21.jpg', cat: 'women', badge: '', stock: 100 },
            { code: 'A22', name: '', sub: '', image: '', badge: '', stock: 100 },
            { code: 'A23', name: 'حقيبة Timberland', sub: 'أزياء رجالية بجاكيت جلدي وشريط أسود', image: 'images/A23.jpg', cat: 'men', badge: '', stock: 100 },
            { code: 'A24', name: '', sub: '', image: '', badge: '', stock: 100 },
            { code: 'A25', name: '', sub: '', image: '', badge: '', stock: 100 },
            { code: 'A26', name: '', sub: '', image: '', badge: '', stock: 100 },
            { code: 'A27', name: '', sub: '', image: '', badge: '', stock: 100 },
            { code: 'A28', name: '', sub: '', image: '', badge: '', stock: 100 },
            { code: 'A29', name: '', sub: '', image: '', badge: '', stock: 100 },
            { code: 'A30', name: '', sub: '', image: '', badge: '', stock: 100 }
        ];
        DESIGNS_40X50.forEach((d, i) => { d.n = i + 1; d.cartId = d.n === 1 ? 4050 : 405000 + d.n; });
        const designVisible = d => !!(d.name && d.image);
        const designByN = n => DESIGNS_40X50.find(d => d.n === Number(n) && designVisible(d));
        const designByCartId = id => DESIGNS_40X50.find(d => d.cartId === id) || (typeof DESIGNS_20X30 !== 'undefined' ? (DESIGNS_20X30.find(d => d.cartId === id) || DESIGNS_30X40.find(d => d.cartId === id)) : undefined);
        /* A1: نفس الصورة للوجهين في عرض 3D */
        DESIGNS_40X50[0].view3d = [DESIGNS_40X50[0].image, DESIGNS_40X50[0].image];
        let currentDesign = DESIGNS_40X50[0];
        /* ===== تصاميم قياس 20x30 (10 خانات: C1 إلى C10) =====
           نفس حقول DESIGNS_40X50. الخانة الفارغة (بدون name و image) لا تظهر في المتجر حتى تُملأ.
           hole: اختياري؛ الافتراضي HOLE_20X30 أدناه. تُقص الفتحة في وجهي الكيس معاً في عرض 3D.
           cm  : أبعاد الكيس الحقيقية [العرض, الطول] بالسنتيمتر، تُستخدم لتصغير حجمه في عرض 3D نسبةً إلى 40x50 */
        const SIZE_20X30_PRICE_IQD = 1500; /* ⚠️ سعر مؤقت: عدّله حسب سعر قياس 20x30 */
        const DESIGNS_20X30 = [
            { code: 'C1',  name: 'حقيبة هدايا ورود For You', sub: 'ورود وردية وزرقاء بتصميم أنيق', image: 'images/C1.jpg', badge: 'جديد', cat: 'general', stock: 100 },
            { code: 'C2',  name: 'حقيبة هدايا For you الحمراء', sub: 'هدايا وقلوب بتصميم أحمر مميز', image: 'images/C2.jpg', badge: 'جديد', cat: 'general', stock: 100 },
            { code: 'C3',  name: 'حقيبة قلوب حمراء', sub: 'قلوب حمراء على خلفية وردية ناعمة', image: 'images/C3.jpg', badge: 'جديد', cat: 'general', stock: 100 },
            { code: 'C4',  name: 'حقيبة هدية HAPPY HOLIDAYS', sub: 'علبة هدية بألوان بنفسجية وزهرية وتركوازية', image: 'images/C4.jpg', badge: 'جديد', cat: 'general', stock: 100 },
            { code: 'C5',  name: 'حقيبة عطر Valentine\'s Day', sub: 'عطر وزهور الكرز على خلفية وردية', image: 'images/C5.jpg', badge: 'جديد', cat: 'general', stock: 100 },
            { code: 'C6',  name: 'حقيبة قلب الزهور', sub: 'قلب من زهور الكرز على خلفية مخططة', image: 'images/C6.jpg', badge: 'جديد', cat: 'general', stock: 100 },
            { code: 'C7',  name: 'حقيبة الورد الأحمر', sub: 'ورود حمراء على خلفية بيضاء رخامية', image: 'images/C7.jpg', badge: 'جديد', cat: 'general', stock: 100 },
            { code: 'C8',  name: '', sub: '', image: '', badge: '', stock: 100 },
            { code: 'C9',  name: '', sub: '', image: '', badge: '', stock: 100 },
            { code: 'C10', name: '', sub: '', image: '', badge: '', stock: 100 }
        ];
        /* فتحة اليد لقياس 20x30 فقط (مقاسة من كيس حقيقي): [x0,y0,x1,y1] كنسب من الوجه. تُطبَّق تلقائياً على C1–C10 ما لم يُحدَّد hole خاص بالتصميم */
        const HOLE_20X30 = [0.31, 0.147, 0.73, 0.22];
        DESIGNS_20X30.forEach((d, i) => { d.n = i + 1; d.size = '20x30'; d.cm = [20, 30]; d.cartId = 203000 + d.n; if (d.hole === undefined) d.hole = HOLE_20X30; });
        const design20ByN = n => DESIGNS_20X30.find(d => d.n === Number(n) && designVisible(d));
        /* ===== تصاميم قياس 30x40 (10 خانات: b1 إلى b10) =====
           نفس حقول DESIGNS_20X30. الخانة الفارغة (بدون name و image) لا تظهر في المتجر حتى تُملأ بعد رفع الصور. */
        const SIZE_30X40_PRICE_IQD = 3000;
        const DESIGNS_30X40 = [
            { code: 'b1',  name: 'حقيبة الفيل الملوّن', sub: 'نقوش هندية زاهية على خلفية بنفسجية', image: 'images/b1.jpg', badge: '', stock: 100 },
            { code: 'b2',  name: 'حقيبة الزهور الوردية', sub: 'زهور وردية صغيرة على خلفية كريمية', image: 'images/b2.jpg', badge: '', stock: 100 },
            { code: 'b3',  name: 'حقيبة أدوات المكياج', sub: 'أحمر شفاه وفرش ومكياج بألوان وردية', image: 'images/b3.jpg', badge: '', stock: 100 },
            { code: 'b4',  name: 'حقيبة الورود الفاخرة', sub: 'ورود بنفسجية ووردية على خلفية رمادية', image: 'images/b4.jpg', badge: '', stock: 100 },
            { code: 'b5',  name: 'حقيبة SURPRISE', sub: 'بالونات ملونة وهدية على خلفية بيضاء', image: 'images/b5.jpg', badge: '', stock: 100 },
            { code: 'b6',  name: 'حقيبة الأزهار الليلية', sub: 'أزهار ملوّنة على خلفية سوداء', image: 'images/b6.jpg', badge: '', stock: 100 },
            { code: 'b7',  name: 'حقيبة Love', sub: 'أزهار حمراء وكلمة Love على خلفية رمادية فاتحة', image: 'images/b7.jpg', badge: '', stock: 100 },
            { code: 'b8',  name: '', sub: '', image: '', badge: '', stock: 100 },
            { code: 'b9',  name: '', sub: '', image: '', badge: '', stock: 100 },
            { code: 'b10', name: '', sub: '', image: '', badge: '', stock: 100 }
        ];
        /* فتحة اليد لقياس 30x40 فقط (مقاسة من كيس حقيقي): [x0,y0,x1,y1] كنسب من الوجه. تُطبَّق تلقائياً على b1–b10.
           ⚠️ الصور يجب أن تُقصّ على حدود الكيس (بدون هوامش شفافة) وبحافة بيضاء رفيعة، فالنسب محسوبة على الصورة كاملة */
        const HOLE_30X40 = [0.36, 0.10, 0.675, 0.162];
        DESIGNS_30X40.forEach((d, i) => { d.n = i + 1; d.size = '30x40'; d.cm = [30, 40]; d.cartId = 304000 + d.n; if (d.hole === undefined) d.hole = HOLE_30X40; });
        const design30ByN = n => DESIGNS_30X40.find(d => d.n === Number(n) && designVisible(d));
        const isFixedSize = d => !!d && (d.size === '20x30' || d.size === '30x40');
        const fixedPriceIqd = d => d.size === '30x40' ? SIZE_30X40_PRICE_IQD : SIZE_20X30_PRICE_IQD;
        const designsBySize = k => k === '20x30' ? DESIGNS_20X30 : k === '30x40' ? DESIGNS_30X40 : [];

        let cartItems = loadSavedData(STORAGE_KEYS.cart, DEFAULT_CART_ITEMS);
        if (!Array.isArray(cartItems)) {
            cartItems = [...DEFAULT_CART_ITEMS];
        }
        cartItems = cartItems.filter(it => {
            if (it && [1, 2, 3].includes(it.id)) return false;
            const dd = it && designByCartId(it.id);
            if (!dd) return true;
            if (!designVisible(dd) || dd.stock <= 0) return false;
            it.priceIqd = isFixedSize(dd) ? fixedPriceIqd(dd) : SIZE_40X50_PRICE_IQD;
            it.stock = dd.stock;
            it.name = dd.name + ' - قياس ' + (dd.size || '40x50');
            it.qty = Math.min(it.qty, dd.stock);
            return it.qty > 0;
        });

        const SHIPPING_COST_IQD = 5000;

        function convertPrice(amountIqd) {
            if (currentCurrency === 'USD') {
                return Number((amountIqd / USD_TO_IQD_RATE).toFixed(2));
            }
            return Math.round(amountIqd);
        }

        function formatPrice(amountIqd) {
            if (currentCurrency === 'USD') {
                const usdVal = (amountIqd / USD_TO_IQD_RATE).toFixed(2);
                return `$${usdVal}`;
            }
            return `${Math.round(amountIqd).toLocaleString('en-US')} د.ع`;
        }

        const is40x50Item = item => { const d = designByCartId(item.id); return !!d && !isFixedSize(d); };
        function pieces40x50InCart(excludeId) { return cartItems.reduce((n, it) => n + (is40x50Item(it) && it.id !== excludeId ? it.qty : 0), 0); }
        function lineTotal(item) {
            if (!is40x50Item(item)) return item.priceIqd * item.qty;
            let idx = 0;
            for (const it of cartItems) { if (it === item) break; if (is40x50Item(it)) idx += it.qty; }
            return piecesCost(idx, item.qty);
        }
        function cartDiscountIqd() { return cartItems.reduce((d, it) => d + (is40x50Item(it) ? SIZE_40X50_PRICE_IQD * it.qty - lineTotal(it) : 0), 0); }

        function renderCart() {
            const dp = document.getElementById('detailProductPrice');
            /* سعر القطعة يُحدَّث في updateDetailQtyUI */
            document.querySelectorAll('.shelf-price').forEach(e => { e.textContent = formatPrice(pieceUnitPrice(pieces40x50InCart())); });
            if (window.__hmRefreshPrices) window.__hmRefreshPrices();
            document.querySelectorAll('.price-20x30').forEach(e => { e.textContent = formatPrice(e.dataset.iqd ? Number(e.dataset.iqd) : SIZE_20X30_PRICE_IQD); });
            if (typeof updateDetailQtyUI === 'function') updateDetailQtyUI();
            const totalQty = cartItems.reduce((sum, item) => sum + item.qty, 0);
            cartBadge.textContent = totalQty;
            cartBadge.style.display = totalQty > 0 ? 'flex' : 'none';

            if (cartItems.length === 0) {
                cartLayout.style.display = 'none';
                cartEmpty.style.display = 'block';
                return;
            }

            cartLayout.style.display = 'grid';
            cartEmpty.style.display = 'none';

            cartItemsList.innerHTML = cartItems.map(item => `
                <div class="cart-item" data-id="${item.id}">
                    <div class="item-main">
                        <div class="item-thumb">
                            ${(() => { const dd = designByCartId(item.id); return dd && dd.image ? `<img src="${dd.image}" alt="">` : `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                                <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
                                <line x1="3" y1="6" x2="21" y2="6"></line>
                                <path d="M16 10a4 4 0 0 1-8 0"></path>
                            </svg>`; })()}
                        </div>
                        <div class="item-details">
                            <h3>${item.name}</h3>
                            <p>${item.desc}</p>
                            <div class="item-price">${(() => { const lt = lineTotal(item), full = item.priceIqd * item.qty; return lt < full ? `<s class="item-old">${formatPrice(full)}</s> ${formatPrice(lt)}` : formatPrice(lt); })()}</div>
                        </div>
                    </div>
                    <div class="item-actions">
                        <div class="qty-control">
                            <button type="button" class="qty-btn" onclick="updateQty(${item.id}, 1)">+</button>
                            <span class="qty-value">${item.qty}</span>
                            <button type="button" class="qty-btn" onclick="updateQty(${item.id}, -1)">-</button>
                        </div>
                        <button type="button" class="remove-item-btn" title="حذف المنتج" onclick="removeItem(${item.id})">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                                <polyline points="3 6 5 6 21 6"></polyline>
                                <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path>
                                <path d="M10 11v6"></path>
                                <path d="M14 11v6"></path>
                                <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"></path>
                            </svg>
                        </button>
                    </div>
                </div>
            `).join('');

            const subtotalIqd = cartItems.reduce((sum, item) => sum + lineTotal(item), 0);
            cartSubtotal.textContent = formatPrice(subtotalIqd);
            const _dsc = cartDiscountIqd();
            document.getElementById('cartDiscountRow').style.display = _dsc > 0 ? '' : 'none';
            document.getElementById('cartDiscount').textContent = '-' + formatPrice(_dsc);
            cartShipping.textContent = formatPrice(SHIPPING_COST_IQD);
            cartTotal.textContent = formatPrice(subtotalIqd + SHIPPING_COST_IQD);
        }

        function updateQty(id, delta) {
            const item = cartItems.find(i => i.id === id);
            if (!item) return;
            if (delta > 0 && item.stock && item.qty >= item.stock) return;
            item.qty += delta;
            if (item.qty <= 0) {
                cartItems = cartItems.filter(i => i.id !== id);
            }
            saveData(STORAGE_KEYS.cart, cartItems);
            renderCart();
        }

        function removeItem(id) {
            cartItems = cartItems.filter(i => i.id !== id);
            saveData(STORAGE_KEYS.cart, cartItems);
            renderCart();
        }

        /* ===== سجل التنقل: كل صفحة تُضاف لسجل المتصفح ليعمل زر الرجوع خطوة بخطوة ===== */
        function navHash(h) {
            if (window.location.hash === h) return;
            if (!window.location.hash) { history.replaceState(null, '', h); return; }
            history.pushState({ app: 1 }, '', h);
        }
        function navBack(fallback) {
            if (history.state && history.state.app) history.back(); else fallback();
        }

                function showCartPage(scroll = true) {
            hideContactPage();
            hideSize40x50Page();
            hideProductDetailPage();
            accountDropdown.classList.remove('open');
            accountTrigger.classList.remove('active');
            mainNav.classList.remove('mobile-open');
            homePageView.style.display = 'none';
            cartPageView.classList.add('active');
            cartTrigger.classList.add('active');
            navHomeLink.classList.remove('active');
            savePage('cart');
            navHash('#cart');
            renderCart();
            if (scroll) window.scrollTo({ top: 0, behavior: 'smooth' });
        }

        function showHomePage(scroll = true) {
            hideContactPage();
            hideSize40x50Page();
            hideProductDetailPage();
            cartPageView.classList.remove('active');
            homePageView.style.display = 'block';
            cartTrigger.classList.remove('active');
            navHomeLink.classList.add('active');
            savePage('home');
            navHash('#home');
            if (scroll) window.scrollTo({ top: 0, behavior: 'smooth' });
        }

        cartTrigger.addEventListener('click', showCartPage);
        dropdownCartBtn.addEventListener('click', showCartPage);
        backToShopBtn.addEventListener('click', () => navBack(showHomePage));
        emptyBackBtn.addEventListener('click', showHomePage);
        navHomeLink.addEventListener('click', (e) => {
            e.preventDefault();
            showHomePage();
        });
        logoLink.addEventListener('click', (e) => {
            e.preventDefault();
            showHomePage();
        });

        const WHATSAPP_NUMBER = '9647770543019';

        const custPhone = document.getElementById('custPhone');
        const custGov = document.getElementById('custGov');
        const custArea = document.getElementById('custArea');
        const checkoutHint = document.getElementById('checkoutHint');
        function isCheckoutFormValid() {
            return /^\d{10}$/.test(custPhone.value) && custGov.value !== '' && custArea.value.trim() !== '';
        }
        function updateCheckoutState() {
            const ok = isCheckoutFormValid();
            checkoutBtn.disabled = !ok;
            checkoutHint.style.display = ok ? 'none' : 'block';
        }
        custPhone.addEventListener('input', () => {
            custPhone.value = custPhone.value.replace(/[\u0660-\u0669]/g, d => d.charCodeAt(0) - 0x0660).replace(/\D/g, '').slice(0, 10);
            updateCheckoutState();
        });
        custGov.addEventListener('change', updateCheckoutState);
        custArea.addEventListener('input', updateCheckoutState);
        updateCheckoutState();

        /* ----- تحويل المبلغ إلى كلمات (عربي) ----- */
        function arabicWords(num) {
            num = Math.floor(Math.abs(num));
            if (num === 0) return 'صفر';
            const ones = ['', 'واحد', 'اثنان', 'ثلاثة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'ثمانية', 'تسعة', 'عشرة', 'أحد عشر', 'اثنا عشر', 'ثلاثة عشر', 'أربعة عشر', 'خمسة عشر', 'ستة عشر', 'سبعة عشر', 'ثمانية عشر', 'تسعة عشر'];
            const tens = ['', '', 'عشرون', 'ثلاثون', 'أربعون', 'خمسون', 'ستون', 'سبعون', 'ثمانون', 'تسعون'];
            const hundreds = ['', 'مائة', 'مائتان', 'ثلاثمائة', 'أربعمائة', 'خمسمائة', 'ستمائة', 'سبعمائة', 'ثمانمائة', 'تسعمائة'];
            function chunk(n) {
                const parts = [];
                const h = Math.floor(n / 100), r = n % 100;
                if (h) parts.push(hundreds[h]);
                if (r) {
                    if (r < 20) parts.push(ones[r]);
                    else {
                        const u = r % 10, t = Math.floor(r / 10);
                        parts.push(u ? ones[u] + ' و' + tens[t] : tens[t]);
                    }
                }
                return parts.join(' و');
            }
            const scales = [
                { v: 1e9, one: 'مليار', two: 'ملياران', few: 'مليارات', many: 'مليار' },
                { v: 1e6, one: 'مليون', two: 'مليونان', few: 'ملايين', many: 'مليون' },
                { v: 1e3, one: 'ألف', two: 'ألفان', few: 'آلاف', many: 'ألف' }
            ];
            const out = [];
            let rest = num;
            scales.forEach(sc => {
                const g = Math.floor(rest / sc.v);
                rest = rest % sc.v;
                if (!g) return;
                if (g === 1) out.push(sc.one);
                else if (g === 2) out.push(sc.two);
                else if (g <= 10) out.push(chunk(g) + ' ' + sc.few);
                else out.push(chunk(g) + ' ' + sc.many);
            });
            if (rest) out.push(chunk(rest));
            return out.join(' و');
        }

        function amountInWords(amountIqd) {
            if (currentCurrency === 'USD') {
                const usd = Number((amountIqd / USD_TO_IQD_RATE).toFixed(2));
                const dollars = Math.floor(usd);
                const cents = Math.round((usd - dollars) * 100);
                let t = arabicWords(dollars) + ' دولار أمريكي';
                if (cents) t += ' و' + arabicWords(cents) + ' سنت';
                return t + ' فقط لا غير';
            }
            return arabicWords(Math.round(amountIqd)) + ' دينار عراقي فقط لا غير';
        }

        const confirmOverlay = document.getElementById('confirmOverlay');
        const closeConfirm = () => confirmOverlay.classList.remove('show');

        function buildOrderMessage(orderNo) {
            const subtotalIqd = cartItems.reduce((sum, item) => sum + lineTotal(item), 0);
            const totalIqd = subtotalIqd + SHIPPING_COST_IQD;
            const currencyLabel = currentCurrency === 'USD' ? 'USD' : 'د.ع';

            const itemsText = cartItems.map(item => (
                `الطلب: ${item.name}\n` +
                `العدد: ${item.qty}\n` +
                `السعر: ${convertPrice(lineTotal(item))} ${currencyLabel}`
            )).join('\n\n');

            const message =
                (orderNo ? `رقم الطلب: ${orderNo}\n\n` : '') +
                `${itemsText}\n\n` +
                (cartDiscountIqd() > 0 ? `الخصم التراكمي: ${convertPrice(cartDiscountIqd())} ${currencyLabel}\n` : '') +
                `التوصيل: ${convertPrice(SHIPPING_COST_IQD)} ${currencyLabel}\n` +
                `السعر الاجمالي: ${convertPrice(totalIqd)} ${currencyLabel}\n\n` +
                `رقم الهاتف: +964${custPhone.value}\n` +
                `المحافظة: ${custGov.value}\n` +
                `المنطقة: ${custArea.value.trim()}`;

            return message;
        }

        /* ===== إرسال الطلب تلقائياً للتاجر (تيليجرام عبر الوسيط) =====
           ضع رابط الوسيط (Cloudflare Worker) هنا. إذا تُرك فارغاً أو فشل الإرسال يُفتح واتساب كبديل. */
        const ORDER_ENDPOINT = (window.SITE_CONFIG && window.SITE_CONFIG.orderEndpoint) || '';
        function openWhatsAppOrder(message) {
            window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
        }
        document.getElementById('successHomeBtn').addEventListener('click', () => closeOrderSuccess(true));
        document.getElementById('successOverlay').addEventListener('click', (e) => { if (e.target.id === 'successOverlay') closeOrderSuccess(false); });
        function showOrderSuccess(orderNo) {
            document.getElementById('successOrderNo').textContent = orderNo;
            document.getElementById('successOverlay').classList.add('show');
        }
        function closeOrderSuccess(goHome) {
            document.getElementById('successOverlay').classList.remove('show');
            if (goHome) showHomePage();
        }
        async function submitOrder() {
            const orderNo = 'AR-' + String(Date.now()).slice(-6);
            const message = buildOrderMessage(orderNo);
            if (!ORDER_ENDPOINT) { openWhatsAppOrder(message); return; }
            const btn = document.getElementById('checkoutBtn') || checkoutBtn;
            const oldText = btn.textContent;
            btn.disabled = true; btn.textContent = 'جارٍ إرسال الطلب...';
            try {
                const ctrl = new AbortController(); const to = setTimeout(() => ctrl.abort(), 15000);
                const res = await fetch(ORDER_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message }), signal: ctrl.signal });
                clearTimeout(to);
                if (!res.ok) throw new Error('HTTP ' + res.status);
                cartItems.length = 0; saveData(STORAGE_KEYS.cart, cartItems); renderCart();
                custPhone.value = ''; custGov.value = ''; custArea.value = '';
                showOrderSuccess(orderNo);
            } catch (err) {
                showToast('تعذّر الإرسال المباشر، سيُفتح واتساب لإتمام الطلب');
                openWhatsAppOrder(message);
            } finally {
                btn.textContent = oldText; btn.disabled = false;
                if (typeof updateCheckoutState === 'function') updateCheckoutState();
            }
        }


        checkoutBtn.addEventListener('click', () => {
            if (cartItems.length === 0 || !isCheckoutFormValid()) return;
            const subtotalIqd = cartItems.reduce((sum, item) => sum + lineTotal(item), 0);
            const totalIqd = subtotalIqd + SHIPPING_COST_IQD;
            document.getElementById('confirmAmountNum').textContent = formatPrice(totalIqd);
            document.getElementById('confirmAmountWords').textContent = amountInWords(totalIqd);
            confirmOverlay.classList.add('show');
        });
        document.getElementById('confirmCancelBtn').addEventListener('click', closeConfirm);
        confirmOverlay.addEventListener('click', (e) => { if (e.target === confirmOverlay) closeConfirm(); });
        document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeConfirm(); });
        document.getElementById('confirmContinueBtn').addEventListener('click', () => {
            closeConfirm();
            if (cartItems.length === 0 || !isCheckoutFormValid()) return;
            submitOrder();
        });

        /* ============ صفحة التواصل ============ */
        const phoneTrigger = document.getElementById('phoneTrigger');
        const contactPageView = document.getElementById('contactPageView');
        const contactBackBtn = document.getElementById('contactBackBtn');
        const navContactLink = document.querySelector('nav a[href="#contact"]');

        function showContactPage(scroll = true) {
            hideSize40x50Page();
            hideProductDetailPage();
            accountDropdown.classList.remove('open');
            accountTrigger.classList.remove('active');
            mainNav.classList.remove('mobile-open');
            homePageView.style.display = 'none';
            cartPageView.classList.remove('active');
            cartTrigger.classList.remove('active');
            contactPageView.classList.add('active');
            phoneTrigger.classList.add('active');
            navHomeLink.classList.remove('active');
            savePage('contact');
            navHash('#contact');
            if (scroll) window.scrollTo({ top: 0, behavior: 'smooth' });
        }

        function hideContactPage() {
            contactPageView.classList.remove('active');
            phoneTrigger.classList.remove('active');
        }

        phoneTrigger.addEventListener('click', (e) => {
            e.preventDefault();
            showContactPage();
        });

        if (navContactLink) {
            navContactLink.addEventListener('click', (e) => {
                e.preventDefault();
                showContactPage();
            });
        }

        contactBackBtn.addEventListener('click', () => {
            hideContactPage();
            showHomePage();
        });

        /* ============ صفحة قياس 40x50 ============ */
        const catSize40x50 = document.getElementById('catSize40x50');
        const size40x50PageView = document.getElementById('size40x50PageView');
        const size40x50BackBtn = document.getElementById('size40x50BackBtn');
        const productDetailPageView = document.getElementById('productDetailPageView');
        const productDetailBackBtn = document.getElementById('productDetailBackBtn');

        const SHELVES = [
            { key: 'women',   title: 'تصاميم نسائية' },
            { key: 'men',     title: 'تصاميم رجالية' },
            { key: 'kids',    title: 'تصاميم أطفال' },
            { key: 'sport',   title: 'تصاميم رياضية' },
            { key: 'general', title: 'تصاميم عامة' }
        ];
        function renderDesignsGrid() {
            const grid = document.getElementById('modelsGrid');
            if (!grid) return;
            const vis = DESIGNS_40X50.filter(designVisible);
            grid.innerHTML = '';
            SHELVES.forEach(sh => {
                const list = vis.filter(d => (d.cat || 'women') === sh.key);
                const shelf = document.createElement('section');
                shelf.className = 'shelf'; shelf.dataset.shelf = sh.key;
                shelf.innerHTML = '<div class="shelf-head"><h2 class="shelf-title"></h2><button type="button" class="shelf-all">عرض الكل</button></div><div class="shelf-track"></div>';
                shelf.querySelector('.shelf-title').textContent = sh.title;
                const track = shelf.querySelector('.shelf-track');
                if (!list.length) {
                    for (let i = 0; i < 3; i++) {
                        const c = document.createElement('div'); c.className = 'p-card soon';
                        c.innerHTML = '<div class="p-tile"><b>✨</b>قريباً</div><div class="p-name">تصاميم جديدة</div><div class="p-sub">قيد الإضافة</div>';
                        track.appendChild(c);
                    }
                    shelf.querySelector('.shelf-all').style.visibility = 'hidden';
                }
                list.forEach((d, i) => {
                    const out = d.stock <= 0;
                    const card = document.createElement('div');
                    card.className = 'p-card'; card.setAttribute('role', 'button'); card.tabIndex = 0;
                    card.style.animationDelay = (i * 60) + 'ms';
                    card.innerHTML = '<div class="p-tile">' + (d.badge ? '<span class="p-badge"></span>' : '') + '<img alt=""><button type="button" class="p-add" aria-label="أضف للسلة">+</button></div><div class="p-name"></div><div class="p-sub"></div><div class="p-price"></div>';
                    const bd = card.querySelector('.p-badge'); if (bd) bd.textContent = d.badge;
                    const im = card.querySelector('img'); im.src = d.image; im.alt = d.name;
                    card.querySelector('.p-name').textContent = d.name;
                    const sub = card.querySelector('.p-sub'); sub.textContent = out ? 'نفد' : ('قياس 40×50 سم' + (d.sub ? ' • ' + d.sub : '')); if (out) sub.classList.add('p-out');
                    const pr = card.querySelector('.p-price'); pr.className = 'p-price shelf-price'; pr.textContent = formatPrice(SIZE_40X50_PRICE_IQD);
                    const add = card.querySelector('.p-add'); if (out) add.disabled = true;
                    add.addEventListener('click', (e) => {
                        e.stopPropagation();
                        fillDetailPage(d);
                        if (addSize40x50Product(1)) showToast('تمت إضافة ' + d.name + ' إلى السلة');
                    });
                    card.addEventListener('click', () => showProductDetailPage(true, d));
                    card.addEventListener('keydown', (e) => { if (e.key === 'Enter') showProductDetailPage(true, d); });
                    track.appendChild(card);
                });
                shelf.querySelector('.shelf-all').addEventListener('click', (e) => {
                    const on = shelf.classList.toggle('expanded');
                    e.currentTarget.textContent = on ? 'عرض أقل' : 'عرض الكل';
                });
                grid.appendChild(shelf);
            });
        }

        function fillDetailPage(d) {
            currentDesign = d;
            document.getElementById('detailProductTitle').textContent = d.name;
            document.getElementById('detailSub').textContent = d.sub || '';
            document.getElementById('detailSub').style.display = d.sub ? '' : 'none';
            const bd = document.getElementById('detailBadge');
            bd.textContent = d.badge || ''; bd.style.display = d.badge ? '' : 'none';
            const im = document.getElementById('detailProductImg'); if (im.getAttribute('src') !== d.image) im.src = d.image; im.alt = d.name;
            const st = document.getElementById('detailStatus');
            st.textContent = d.stock > 0 ? 'متوفر الآن' : 'نفد';
            st.style.color = d.stock > 0 ? '' : '#ef4444';
            const is20 = isFixedSize(d);
            document.getElementById('detailSizeSpec').textContent = is20 ? d.cm[0] + '×' + d.cm[1] + ' سم' : '40×50 سم';
            document.getElementById('detailDiscNote').style.display = is20 ? 'none' : 'block';
            detailQty = 1;
            if (typeof updateDetailQtyUI === 'function') updateDetailQtyUI();
        }

        function showProductDetailPage(scroll = true, design) {
            if (design) fillDetailPage(design);
            const hashN = '#product-' + (currentDesign.size || '40x50') + '-' + currentDesign.n;
            hideContactPage();
            hideSize40x50Page();
            accountDropdown.classList.remove('open');
            accountTrigger.classList.remove('active');
            mainNav.classList.remove('mobile-open');
            homePageView.style.display = 'none';
            cartPageView.classList.remove('active');
            cartTrigger.classList.remove('active');
            if (productDetailPageView) {
                productDetailPageView.classList.add('active');
            }
            navHomeLink.classList.remove('active');
            savePage(hashN.slice(1));
            navHash(hashN);
            if (scroll) window.scrollTo({ top: 0, behavior: 'smooth' });
        }

        function hideProductDetailPage() {
            hideSizeGenericPage();
            if (productDetailPageView) {
                productDetailPageView.classList.remove('active');
            }
        }

        if (productDetailBackBtn) {
            productDetailBackBtn.addEventListener('click', () => {
                const wasSize = currentDesign && currentDesign.size;
                navBack(() => {
                    hideProductDetailPage();
                    if (isFixedSize(currentDesign)) showSizeGenericPage(wasSize); else showSize40x50Page();
                });
            });
        }

        function showSize40x50Page(scroll = true) {
            hideContactPage();
            hideProductDetailPage();
            accountDropdown.classList.remove('open');
            accountTrigger.classList.remove('active');
            mainNav.classList.remove('mobile-open');
            homePageView.style.display = 'none';
            cartPageView.classList.remove('active');
            cartTrigger.classList.remove('active');
            size40x50PageView.classList.add('active');
            navHomeLink.classList.remove('active');
            savePage('size-40x50');
            navHash('#size-40x50');
            if (scroll) window.scrollTo({ top: 0, behavior: 'smooth' });
        }

        function hideSize40x50Page() {
            hideSizeGenericPage();
            if (size40x50PageView) {
                size40x50PageView.classList.remove('active');
            }
        }

        if (catSize40x50) {
            catSize40x50.addEventListener('click', (e) => {
                e.preventDefault();
                showSize40x50Page();
            });
        }

        if (size40x50BackBtn) {
            size40x50BackBtn.addEventListener('click', () => {
                hideSize40x50Page();
            hideProductDetailPage();
                showCatsPage();
            });
        }

        const addSize40x50ToCartBtn = document.getElementById('addSize40x50ToCartBtn');
        const buySize40x50NowBtn = document.getElementById('buySize40x50NowBtn');
        const showcaseToast = document.getElementById('showcaseToast');

        let detailQty = 1;
        const DETAIL_QTY_MAX = 99;
        const detailMax = () => Math.max(0, Math.min(DETAIL_QTY_MAX, currentDesign.stock));
        const detailCartItem = () => cartItems.find(i => i.id === currentDesign.cartId);
        function updateDetailQtyUI() {
            const it = detailCartItem();
            if (it) detailQty = it.qty;          // المنتج في السلة: العدّاد يعكس كمية السلة
            const v = document.getElementById('detailQtyValue');
            const t = document.getElementById('detailTotalPrice');
            const m = document.getElementById('detailQtyMinus');
            const p = document.getElementById('detailQtyPlus');
            if (v) v.textContent = detailQty;
            const is20 = isFixedSize(currentDesign);
            if (t) t.textContent = formatPrice(is20 ? fixedPriceIqd(currentDesign) * detailQty : piecesCost(pieces40x50InCart(currentDesign.cartId), detailQty));
            const dpr = document.getElementById('detailProductPrice');
            if (dpr && is20) dpr.textContent = formatPrice(fixedPriceIqd(currentDesign));
            else if (dpr) {
                const others = pieces40x50InCart(currentDesign.cartId);
                const u = pieceUnitPrice(others + Math.max(0, (it ? it.qty : detailQty) - 1));
                dpr.innerHTML = u < SIZE_40X50_PRICE_IQD ? `<s style="opacity:.55;font-size:15px;font-weight:600;margin-inline-end:8px">${formatPrice(SIZE_40X50_PRICE_IQD)}</s>${formatPrice(u)}` : formatPrice(u);
            }
            if (m) m.disabled = !it && detailQty <= 1;
            if (p) p.disabled = detailQty >= detailMax();
            const out = currentDesign.stock <= 0;
            const addBtn = document.getElementById('addSize40x50ToCartBtn');
            if (addBtn) {
                addBtn.textContent = it ? 'في السلة ✓' : 'أضف إلى السلة';
                addBtn.disabled = out || !!it; addBtn.style.opacity = (out || it) ? '.6' : ''; addBtn.style.cursor = (out || it) ? 'default' : '';
            }
            const buyBtn = document.getElementById('buySize40x50NowBtn');
            if (buyBtn) { buyBtn.disabled = out; buyBtn.style.opacity = out ? '.5' : ''; buyBtn.style.cursor = out ? 'not-allowed' : ''; }
        }
        function changeDetailQty(delta) {
            const it = detailCartItem();
            if (it) {                              // تعديل مباشر على السلة
                if (delta > 0) {
                    if (it.qty >= detailMax()) return;
                    it.qty++; it.stock = currentDesign.stock;
                } else if (it.qty > 1) {
                    it.qty--;
                } else {
                    cartItems = cartItems.filter(i => i !== it);
                    detailQty = 1;
                    showToast('تمت إزالة المنتج من السلة');
                }
                saveData(STORAGE_KEYS.cart, cartItems);
                renderCart();
            } else {
                const n = detailQty + delta;
                if (n < 1 || n > detailMax()) return;
                detailQty = n; updateDetailQtyUI();
            }
        }
        const detailQtyMinusBtn = document.getElementById('detailQtyMinus');
        const detailQtyPlusBtn = document.getElementById('detailQtyPlus');
        if (detailQtyMinusBtn) detailQtyMinusBtn.addEventListener('click', () => changeDetailQty(-1));
        if (detailQtyPlusBtn) detailQtyPlusBtn.addEventListener('click', () => changeDetailQty(1));

        function addSize40x50Product(qty = detailQty) {
            const d = currentDesign;
            if (!d || d.stock <= 0) return 0;
            const existing = cartItems.find(i => i.id === d.cartId);
            const already = existing ? existing.qty : 0;
            const qtyToAdd = Math.min(qty, d.stock - already);
            if (qtyToAdd <= 0) { showToast('وصلت للحد الأقصى المتوفر من هذا النموذج'); return 0; }
            if (existing) {
                existing.qty += qtyToAdd;
                existing.stock = d.stock;
            } else {
                cartItems.push({
                    id: d.cartId,
                    name: d.name + ' - قياس ' + (d.size || '40x50'),
                    desc: isFixedSize(d) ? 'مقاس ' + d.cm[0] + '×' + d.cm[1] + ' سم - أفضل جودة' : 'مقاس 40×50 سم - أفضل جودة',
                    priceIqd: isFixedSize(d) ? fixedPriceIqd(d) : SIZE_40X50_PRICE_IQD,
                    qty: qtyToAdd,
                    stock: d.stock
                });
            }
            saveData(STORAGE_KEYS.cart, cartItems);
            renderCart();
            return qtyToAdd;
        }

        function showToast(msg) {
            if (!showcaseToast) return;
            showcaseToast.textContent = msg;
            showcaseToast.classList.add('show');
            setTimeout(() => showcaseToast.classList.remove('show'), 2200);
        }

        if (addSize40x50ToCartBtn) {
            addSize40x50ToCartBtn.addEventListener('click', () => {
                const n = addSize40x50Product(); if (n) showToast(`تمت إضافة ${n} من ${currentDesign.name} (${currentDesign.size || '40x50'}) إلى السلة`);
            });
        }

        if (buySize40x50NowBtn) {
            buySize40x50NowBtn.addEventListener('click', () => {
                if (detailCartItem()) { showCartPage(); return; }   // موجود في السلة: انتقال فقط بدون إضافة
                if (addSize40x50Product()) showCartPage();
            });
        }


        /* ============ مبدّل العملة (في السلة والإعدادات فقط) ============ */
        const currIqdBtn = document.getElementById('currIqdBtn');
        const currUsdBtn = document.getElementById('currUsdBtn');
        const currencyRateNote = document.getElementById('currencyRateNote');
        function syncSettingsLabels() {
            if (typeof syncSettingsUI === 'function' && document.getElementById('setCurIqd')) syncSettingsUI();
        }

        function setCurrency(currency) {
            currentCurrency = currency;
            saveData(STORAGE_KEYS.currency, currentCurrency);
            const isUsd = currency === 'USD';
            if (currIqdBtn) currIqdBtn.classList.toggle('active', !isUsd);
            if (currUsdBtn) currUsdBtn.classList.toggle('active', isUsd);
            if (currencyRateNote) {
                currencyRateNote.textContent = isUsd
                    ? `1$ = ${USD_TO_IQD_RATE.toLocaleString('en-US')} د.ع`
                    : '';
            }
            syncSettingsLabels();
            renderCart();
        }

        if (currIqdBtn) currIqdBtn.addEventListener('click', () => setCurrency('IQD'));
        if (currUsdBtn) currUsdBtn.addEventListener('click', () => setCurrency('USD'));

        /* ============ الوضع الليلي والطبيعي ============ */
        const themeToggleBtn = document.getElementById('themeToggleBtn');
        const themeIconMoon = document.getElementById('themeIconMoon');
        const themeIconSun = document.getElementById('themeIconSun');

        function applyTheme(mode) {
            const isDark = mode === 'dark';
            document.body.classList.toggle('dark-mode', isDark);
            themeIconMoon.style.display = isDark ? 'none' : 'block';
            themeIconSun.style.display = isDark ? 'block' : 'none';
            themeToggleBtn.setAttribute('aria-pressed', isDark);
            themeToggleBtn.title = isDark ? 'الوضع الطبيعي' : 'الوضع الليلي';
            try {
                localStorage.setItem('bags_theme', mode);
            } catch (e) {}
        }

        let savedTheme = 'light';
        try {
            savedTheme = localStorage.getItem('bags_theme') || 'light';
        } catch (e) {}
        applyTheme(savedTheme);

        themeToggleBtn.addEventListener('click', () => {
            const nextTheme = document.body.classList.contains('dark-mode') ? 'light' : 'dark';
            applyTheme(nextTheme);
        });

        /* ============ نافذة الإعدادات ============ */
        const navSettingsLink = document.getElementById('navSettingsLink');
        const dropdownSettingsLink = document.getElementById('dropdownSettingsLink');
        const settingsModal = document.getElementById('settingsModal');

        function syncSettingsUI() {
            const dark = document.body.classList.contains('dark-mode');
            const usd = currentCurrency === 'USD';
            document.getElementById('setThemeLight').classList.toggle('active', !dark);
            document.getElementById('setThemeDark').classList.toggle('active', dark);
            document.getElementById('setCurIqd').classList.toggle('active', !usd);
            document.getElementById('setCurUsd').classList.toggle('active', usd);
            document.getElementById('settingsCurrencyLabel').textContent = usd
                ? `الأسعار بالدولار (1$ ≈ ${USD_TO_IQD_RATE.toLocaleString('en-US')} د.ع)`
                : 'الأسعار تظهر بالدينار العراقي';
        }
        function openSettings(e) {
            if (e) e.preventDefault();
            mainNav.classList.remove('mobile-open');
            mobileMenuBtn.setAttribute('aria-expanded', 'false');
            accountDropdown.classList.remove('open');
            accountTrigger.classList.remove('active');
            syncSettingsUI();
            settingsModal.classList.add('open');
        }
        function closeSettings() { settingsModal.classList.remove('open'); }

        navSettingsLink.addEventListener('click', openSettings);
        dropdownSettingsLink.addEventListener('click', openSettings);
        document.getElementById('closeSettingsModal').addEventListener('click', closeSettings);
        document.getElementById('settingsDoneBtn').addEventListener('click', closeSettings);
        settingsModal.addEventListener('click', (e) => { if (e.target === settingsModal) closeSettings(); });
        document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeSettings(); });

        document.getElementById('setThemeLight').addEventListener('click', () => { applyTheme('light'); syncSettingsUI(); });
        document.getElementById('setThemeDark').addEventListener('click', () => { applyTheme('dark'); syncSettingsUI(); });
        document.getElementById('setCurIqd').addEventListener('click', () => { setCurrency('IQD'); syncSettingsUI(); });
        document.getElementById('setCurUsd').addEventListener('click', () => { setCurrency('USD'); syncSettingsUI(); });


        /* ============ القياسات الإضافية: 30x40 و 20x30 ============ */
        const EXTRA_SIZES = {
            '30x40': { title: 'قياس 30x40', sub: 'أكياس بمقاس 30×40 سم' },
            '20x30': { title: 'قياس 20x30', sub: 'أكياس بمقاس 20×30 سم' }
        };
        const sizeGenericPageView = document.getElementById('sizeGenericPageView');

        function renderSizeGenericGrid(key) {
            const grid = document.getElementById('sizeGenericGrid'), empty = document.getElementById('sizeGenericEmpty');
            if (!grid || !empty) return;
            const list = designsBySize(key).filter(designVisible);
            grid.innerHTML = '';
            empty.style.display = list.length ? 'none' : '';
            if (!list.length) return;
            const shelf = document.createElement('section');
            shelf.className = 'shelf expanded';
            shelf.innerHTML = '<div class="shelf-track"></div>';
            const track = shelf.querySelector('.shelf-track');
            list.forEach((d, i) => {
                const out = d.stock <= 0;
                const card = document.createElement('div');
                card.className = 'p-card'; card.setAttribute('role', 'button'); card.tabIndex = 0;
                card.style.animationDelay = (i * 60) + 'ms';
                card.innerHTML = '<div class="p-tile" style="aspect-ratio:2/3">' + (d.badge ? '<span class="p-badge"></span>' : '') + '<img alt=""><button type="button" class="p-add" aria-label="أضف للسلة">+</button></div><div class="p-name"></div><div class="p-sub"></div><div class="p-price price-20x30"></div>';
                const bd = card.querySelector('.p-badge'); if (bd) bd.textContent = d.badge;
                const im = card.querySelector('img'); im.src = d.image; im.alt = d.name;
                card.querySelector('.p-name').textContent = d.name;
                const sub = card.querySelector('.p-sub'); sub.textContent = out ? 'نفد' : ('قياس ' + d.cm[0] + '×' + d.cm[1] + ' سم' + (d.sub ? ' • ' + d.sub : '')); if (out) sub.classList.add('p-out');
                { const pe = card.querySelector('.p-price'); pe.dataset.iqd = fixedPriceIqd(d); pe.textContent = formatPrice(fixedPriceIqd(d)); }
                const add = card.querySelector('.p-add'); if (out) add.disabled = true;
                add.addEventListener('click', e => { e.stopPropagation(); fillDetailPage(d); if (addSize40x50Product(1)) showToast('تمت إضافة ' + d.name + ' إلى السلة'); });
                card.addEventListener('click', () => showProductDetailPage(true, d));
                card.addEventListener('keydown', e => { if (e.key === 'Enter') showProductDetailPage(true, d); });
                track.appendChild(card);
            });
            grid.appendChild(shelf);
        }

        function hideSizeGenericPage() {
            if (sizeGenericPageView) sizeGenericPageView.classList.remove('active');
        }

        function showSizeGenericPage(key, scroll = true) {
            const cfg = EXTRA_SIZES[key];
            if (!cfg || !sizeGenericPageView) return;
            hideContactPage();
            if (size40x50PageView) size40x50PageView.classList.remove('active');
            if (productDetailPageView) productDetailPageView.classList.remove('active');
            accountDropdown.classList.remove('open');
            accountTrigger.classList.remove('active');
            mainNav.classList.remove('mobile-open');
            homePageView.style.display = 'none';
            cartPageView.classList.remove('active');
            cartTrigger.classList.remove('active');
            navHomeLink.classList.remove('active');
            document.getElementById('sizeGenericTitle').textContent = cfg.title;
            document.getElementById('sizeGenericSubtitle').textContent = cfg.sub;
            const msg = encodeURIComponent('السلام عليكم، أريد الاستفسار عن ' + cfg.title);
            document.getElementById('sizeGenericWaBtn').href = 'https://wa.me/9647770543019?text=' + msg;
            renderSizeGenericGrid(key);
            sizeGenericPageView.classList.add('active');
            savePage('size-' + key);
            navHash('#size-' + key);
            if (scroll) window.scrollTo({ top: 0, behavior: 'smooth' });
        }

        Object.keys(EXTRA_SIZES).forEach(key => {
            const c = document.getElementById('catSize' + key);
            if (c) c.addEventListener('click', e => { e.preventDefault(); showSizeGenericPage(key); });
        });
        const sizeGenericBackBtn = document.getElementById('sizeGenericBackBtn');
        if (sizeGenericBackBtn) sizeGenericBackBtn.addEventListener('click', () => showCatsPage());

        /* الصفحة الحالية تُحفظ لهذه الجلسة فقط: إعادة التحميل تبقى في نفس الصفحة، وفتح الموقع من جديد يبدأ من الرئيسية */
        function savePage(p) { updateBottomNav(p); try { sessionStorage.setItem(STORAGE_KEYS.activePage, p); } catch (e) {} }
        function loadPage() { try { return sessionStorage.getItem(STORAGE_KEYS.activePage) || 'home'; } catch (e) { return 'home'; } }
        try { localStorage.removeItem(STORAGE_KEYS.activePage); } catch (e) {}



        /* ============ صفحة القياسات + المساعد + الدوائر (v36) ============ */
        /* لتغيير صورة دائرة: ضع رابط الصورة في img بدل null | لإضافة خوارزمية بحث: عدّل kw */
        const CAT_CIRCLES = [
            { key: 'clothes',  name: 'ملابس',  sub: 'أكياس الملابس', emoji: '👗', img: null, grad: 'linear-gradient(135deg,#fde2e4,#fbcfe8)', kw: ['ملابس','قماش','فستان','ثياب','عبايه','قميص','بنطلون','جاكيت','ازياء','موضه','محل ملابس'] },
            { key: 'perfume',  name: 'عطور',   sub: 'أكياس العطور',  emoji: '🧴', img: null, grad: 'linear-gradient(135deg,#e0e7ff,#c7d2fe)', kw: ['عطر','عطور','بخور','عود','دهن','برفان','perfume'] },
            { key: 'makeup',   name: 'مكياج وعناية شخصية', sub: 'تجميل', emoji: '💄', img: null, grad: 'linear-gradient(135deg,#fce7f3,#f5d0fe)', kw: ['مكياج','عنايه','تجميل','كريم','صابون','شامبو','مستحضرات','بشره','شعر','makeup'] },
            { key: 'shoes',    name: 'أحذية',  sub: 'أكياس الأحذية', emoji: '👟', img: null, grad: 'linear-gradient(135deg,#dcfce7,#bbf7d0)', kw: ['حذاء','احذيه','صنادل','جزمه','نعال','شحاطه','كندره','shoe'] }
        ];
        const CAT_SIZES = [
            { key: '40x50', title: 'قياس 40x50', desc: 'أكياس بمقاس 40×50 سم', tag: 'الأكثر طلباً', cats: ['clothes','shoes'], kw: ['40','50','كبير','كبيره','اكبر'], img: (document.getElementById('detailProductImg')||{}).src || '', w: 40, h: 50 },
            { key: '30x40', title: 'قياس 30x40', desc: 'أكياس بمقاس 30×40 سم', tag: 'وسط', cats: ['clothes','perfume','shoes'], kw: ['30','40','وسط','متوسط','متوسطه'], img: '', w: 30, h: 40 },
            { key: '20x30', title: 'قياس 20x30', desc: 'أكياس بمقاس 20×30 سم', tag: 'صغير', cats: ['perfume','makeup'], kw: ['20','30','صغير','صغيره','اصغر','هديه'], img: '', w: 20, h: 30 }
        ];
        const catsPageView = document.getElementById('catsPageView');
        const catsState = { cat: null, q: '' };

        function normAr(t) {
            return (t || '').toLowerCase()
                .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
                .replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي')
                .replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))
                .replace(/\s+/g, ' ').trim();
        }
        function sizeLogo(z) {
            const big = z.key === '30x40';
            const c1 = big ? '#6d28d9' : '#db2777', c2 = big ? '#a78bfa' : '#fb923c', ink = big ? '#4c1d95' : '#9d174d';
            const x = big ? 25 : 32, y = big ? 24 : 32, w = big ? 54 : 40, h = big ? 70 : 58;
            const cx = x + w / 2, id = 'sl' + z.key.replace('x', '_');
            const lbl = z.key.replace('x', '×');
            return `<svg viewBox="0 0 104 104" width="100%" height="100%" aria-hidden="true">
              <defs>
                <linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c2}"/><stop offset="1" stop-color="${c1}"/></linearGradient>
                <linearGradient id="${id}s" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".38"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
              </defs>
              <ellipse cx="${cx}" cy="${y + h + 3}" rx="${w / 2 + 4}" ry="4" fill="${c1}" opacity=".18"/>
              <path d="M${cx - 10} ${y + 2} C${cx - 10} ${y - 12} ${cx + 10} ${y - 12} ${cx + 10} ${y + 2}" fill="none" stroke="${c1}" stroke-width="3.2" stroke-linecap="round"/>
              <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9" fill="url(#${id})"/>
              <rect x="${x}" y="${y}" width="${w * 0.45}" height="${h}" rx="9" fill="url(#${id}s)"/>
              <rect x="${cx - 11}" y="${y + 7}" width="22" height="6" rx="3" fill="#f5f3ff" opacity=".95"/>
              <rect x="${cx - 17}" y="${y + h / 2 - 2}" width="34" height="17" rx="8.5" fill="#fff"/>
              <text x="${cx}" y="${y + h / 2 + 10}" text-anchor="middle" font-family="Cairo, Tajawal, Arial, sans-serif" font-size="${big ? 10.5 : 10}" font-weight="800" fill="${ink}">${lbl}</text>
              <circle cx="${x + w - 9}" cy="${y + h - 9}" r="2" fill="#fff" opacity=".7"/><circle cx="${x + 9}" cy="${y + h - 9}" r="2" fill="#fff" opacity=".7"/>
              <g stroke="${c1}" stroke-width="1.6" stroke-linecap="round" fill="none" opacity=".75">
                <path d="M${x} ${y - 11}H${x + w}M${x} ${y - 14}V${y - 8}M${x + w} ${y - 14}V${y - 8}" transform="translate(0 ${big ? 0 : 1})"/>
                <path d="M${x + w + 9} ${y}V${y + h}M${x + w + 6} ${y}H${x + w + 12}M${x + w + 6} ${y + h}H${x + w + 12}"/>
              </g>
            </svg>`;
        }
        function bagSvg(w, h) {
            const sc = 70 / 50, bw = w * sc * .9, bh = h * sc * .9, x = (80 - bw) / 2, y = (80 - bh) / 2 + 4;
            return `<svg width="76" height="76" viewBox="0 0 80 80" fill="none"><rect x="${x}" y="${y}" width="${bw}" height="${bh}" rx="6" fill="#fff" stroke="#7c3aed" stroke-width="2.5"/><path d="M${40-9} ${y} v-6 a9 9 0 0 1 18 0 v6" stroke="#7c3aed" stroke-width="2.5" stroke-linecap="round"/><text x="40" y="${y + bh/2 + 4}" text-anchor="middle" direction="ltr" font-size="11" font-weight="800" fill="#4c1d95" font-family="Cairo, sans-serif">${w}×${h}</text></svg>`;
        }
        function circleHTML(c, active) {
            return `<button type="button" class="circle-item${active ? ' active' : ''}" data-cat="${c.key}"><span class="circle-ring"><span class="circle-face" style="--cg:${c.grad}">${c.img ? `<img src="${c.img}" alt="">` : c.emoji}</span></span><span class="circle-name">${c.name}</span></button>`;
        }
        function renderCircles() {
            const home = document.getElementById('homeCircles');
            if (home) home.innerHTML = CAT_CIRCLES.map(c => circleHTML(c, false)).join('');
            const box = document.getElementById('catsCircles');
            if (box) box.innerHTML = CAT_CIRCLES.map(c => circleHTML(c, catsState.cat === c.key)).join('');
        }
        function matchSizes() {
            const q = normAr(catsState.q);
            let list = CAT_SIZES.slice();
            let matchedCat = null;
            if (catsState.cat) list = list.filter(z => z.cats.includes(catsState.cat));
            if (q) {
                const words = q.split(' ').filter(Boolean);
                // هل يطابق النص صنفاً؟
                const cm = CAT_CIRCLES.filter(c => c.kw.some(k => words.some(w => w.length > 1 && (normAr(k).includes(w) || w.includes(normAr(k))))));
                if (cm.length) { matchedCat = cm; list = list.filter(z => cm.some(c => z.cats.includes(c.key))); }
                const sm = CAT_SIZES.filter(z => z.kw.some(k => words.some(w => w === normAr(k) || (w.length > 2 && normAr(k).includes(w)))));
                if (sm.length) { list = (catsState.cat ? sm.filter(z => z.cats.includes(catsState.cat)) : sm); }
                else if (!cm.length) list = [];
            }
            return { list, matchedCat };
        }
        function renderSizes() {
            const { list, matchedCat } = matchSizes();
            const box = document.getElementById('sizeRows');
            document.getElementById('catsCount').textContent = '(' + list.length + ')';
            if (!list.length) {
                box.innerHTML = `<div class="cats-empty" style="grid-column:1/-1"><b>🤔</b>لم أجد مقاساً مطابقاً لطلبك.<br>جرّب كلمة أخرى أو <a href="https://wa.me/9647770543019" target="_blank" rel="noopener">اسألنا عبر واتساب</a></div>`;
            } else {
                box.innerHTML = list.map((z, i) => `<button type="button" class="size-row" data-size="${z.key}" style="animation-delay:${i * 70}ms"><span class="size-thumb">${z.img ? `<img src="${z.img}" alt="">` : sizeLogo(z)}</span><span class="size-info"><span class="size-name">${z.title}<span class="size-tag">${z.tag}</span></span><span class="size-desc">${z.desc}</span><span class="size-avail">متوفر الآن</span></span></button>`).join('');
            }
            const bub = document.getElementById('assistBubble');
            const catName = c => c.name;
            if (catsState.q) bub.textContent = list.length ? (matchedCat ? `ممتاز! لـ «${matchedCat.map(catName).join(' و')}» أنسب ${list.length === 1 ? 'مقاس' : list.length + ' مقاسات'} هي:` : `وجدت ${list.length === 1 ? 'مقاساً واحداً' : list.length + ' مقاسات'} يناسب طلبك 👇`) : 'لم أفهم طلبك تماماً، وضّح لي أكثر 🙏';
            else if (catsState.cat) { const c = CAT_CIRCLES.find(x => x.key === catsState.cat); bub.textContent = `مقاسات «${c.name}» المناسبة 👇`; }
            else bub.textContent = 'مرحباً! في ماذا تحتاج الأكياس؟ 👋';
        }
        function setCat(key, fromUser) {
            catsState.cat = (catsState.cat === key && fromUser) ? null : key;
            renderCircles(); renderSizes();
        }
        function setQuery(q) {
            catsState.q = q;
            document.getElementById('assist').classList.toggle('has-text', !!q);
            renderSizes();
        }
        /* placeholder متحرك بشكل كتابة */
        const ASSIST_PROMPTS = ['في ماذا تحتاج الأكياس؟','أكياس عطور صغيرة…','أحتاج أكياس ملابس…','أكياس أحذية…','أكياس هدايا…'];
        let assistTimer = null;
        function startAssistTyping() {
            const inp = document.getElementById('assistInput'); let p = 0, c = 0, del = false;
            clearInterval(assistTimer);
            assistTimer = setInterval(() => {
                if (document.activeElement === inp || inp.value) { inp.placeholder = ASSIST_PROMPTS[0]; return; }
                const t = ASSIST_PROMPTS[p];
                if (!del) { c++; if (c >= t.length + 8) del = true; } else { c -= 2; if (c <= 0) { del = false; c = 0; p = (p + 1) % ASSIST_PROMPTS.length; } }
                inp.placeholder = t.slice(0, Math.max(0, Math.min(c, t.length))) + '▍';
            }, 90);
        }
        function hideCatsPage() { if (catsPageView) catsPageView.classList.remove('active'); }
        function showCatsPage(scroll = true, cat) {
            hideContactPage(); hideProductDetailPage();
            if (size40x50PageView) size40x50PageView.classList.remove('active');
            accountDropdown.classList.remove('open'); accountTrigger.classList.remove('active'); mainNav.classList.remove('mobile-open');
            homePageView.style.display = 'none';
            cartPageView.classList.remove('active'); cartTrigger.classList.remove('active'); navHomeLink.classList.remove('active');
            if (cat !== undefined) catsState.cat = cat;
            renderCircles(); renderSizes();
            catsPageView.classList.add('active');
            savePage('cats');
            navHash('#cats');
            if (scroll) window.scrollTo({ top: 0, behavior: 'smooth' });
        }
        /* إخفاء صفحة القياسات تلقائياً عند الانتقال لأي صفحة أخرى */
        const _hideContactOrig = hideContactPage;
        hideContactPage = function () { _hideContactOrig(); hideCatsPage(); };

        (function initCats() {
            const chips = document.getElementById('assistChips');
            chips.innerHTML = ['أكياس عطور','أكياس ملابس','مكياج وعناية','أحذية','حجم كبير','حجم صغير'].map(t => `<button type="button" class="chip">${t}</button>`).join('');
            chips.addEventListener('click', e => { const b = e.target.closest('.chip'); if (!b) return; const i = document.getElementById('assistInput'); i.value = b.textContent; catsState.cat = null; renderCircles(); setQuery(i.value); });
            const inp = document.getElementById('assistInput');
            inp.addEventListener('input', () => setQuery(inp.value));
            document.getElementById('assistClear').addEventListener('click', e => { e.preventDefault(); inp.value = ''; setQuery(''); inp.focus(); });
            document.getElementById('catsCircles').addEventListener('click', e => { const b = e.target.closest('.circle-item'); if (b) setCat(b.dataset.cat, true); });
            document.getElementById('homeCircles').addEventListener('click', e => { const b = e.target.closest('.circle-item'); if (!b) return; inp.value = ''; catsState.q = ''; document.getElementById('assist').classList.remove('has-text'); showCatsPage(true, b.dataset.cat); });
            document.getElementById('sizeRows').addEventListener('click', e => {
                const b = e.target.closest('.size-row'); if (!b) return;
                if (b.dataset.size === '40x50') showSize40x50Page(); else showSizeGenericPage(b.dataset.size);
            });
            document.getElementById('catsBackBtn').addEventListener('click', () => navBack(showHomePage));
            renderCircles(); renderSizes(); startAssistTyping();
        })();

        /* ===== الشريط السفلي ===== */
        const bnHome = document.getElementById('bnHome');
        const bnCats = document.getElementById('bnCats');
        function updateBottomNav(p) {
            p = p || 'home';
            const key = p === 'home' ? 'home' : p === 'cart' ? 'cart' : (p === 'cats' || p.indexOf('size-') === 0 || p.indexOf('product-') === 0) ? 'cats' : 'none';
            bnHome.classList.toggle('active', key === 'home');
            bnCats.classList.toggle('active', key === 'cats');
            cartTrigger.classList.toggle('active', key === 'cart');
        }
        bnHome.addEventListener('click', () => showHomePage());
        bnCats.addEventListener('click', () => showCatsPage());

        function restoreActivePage() {
            const hash = window.location.hash.replace('#', '');
            let target = hash;
            if (target !== 'cart' && target !== 'cats' && target !== 'contact' && target !== 'size-40x50' && !(target.startsWith('size-') && EXTRA_SIZES[target.slice(5)]) && !/^product-(40x50|20x30|30x40)-\d+$/.test(target) && target !== 'home') {
                target = loadPage();
            }

            if (target === 'cats') {
                showCatsPage(false);
            } else if (target === 'cart') {
                showCartPage(false);
            } else if (target === 'contact') {
                showContactPage(false);
            } else if (target.startsWith('size-') && EXTRA_SIZES[target.slice(5)]) {
                showSizeGenericPage(target.slice(5), false);
            } else if (target === 'size-40x50') {
                showSize40x50Page(false);
            } else if (/^product-20x30-\d+$/.test(target) && design20ByN(target.split('-').pop())) {
                showProductDetailPage(false, design20ByN(target.split('-').pop()));
            } else if (/^product-30x40-\d+$/.test(target) && design30ByN(target.split('-').pop())) {
                showProductDetailPage(false, design30ByN(target.split('-').pop()));
            } else if (/^product-40x50-\d+$/.test(target) && designByN(target.split('-').pop())) {
                showProductDetailPage(false, designByN(target.split('-').pop()));
            } else {
                showHomePage(false);
            }
        }

        window.addEventListener('hashchange', restoreActivePage);


        /* ---- تموّج ناعم عند الضغط + نبضة خفيفة لعدّاد السلة والكمية ---- */
        (function () {
            const SEL = '.btn, .showcase-btn-primary, .showcase-btn-outline, .hp-add, .model-select-btn, .back-to-shop-btn, .confirm-continue, .confirm-cancel, .seg-btn, .checkout-btn';
            document.addEventListener('pointerdown', (e) => {
                if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
                const el = e.target.closest(SEL);
                if (!el || el.disabled) return;
                const cs = getComputedStyle(el);
                if (cs.position === 'static') el.style.position = 'relative';
                el.style.overflow = 'hidden';
                const r = el.getBoundingClientRect(), size = Math.max(r.width, r.height) * 2.2;
                const dot = document.createElement('span');
                dot.className = 'ripple-fx';
                dot.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX - r.left - size / 2}px;top:${e.clientY - r.top - size / 2}px`;
                el.appendChild(dot);
                dot.addEventListener('animationend', () => dot.remove());
            }, { passive: true });

            const pop = (el) => { if (!el) return; el.classList.remove('pop-fx'); void el.offsetWidth; el.classList.add('pop-fx'); };
            [['detailQtyValue'], ['cartCount', 'cartBadge']].forEach(ids => {
                ids.map(id => document.getElementById(id)).filter(Boolean).forEach(el => {
                    let last = el.textContent;
                    new MutationObserver(() => { if (el.textContent !== last) { last = el.textContent; pop(el); } })
                        .observe(el, { childList: true, characterData: true, subtree: true });
                });
            });
        })();

        /* ---- فقاعات خلفية الواجهة ---- */
        (function () {
            const bg = document.getElementById('heroBg'); if (!bg) return;
            const small = window.innerWidth < 700, count = small ? 9 : 16;
            for (let i = 0; i < count; i++) {
                const d = document.createElement('i'), size = 4 + Math.random() * 8;
                d.className = 'hero-dot';
                d.style.cssText = `width:${size}px;height:${size}px;left:${Math.random() * 100}%;--dx:${(Math.random() * 60 - 30).toFixed(0)}px;animation-duration:${(11 + Math.random() * 12).toFixed(1)}s;animation-delay:${(-Math.random() * 20).toFixed(1)}s`;
                bg.appendChild(d);
            }
        })();

        /* ---- الصفحة الرئيسية الجديدة: تُبنى تلقائياً من كل المنتجات ---- */
        (function () {
            const $ = id => document.getElementById(id);
            const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
            const SIZES = [
                { key: '40x50', label: '40×50', ar: '4/5', tag: 'الأكثر طلباً', list: () => DESIGNS_40X50.filter(designVisible), price: () => SIZE_40X50_PRICE_IQD, note: () => 'للقطعة • وخصم تراكمي حتى ' + formatPrice(SIZE_40X50_MIN_PRICE_IQD), desc: 'الأنسب للملابس والأحذية' },
                { key: '30x40', label: '30×40', ar: '3/4', tag: 'وسط', list: () => DESIGNS_30X40.filter(designVisible), price: () => SIZE_30X40_PRICE_IQD, note: () => 'للقطعة', desc: 'مناسب للملابس الخفيفة والعطور والأحذية' },
                { key: '20x30', label: '20×30', ar: '2/3', tag: 'صغير', list: () => DESIGNS_20X30.filter(designVisible), price: () => SIZE_20X30_PRICE_IQD, note: () => 'للقطعة', desc: 'مثالي للهدايا والعطور والإكسسوارات' }
            ];
            const hrefOf = d => '#product-' + (d.size || '40x50') + '-' + d.n;
            const priceOf = d => d.size === '30x40' ? SIZE_30X40_PRICE_IQD : d.size === '20x30' ? SIZE_20X30_PRICE_IQD : SIZE_40X50_PRICE_IQD;
            const sizeLbl = d => 'قياس ' + (d.cm ? d.cm[0] + '×' + d.cm[1] : '40×50') + ' سم';
            const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

            function cardHTML(d, idx) {
                const out = d.stock <= 0;
                return '<article class="hm-card"><a class="hm-card-img" href="' + hrefOf(d) + '" aria-label="' + esc(d.name) + '">' +
                    (d.badge ? '<span class="hm-badge">' + esc(d.badge) + '</span>' : '') +
                    '<img decoding="async" alt="' + esc(d.name) + '" data-i="' + idx + '"></a>' +
                    '<div class="hm-card-body"><h3>' + esc(d.name) + '</h3><p>' + (out ? 'نفد' : sizeLbl(d)) + '</p>' +
                    '<div class="hm-card-row"><strong class="hm-price" data-iqd="' + priceOf(d) + '"></strong>' +
                    '<button type="button" class="hm-add" data-i="' + idx + '" aria-label="أضف للسلة"' + (out ? ' disabled' : '') + '>+</button></div></div></article>';
            }
            /* تعيين الصور بعد البناء (تجنّب تكرار نص الصورة الضخم داخل HTML) */
            function fill(box, list) {
                box.querySelectorAll('img[data-i]').forEach(im => { im.src = list[+im.dataset.i].image; });
                box.querySelectorAll('.hm-add').forEach(b => b.addEventListener('click', () => {
                    const d = list[+b.dataset.i];
                    if (d.stock <= 0) { showToast('نفد هذا النموذج'); return; }
                    fillDetailPage(d);
                    if (addSize40x50Product(1)) showToast('تمت إضافة ' + d.name + ' إلى السلة');
                }));
            }
            function refreshPrices() {
                document.querySelectorAll('#homePageView .hm-price').forEach(e => { e.textContent = formatPrice(Number(e.dataset.iqd)); });
                document.querySelectorAll('#homePageView [data-hm-price]').forEach(e => { const s = SIZES.find(x => x.key === e.dataset.hmPrice); if (s) e.textContent = formatPrice(s.price()); });
                const o = $('hmOfferTxt');
                if (o) o.textContent = 'في قياس 40×50 يقلّ سعر كل قطعة تالية تلقائياً داخل السلة، من ' + formatPrice(SIZE_40X50_PRICE_IQD) + ' حتى ' + formatPrice(SIZE_40X50_MIN_PRICE_IQD) + ' للقطعة.';
            }
            window.__hmRefreshPrices = refreshPrices;

            /* عدّاد التصاميم + شريط الصور */
            const all = SIZES.map(s => s.list());
            $('hmStatDesigns').textContent = all.reduce((n, l) => n + l.length, 0);
            const mix = []; for (let i = 0; i < 8; i++) all.forEach(l => { if (l[i]) mix.push(l[i]); });
            const strip = mix.slice(0, 18).map(d => '<a href="' + hrefOf(d) + '" tabindex="-1"><img alt="" decoding="async"></a>').join('');
            $('hmTrack').innerHTML = strip + strip;
            const tr = $('hmTrack').querySelectorAll('img'); tr.forEach((im, i) => { im.src = mix[i % Math.min(mix.length, 18)].image; });

            /* القياسات */
            $('hmSizeCards').innerHTML = SIZES.map(s => {
                const l = s.list(), th = l.slice(0, 3).map(() => '<img alt="" decoding="async">').join('');
                return '<a class="hm-size" href="#size-' + s.key + '"><span class="hm-tag">' + s.tag + '</span><div class="hm-size-thumbs" style="--ar:' + s.ar + '">' + th + '</div>' +
                    '<h3>قياس ' + s.label + ' سم</h3><p>' + s.desc + ' • ' + l.length + ' تصميم</p>' +
                    '<div class="hm-size-foot"><span class="hm-size-price"><strong data-hm-price="' + s.key + '"></strong><small>' + s.note() + '</small></span><span class="hm-go">تصفّح ←</span></div></a>';
            }).join('');
            const sc = $('hmSizeCards').querySelectorAll('.hm-size');
            SIZES.forEach((s, i) => sc[i].querySelectorAll('img').forEach((im, j) => { im.src = s.list()[j].image; }));

            /* شبكة 40x50 مع المرشحات */
            const d40 = all[0];
            const cats = SHELVES.map(sh => ({ key: sh.key, title: sh.title.replace('تصاميم ', ''), n: d40.filter(d => (d.cat || 'women') === sh.key).length })).filter(c => c.n > 0);
            let curCat = 'all', expanded = false; const LIMIT = 8;
            $('hmChips').innerHTML = '<button type="button" class="hm-chip on" data-c="all">الكل</button>' + cats.map(c => '<button type="button" class="hm-chip" data-c="' + c.key + '">' + c.title + '</button>').join('');
            function renderGrid() {
                const list = d40.filter(d => curCat === 'all' || (d.cat || 'women') === curCat);
                const shown = expanded ? list : list.slice(0, LIMIT);
                $('hmGrid').innerHTML = shown.map((d, i) => cardHTML(d, i)).join('');
                fill($('hmGrid'), shown);
                $('hmMore').style.display = list.length > LIMIT ? '' : 'none';
                $('hmMore').textContent = expanded ? 'عرض أقل' : 'عرض المزيد من التصاميم (' + (list.length - LIMIT) + ')';
                refreshPrices();
            }
            $('hmChips').addEventListener('click', e => {
                const b = e.target.closest('.hm-chip'); if (!b) return;
                curCat = b.dataset.c; expanded = false;
                $('hmChips').querySelectorAll('.hm-chip').forEach(x => x.classList.toggle('on', x === b));
                renderGrid();
            });
            $('hmMore').addEventListener('click', () => { expanded = !expanded; renderGrid(); });
            renderGrid();

            /* الرفوف الأفقية */
            [['hmShelf30', all[1]], ['hmShelf20', all[2]]].forEach(([id, list]) => {
                if (!list.length) { $(id).style.display = 'none'; return; }
                $(id + 'List').innerHTML = list.map((d, i) => cardHTML(d, i)).join('');
                fill($(id + 'List'), list);
            });

            /* واتساب للاستفسار */
            $('hmWaBtn').href = 'https://wa.me/9647770543019?text=' + encodeURIComponent('السلام عليكم، أريد الاستفسار عن الأكياس');

            /* مروحة الصور المتبدّلة */
            const fan = [$('hmFan1'), $('hmFan2'), $('hmFan3')];
            function pickFan() {
                const p = shuffle(d40).slice(0, 3); if (p.length < 3) while (p.length < 3 && d40.length) p.push(d40[p.length % d40.length]);
                return p;
            }
            function setFan(p, animate) {
                fan.forEach((im, i) => {
                    if (!p[i]) return;
                    const apply = () => { im.src = p[i].image; im.alt = p[i].name; im.classList.remove('fade'); };
                    if (animate) { im.classList.add('fade'); setTimeout(apply, 350); } else apply();
                });
                if (p[2]) { $('hmFanLink').href = hrefOf(p[2]); $('hmFanName').textContent = p[2].name; }
            }
            if (d40.length) {
                setFan(pickFan(), false);
                let t = setInterval(() => { if (!document.hidden) setFan(pickFan(), true); }, 5500);
            } else { $('hmFan').style.display = 'none'; }

            refreshPrices();
        })();
        renderDesignsGrid();
        fillDetailPage(DESIGNS_40X50[0]);
        setCurrency(currentCurrency);
        (function initialPage() {
            const nav = (performance.getEntriesByType && performance.getEntriesByType('navigation')[0]) || {};
            if (nav.type === 'reload' || nav.type === 'back_forward') { restoreActivePage(); return; }
            history.replaceState(null, '', window.location.pathname + window.location.search + '#home');
            savePage('home');
            showHomePage(false);
        })();
    

/* ============ عرض المنتج ثلاثي الأبعاد (كيس بوجهين) ============ */
(function () {
    const THREE_SRC = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
    const DEFAULT_HOLE = [0.37, 0.098, 0.63, 0.147]; /* قياس 40x50: مقاسة من كيس حقيقي */
    const openBtn = document.getElementById('open3dBtn');
    const ov = document.getElementById('v3dOverlay');
    const stage = document.getElementById('v3dStage');
    const msg = document.getElementById('v3dMsg');
    const titleEl = document.getElementById('v3dTitle');
    const closeBtn = document.getElementById('v3dClose');
    const bFront = document.getElementById('v3dFront');
    const bBack = document.getElementById('v3dBack');
    const bAuto = document.getElementById('v3dAuto');
    if (!openBtn || !ov) return;

    let threePromise = null, renderer = null, scene = null, camera = null, bag = null;
    let raf = 0, opened = false, token = 0, ready = false;
    let rotY = 0.5, rotX = 0.08, velY = 0, zoom = 1, baseDist = 10, bagW = 3, fitW = 0;
    let auto = true, dragging = false, lx = 0, ly = 0, target = null, pinch = 0;
    const pointers = new Map();
    const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
    const reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

    function loadThree() {
        if (window.THREE) return Promise.resolve();
        if (!threePromise) {
            threePromise = new Promise((resolve, reject) => {
                const sc = document.createElement('script');
                sc.src = THREE_SRC;
                sc.onload = resolve;
                sc.onerror = () => { threePromise = null; reject(new Error('three')); };
                document.head.appendChild(sc);
            });
        }
        return threePromise;
    }

    function roundRect(g, x, y, w, h, r) {
        g.beginPath(); g.moveTo(x + r, y);
        g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
        g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
    }

    function holeFor(d, i) {
        let h = d.hole === undefined ? DEFAULT_HOLE : d.hole;
        if (!h) return null;
        if (Array.isArray(h[0])) return h[i] || null;      // قيم منفصلة لكل وجه (اختياري)
        // فتحة واحدة مشتركة: الوجه الخلفي معكوس أفقياً فنقلب إحداثيات x ليتقابل القصّان
        return i === 1 ? [1 - h[2], h[1], 1 - h[0], h[3]] : h;
    }

    function loadTex(src, hole) {
        return new Promise((resolve, reject) => {
            const im = new Image();
            if (!/^data:/.test(src)) im.crossOrigin = 'anonymous';
            im.onload = () => {
                const c = document.createElement('canvas');
                c.width = im.naturalWidth; c.height = im.naturalHeight;
                const g = c.getContext('2d');
                g.drawImage(im, 0, 0);
                if (hole) {
                    g.globalCompositeOperation = 'destination-out';
                    const h = (hole[3] - hole[1]) * c.height;
                    roundRect(g, hole[0] * c.width, hole[1] * c.height, (hole[2] - hole[0]) * c.width, h, h / 2);
                    g.fill();
                }
                const t = new THREE.CanvasTexture(c);
                t.encoding = THREE.sRGBEncoding;
                t.anisotropy = 8;
                resolve({ tex: t, aspect: c.width / c.height });
            };
            im.onerror = () => reject(new Error('image'));
            im.src = src;
        });
    }

    function initScene() {
        if (ready) return;
        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.outputEncoding = THREE.sRGBEncoding;
        stage.appendChild(renderer.domElement);
        scene = new THREE.Scene();
        camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
        scene.add(new THREE.HemisphereLight(0xffffff, 0xb0a595, 0.9));
        const key = new THREE.DirectionalLight(0xffffff, 0.7); key.position.set(3, 5, 6); scene.add(key);
        const back = new THREE.DirectionalLight(0xffffff, 0.5); back.position.set(-3, 2, -6); scene.add(back);
        ready = true;
    }

    function makeFace(tex, flip, W, H, amp) {
        const geo = new THREE.PlaneGeometry(W, H, 30, 40);
        const p = geo.attributes.position;
        for (let i = 0; i < p.count; i++) {
            /* clamp: خطأ تقريب الأعداد العشرية كان يعطي x أقل من 0 أو أكبر من 1 فيصبح sin سالباً → NaN في رؤوس الحافة (يظهر كإطار أسود) */
            const x = clamp(p.getX(i) / W + 0.5, 0, 1), y = clamp(p.getY(i) / H + 0.5, 0, 1);
            const bulge = Math.pow(Math.max(0, Math.sin(Math.PI * x)), 0.6) * Math.pow(Math.max(0, Math.sin(Math.PI * y)), 0.6);
            p.setZ(i, bulge * (0.17 + 0.025 * Math.sin(x * 13 + y * 8)) * (amp || 1));
        }
        geo.computeVertexNormals();
        const m = new THREE.Mesh(geo, new THREE.MeshPhongMaterial({ map: tex, alphaTest: 0.5, side: THREE.DoubleSide, shininess: 55, specular: 0x555555 }));
        if (flip) m.rotation.y = Math.PI;
        return m;
    }

    function disposeBag() {
        if (!bag) return;
        scene.remove(bag);
        bag.traverse(o => {
            if (o.geometry) o.geometry.dispose();
            if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); }
        });
        bag = null;
    }

    function setBag(front, back, d) {
        disposeBag();
        /* قياس 40x50 مرجع العرض (ارتفاع 4 وحدات). إن وُجدت أبعاد cm للتصميم يُرسم الكيس بحجمه النسبي الحقيقي (مثلاً 20x30 أصغر) */
        let H = 4, scale = 1; fitW = 0;
        if (d && d.cm) { scale = d.cm[1] / 50; H = 4 * scale; bagW = 4 * d.cm[0] / 50; fitW = 3.2; }
        else bagW = clamp(H * front.aspect, 2.4, 3.4);
        bag = new THREE.Group();
        bag.add(makeFace(front.tex, false, bagW, H, scale), makeFace(back.tex, true, bagW, H, scale));
        scene.add(bag);
    }

    function resize() {
        if (!ready) return;
        const w = stage.clientWidth || window.innerWidth, h = stage.clientHeight || window.innerHeight;
        renderer.setSize(w, h);
        camera.aspect = w / h; camera.updateProjectionMatrix();
        const t = Math.tan(camera.fov * Math.PI / 360);
        baseDist = Math.max((2 + 0.9) / t, ((fitW || bagW) / 2 + 0.5) / (t * camera.aspect));
    }

    function setAuto(v) { auto = v; bAuto.classList.toggle('on', v); }
    function markFace() {
        const k = Math.round((rotY - 0) / Math.PI);
        const isFront = target !== null ? Math.abs(Math.round(target / Math.PI)) % 2 === 0 : Math.abs(k) % 2 === 0;
        bFront.classList.toggle('on', !auto && isFront);
        bBack.classList.toggle('on', !auto && !isFront);
    }

    function loop() {
        if (!opened) return;
        raf = requestAnimationFrame(loop);
        if (target !== null) {
            rotY += (target - rotY) * 0.12;
            if (Math.abs(target - rotY) < 0.002) { rotY = target; target = null; }
        } else if (!dragging) {
            if (auto) rotY += 0.006;
            rotY += velY; velY *= 0.93;
        }
        if (bag) bag.rotation.set(rotX, rotY, 0);
        camera.position.set(0, 0, baseDist * zoom);
        camera.lookAt(0, 0, 0);
        renderer.render(scene, camera);
        markFace();
    }

    function open() {
        const d = (typeof currentDesign !== 'undefined') ? currentDesign : null;
        if (!d || !d.image) return;
        const my = ++token;
        opened = true;
        ov.classList.add('open');
        document.body.style.overflow = 'hidden';
        titleEl.textContent = d.name || '';
        msg.textContent = 'جارٍ التحميل…'; msg.style.display = 'flex';
        closeBtn.focus();
        const imgs = (d.view3d && d.view3d.length >= 2) ? d.view3d : [d.image, d.image2 || d.image];
        loadThree()
            .then(() => Promise.all([loadTex(imgs[0], holeFor(d, 0)), loadTex(imgs[1], holeFor(d, 1))]))
            .then(([a, b]) => {
                if (my !== token || !opened) return;
                initScene(); setBag(a, b, d);
                rotY = 0.5; rotX = 0.08; velY = 0; zoom = 1; target = null;
                setAuto(!reduced);
                msg.style.display = 'none';
                resize();
                cancelAnimationFrame(raf); loop();
            })
            .catch(() => {
                if (my !== token) return;
                msg.textContent = 'تعذّر تحميل العارض ثلاثي الأبعاد. تأكد من اتصالك بالإنترنت ثم حاول مرة أخرى.';
            });
    }

    function close() {
        opened = false; token++;
        cancelAnimationFrame(raf);
        ov.classList.remove('open');
        document.body.style.overflow = '';
        openBtn.focus();
    }

    stage.addEventListener('pointerdown', e => {
        stage.setPointerCapture(e.pointerId); pointers.set(e.pointerId, e);
        dragging = true; target = null; lx = e.clientX; ly = e.clientY; stage.classList.add('drag');
    });
    stage.addEventListener('pointermove', e => {
        if (!pointers.has(e.pointerId)) return;
        pointers.set(e.pointerId, e);
        if (pointers.size === 2) {
            const [a, b] = [...pointers.values()];
            const dd = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
            if (pinch) zoom = clamp(zoom * pinch / dd, 0.5, 1.5);
            pinch = dd; return;
        }
        const dx = e.clientX - lx, dy = e.clientY - ly; lx = e.clientX; ly = e.clientY;
        rotY += dx * 0.01; velY = dx * 0.01; rotX = clamp(rotX + dy * 0.006, -0.6, 0.6);
    });
    const endPtr = e => {
        pointers.delete(e.pointerId); pinch = 0;
        if (!pointers.size) { dragging = false; stage.classList.remove('drag'); }
    };
    stage.addEventListener('pointerup', endPtr);
    stage.addEventListener('pointercancel', endPtr);
    stage.addEventListener('wheel', e => { e.preventDefault(); zoom = clamp(zoom + e.deltaY * 0.001, 0.5, 1.5); }, { passive: false });

    bFront.addEventListener('click', () => { setAuto(false); rotX = 0; target = Math.round(rotY / (2 * Math.PI)) * 2 * Math.PI; });
    bBack.addEventListener('click', () => { setAuto(false); rotX = 0; target = Math.round((rotY - Math.PI) / (2 * Math.PI)) * 2 * Math.PI + Math.PI; });
    bAuto.addEventListener('click', () => { setAuto(!auto); target = null; });
    openBtn.addEventListener('click', open);
    closeBtn.addEventListener('click', close);
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && opened) close(); });
    window.addEventListener('resize', resize);
})();
