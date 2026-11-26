/**
 * Internationalization (i18n) translations dictionary
 */
export const translations = {
  uz: {
    // Brand
    brandName: 'ISLOMBEK',
    brandTag: 'ATELIER',
    brandBio: 'Minimalizm, erkin bichim va yuqori zichlikdagi matolardan yaratilgan zamonaviy kiyimlar kolleksiyasi.',
    rightsReserved: 'Barcha huquqlar himoyalangan.',
    privacyPolicy: 'Maxfiylik siyosati',
    publicOffer: 'Ommaviy oferta',

    // Navigation
    navHome: 'Bosh sahifa',
    navCatalog: 'Katalog',
    navBranches: 'Filiallar',
    navAbout: 'Biz haqimizda',
    navCheckout: 'Rasmiylashtirish',

    // Header actions
    searchPlaceholder: 'Nomi yoki artikul bo‘yicha...',
    cartTitle: 'Savatcha',
    searchTitle: 'Qidiruv',
    menuTitle: 'Menyu',

    // Catalog & Filter
    filters: 'Filtrlar',
    activeFilters: 'Faol filtrlar',
    clearAllFilters: 'Filtrlarni tozalash',
    applyFilters: 'Filtrlarni qo‘llash',
    showResults: 'Natijalarni ko‘rsatish',
    gender: 'Jins',
    genderAll: 'Barchasi',
    genderMen: 'Erkaklar',
    genderWomen: 'Ayollar',
    genderUnisex: 'Uniseks',
    categories: 'Kategoriyalar',
    sizes: 'O‘lchamlar',
    priceRange: 'Narx oralig‘i (so‘m)',
    minPrice: 'Dan',
    maxPrice: 'Gacha',
    sortBy: 'Saralash',
    sortDefault: 'Tavsiya etilgan',
    sortPriceAsc: 'Arzondan qimmatga',
    sortPriceDesc: 'Qimmatdan arzonga',
    sortRating: 'Yuqori reytingli',
    sortNewest: 'Eng yangilari',
    productsFound: 'ta mahsulot topildi',
    noProductsFound: 'Mahsulot topilmadi',
    noProductsDesc: 'Qidiruv so‘zini o‘zgartiring yoki filtrlarni tozalang.',

    // Badges & Status
    badgeNew: 'YANGI',
    badgeSale: 'CHEGIRMA',
    inStock: 'Mavjud',
    outOfStock: 'Tugagan',

    // Product Card
    quickAdd: 'Savatchaga tezkor qo‘shish',
    addToWishlist: 'Sevimlilarga qo‘shish',
    removeFromWishlist: 'Sevimlilardan o‘chirish',

    // PDP (Product Detail Page)
    sku: 'Artikul',
    reviewsCount: 'ta sharh',
    color: 'Rang',
    size: 'O‘lcham',
    sizeGuide: 'O‘lchamlar jadvali (Size Guide)',
    quantity: 'Soni',
    addToCart: 'Savatchaga qo‘shish',
    telegramQuickOrder: 'Telegram orqali tezkor buyurtma',
    productDescription: 'Mahsulot tavsifi va mato tarkibi',
    relatedProducts: 'Sizga yoqishi mumkin bo‘lgan kiyimlar',
    inStoresAvailable: 'Shota Rustaveli va Yunusobod filiallarida mavjud (Kiyib ko‘rish mumkin)',
    fastDeliveryUz: 'O‘zbekiston bo‘ylab tezkor yetkazib berish (Toshkentda 24 soat)',
    exchangeGuarantee: '14 kun ichida o‘lchamni bepul almashtirish kafolati',

    // Cart Drawer
    cartEmptyTitle: 'Savatchangiz bo‘sh',
    cartEmptyDesc: 'Yoqqan kiyimlarni katalogdan tanlab savatchaga qo‘shing.',
    totalAmount: 'Jami summa:',
    checkoutBtn: 'Buyurtma berish (Checkout)',
    telegramCheckoutBtn: 'Telegram orqali xarid',
    removeItem: 'O‘chirish',

    // Checkout Page (Stage 5)
    checkoutPageTitle: 'Buyurtmani Rasmiylashtirish',
    customerInfoStep: '1. Mijoz Ma‘lumotlari',
    deliveryStep: '2. Yetkazib Berish Usuli',
    paymentStep: '3. To‘lov Usuli',
    orderSummaryStep: 'Buyurtma Xulosasi',
    fullNameLabel: 'Ism va familiyangiz*',
    phoneLabel: 'Telefon raqamingiz*',
    deliveryCourier: 'Kuryer orqali eshikkacha yetkazib berish',
    deliveryCourierDesc: 'Toshkent shahrida 24 soat ichida, viloyatlarga 2–3 kunda yetkaziladi.',
    deliveryPickup: 'Filialdan olib ketish (Samovivoz)',
    deliveryPickupDesc: 'Toshkent shahridagi 3 ta oflayn do‘konimizdan biridan bepul olib keting.',
    deliveryAddressLabel: 'Yetkazib berish manzili*',
    deliveryAddressPlaceholder: 'Shahar, tuman, ko‘cha, uy, xonadon raqami...',
    notesLabel: 'Kuryer uchun izoh yoki eslatma (ixtiyoriy)',
    notesPlaceholder: 'Masalan: Domofon kodi 45, kechki soat 18:00 dan keyin...',
    chooseBranchPrompt: 'Filialni tanlang:',
    paymentClick: 'Click Up / Merchant',
    paymentClickDesc: 'Click ilovasi yoki bank kartasi orqali darhol xavfsiz to‘lov',
    paymentPayme: 'Payme Checkout',
    paymentPaymeDesc: 'Payme tizimi yoki Humo / Uzcard kartalari orqali to‘lov',
    paymentTelegram: 'Telegram orqali buyurtma',
    paymentTelegramDesc: 'Formatlangan chek avtomatik menejerimizga yuboriladi va aloqaga chiqiladi',
    paymentCash: 'Qabul qilinganda to‘lash (Naqd / Karta)',
    paymentCashDesc: 'Kuryer buyurtmani yetkazib berganda to‘lov qilasiz',
    subtotal: 'Mahsulotlar summasi:',
    deliveryFee: 'Yetkazib berish:',
    freeDelivery: 'Bepul',
    placeOrderBtn: 'Buyurtmani Tasdiqlash va To‘lash',
    orderSuccessTitle: 'Buyurtmangiz Muvaffaqiyatli Qabul Qilindi!',
    orderSuccessSubtitle: 'Tez orada menejerimiz buyurtmani tasdiqlash uchun siz bilan bog‘lanadi.',
    orderNumber: 'Buyurtma raqami:',
    backToStore: 'Do‘kon vitrinasiga qaytish',
    openTelegramReceipt: 'Telegram orqali chekni ko‘rish',

    // Quick Add Modal
    selectSizePrompt: 'Mavjud o‘lchamlardan birini tanlang:',
    cancel: 'Bekor qilish',
    confirmAddToCart: 'Savatchaga solish',

    // Branches
    branchesHeaderBadge: 'Oflayn Do‘konlar',
    branchesTitle: 'Filiallarimiz va Ish Vaqti',
    branchesSubtitle: 'Toshkent shahridagi do‘konlarimizga tashrif buyuring, kiyimlarni kiyib ko‘ring va sifatiga baho bering.',
    openOnMap: 'Xaritada ochish',
    callBranch: 'Qo‘ng‘iroq qilish',
    onMap: 'Xaritada',

    // Size Guide Modal
    sizeGuideTitle: 'O‘lchamlar Jadvali (Size Guide)',
    sizeGuideDesc: 'O‘zingizga mos o‘lchamni aniqlash uchun quyidagi tana parametrlaridan foydalaning (sm):',
    sizeColumn: 'O‘lcham',
    chestColumn: 'Ko‘krak aylanasi',
    waistColumn: 'Bel aylanasi',
    heightColumn: 'Bo‘y (sm)',
    sizeGuideNote: '* Agar siz erkin kiyishni (oversize) xush ko‘rsangiz, bitta katta o‘lchamni tanlashni tavsiya qilamiz.',
    understandBtn: 'Tushunarli',

    // Notifications
    itemAddedToCart: 'Mahsulot savatchaga qo‘shildi',
    wishlistAdded: 'Sevimlilarga saqlandi',
    wishlistRemoved: 'Sevimlilardan o‘chirildi',
    viewCart: 'Savatchani ko‘rish',

    // Home Landing Page
    heroBadge: 'YANGI KOLLEKSIYA · 2026',
    heroTitle: 'Minimalizm. Erkin bichim. Mukammal mato.',
    heroCtaCatalog: 'Katalogga o‘tish',
    heroCtaBranches: 'Filiallarimiz',
    featuredTitle: 'Tanlangan va yangi modellar',
    viewAllCatalog: 'Barchasini ko‘rish',
    shopByCategory: 'Kategoriyalar bo‘yicha',
    guaranteeDeliveryTitle: 'Tezkor yetkazib berish',
    guaranteeDeliveryDesc: 'Toshkent bo‘ylab 24 soat ichida, viloyatlarga 2–3 kunda.',
    guaranteeExchangeTitle: '14 kunlik almashtirish',
    guaranteeExchangeDesc: 'O‘lcham mos kelmasa, 14 kun ichida bepul almashtirib beramiz.',
    guaranteeStoresTitle: 'Oflayn do‘konlar',
    guaranteeStoresDesc: 'Toshkentdagi 3 ta filialimizda kiyib ko‘rib xarid qiling.'
  },
  ru: {
    // Brand
    brandName: 'ISLOMBEK',
    brandTag: 'ATELIER',
    brandBio: 'Коллекция современной одежды из плотных натуральных тканей в эстетике минимализма.',
    rightsReserved: 'Все права защищены.',
    privacyPolicy: 'Политика конфиденциальности',
    publicOffer: 'Публичная оферта',

    // Navigation
    navHome: 'Главная',
    navCatalog: 'Каталог',
    navBranches: 'Филиалы',
    navAbout: 'О бренде',
    navCheckout: 'Оформление',

    // Header actions
    searchPlaceholder: 'Поиск по названию или артикулу...',
    cartTitle: 'Корзина',
    searchTitle: 'Поиск',
    menuTitle: 'Меню',

    // Catalog & Filter
    filters: 'Фильтры',
    activeFilters: 'Активные фильтры',
    clearAllFilters: 'Сбросить фильтры',
    applyFilters: 'Применить фильтры',
    showResults: 'Показать результаты',
    gender: 'Пол',
    genderAll: 'Все',
    genderMen: 'Мужское',
    genderWomen: 'Женское',
    genderUnisex: 'Унисекс',
    categories: 'Категории',
    sizes: 'Размеры',
    priceRange: 'Диапазон цен (сум)',
    minPrice: 'От',
    maxPrice: 'До',
    sortBy: 'Сортировка',
    sortDefault: 'Рекомендуемые',
    sortPriceAsc: 'Сначала дешевле',
    sortPriceDesc: 'Сначала дороже',
    sortRating: 'Высокий рейтинг',
    sortNewest: 'Сначала новинки',
    productsFound: 'товаров найдено',
    noProductsFound: 'Товары не найдены',
    noProductsDesc: 'Попробуйте изменить поисковый запрос или сбросить фильтры.',

    // Badges & Status
    badgeNew: 'НОВИНКА',
    badgeSale: 'СКИДКА',
    inStock: 'В наличии',
    outOfStock: 'Нет в наличии',

    // Product Card
    quickAdd: 'Быстро добавить в корзину',
    addToWishlist: 'Добавить в избранное',
    removeFromWishlist: 'Удалить из избранного',

    // PDP (Product Detail Page)
    sku: 'Артикул',
    reviewsCount: 'отзывов',
    color: 'Цвет',
    size: 'Размер',
    sizeGuide: 'Таблица размеров (Size Guide)',
    quantity: 'Количество',
    addToCart: 'Добавить в корзину',
    telegramQuickOrder: 'Быстрый заказ через Telegram',
    productDescription: 'Описание товара и состав',
    relatedProducts: 'Похожие модели',
    inStoresAvailable: 'В наличии в филиалах Шота Руставели и Юнусабад (доступна примерка)',
    fastDeliveryUz: 'Быстрая доставка по всему Узбекистану (в Ташкенте 24 часа)',
    exchangeGuarantee: '14 дней на примерку и бесплатный обмен размера',

    // Cart Drawer
    cartEmptyTitle: 'Ваша корзина пуста',
    cartEmptyDesc: 'Выберите понравившиеся товары из каталога и добавьте в корзину.',
    totalAmount: 'Итоговая сумма:',
    checkoutBtn: 'Оформить заказ (Checkout)',
    telegramCheckoutBtn: 'Оформить через Telegram',
    removeItem: 'Удалить',

    // Checkout Page (Stage 5)
    checkoutPageTitle: 'Оформление Заказа',
    customerInfoStep: '1. Контактные Данные',
    deliveryStep: '2. Способ Доставки',
    paymentStep: '3. Способ Оплаты',
    orderSummaryStep: 'Ваш Заказ',
    fullNameLabel: 'Имя и фамилия*',
    phoneLabel: 'Номер телефона*',
    deliveryCourier: 'Курьерская доставка до двери',
    deliveryCourierDesc: 'По Ташкенту в течение 24 часов, в регионы 2–3 дня.',
    deliveryPickup: 'Самовывоз из филиала',
    deliveryPickupDesc: 'Бесплатный самовывоз из любого из 3 наших филиалов в Ташкенте.',
    deliveryAddressLabel: 'Адрес доставки*',
    deliveryAddressPlaceholder: 'Город, район, улица, дом, квартира...',
    notesLabel: 'Примечание к заказу (необязательно)',
    notesPlaceholder: 'Например: Код домофона 45, доставить после 18:00...',
    chooseBranchPrompt: 'Выберите филиал:',
    paymentClick: 'Click Up / Merchant',
    paymentClickDesc: 'Мгновенная оплата через приложение Click или банковскую карту',
    paymentPayme: 'Payme Checkout',
    paymentPaymeDesc: 'Оплата картами Uzcard / Humo через систему Payme',
    paymentTelegram: 'Заказ через Telegram',
    paymentTelegramDesc: 'Сформированный чек автоматически отправляется нашему менеджеру',
    paymentCash: 'Оплата при получении (Наличные / Терминал)',
    paymentCashDesc: 'Оплата курьеру при передаче заказа',
    subtotal: 'Стоимость товаров:',
    deliveryFee: 'Доставка:',
    freeDelivery: 'Бесплатно',
    placeOrderBtn: 'Подтвердить и Оплатить',
    orderSuccessTitle: 'Ваш Заказ Успешно Принят!',
    orderSuccessSubtitle: 'Наш менеджер свяжется с вами в ближайшее время для подтверждения.',
    orderNumber: 'Номер заказа:',
    backToStore: 'Вернуться в каталог',
    openTelegramReceipt: 'Открыть чек в Telegram',

    // Quick Add Modal
    selectSizePrompt: 'Выберите один из доступных размеров:',
    cancel: 'Отмена',
    confirmAddToCart: 'В корзину',

    // Branches
    branchesHeaderBadge: 'Офлайн Магазины',
    branchesTitle: 'Наши Филиалы и График',
    branchesSubtitle: 'Приглашаем на примерку в фирменные магазины в Ташкенте, чтобы лично оценить качество тканей.',
    openOnMap: 'Показать на карте',
    callBranch: 'Позвонить',
    onMap: 'На карте',

    // Size Guide Modal
    sizeGuideTitle: 'Таблица Размеров (Size Guide)',
    sizeGuideDesc: 'Используйте параметры тела (в см), чтобы подобрать подходящий размер:',
    sizeColumn: 'Размер',
    chestColumn: 'Обхват груди',
    waistColumn: 'Обхват талии',
    heightColumn: 'Рост (см)',
    sizeGuideNote: '* Для свободной посадки (oversize) рекомендуем выбирать на размер больше.',
    understandBtn: 'Понятно',

    // Notifications
    itemAddedToCart: 'Товар добавлен в корзину',
    wishlistAdded: 'Добавлено в избранное',
    wishlistRemoved: 'Удалено из избранного',
    viewCart: 'Открыть корзину',

    // Home Landing Page
    heroBadge: 'НОВАЯ КОЛЛЕКЦИЯ · 2026',
    heroTitle: 'Минимализм. Свободный крой. Плотные ткани.',
    heroCtaCatalog: 'Перейти в каталог',
    heroCtaBranches: 'Наши филиалы',
    featuredTitle: 'Избранные и новые модели',
    viewAllCatalog: 'Смотреть всё',
    shopByCategory: 'По категориям',
    guaranteeDeliveryTitle: 'Быстрая доставка',
    guaranteeDeliveryDesc: 'По Ташкенту за 24 часа, по регионам за 2–3 дня.',
    guaranteeExchangeTitle: 'Обмен за 14 дней',
    guaranteeExchangeDesc: 'Бесплатный обмен размера в течение 14 дней после покупки.',
    guaranteeStoresTitle: 'Офлайн-магазины',
    guaranteeStoresDesc: 'Примерка и покупка в 3 филиалах в Ташкенте.'
  }
};

/**
 * Get translated text by key
 * @param {string} key
 * @param {'uz' | 'ru'} [lang='uz']
 * @returns {string}
 */
export function t(key, lang = 'uz') {
  const dictionary = translations[lang] || translations.uz;
  return dictionary[key] || translations.uz[key] || key;
}

/**
 * Get current saved language from localStorage or default to 'uz'
 * @returns {'uz' | 'ru'}
 */
export function getSavedLang() {
  try {
    const saved = localStorage.getItem('app_lang');
    if (saved === 'ru' || saved === 'uz') return saved;
  } catch (e) {
    console.warn('localStorage read error for lang:', e);
  }
  return 'uz';
}

/**
 * Save selected language to localStorage
 * @param {'uz' | 'ru'} lang
 */
export function saveLang(lang) {
  try {
    localStorage.setItem('app_lang', lang);
  } catch (e) {
    console.warn('localStorage write error for lang:', e);
  }
}
