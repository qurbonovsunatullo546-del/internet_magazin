const FAVORITES_KEY = "mm-favorites";
const LANGUAGE_KEY = "mm-site-language";
// Every customer-facing text in both site languages. Tajik is the default.
// HTML elements point at a key with data-i18n (text), data-i18n-html (trusted
// markup from this table), data-i18n-placeholder, data-i18n-aria or data-i18n-alt.
const I18N = {
  tg: {
    // header, footer, buy dialog
    delivery_country: "Расонидан дар тамоми кишвар",
    find: "Ҷустуҷӯ", catalog: "Каталог", chat: "Чат",
    bedrooms: "Анҷомҳои хоб", beds: "Катҳо", wardrobes: "Ҷевонҳо",
    dressers: "Мизҳои ороишӣ", details: "Ҷевончаҳо ва оинаҳо",
    about: "Дар бораи мағоза", delivery: "Расонидан", contacts: "Тамос",
    footer_about: "Мебели Туркия бо расонидан дар тамоми Тоҷикистон. Дар ягон эълон «Дар WhatsApp навиштан»-ро пахш кунед — фурӯшанда ба шумо ҷавоб медиҳад.",
    for_buyers: "Барои харидорон", all_ads: "Ҳама эълонҳо", my_chat: "Чати ман бо фурӯшанда",
    shop: "Мағоза", connection: "Алоқа", owner_login: "Воридшавӣ барои соҳиби мағоза",
    close: "Пӯшидан", buy_furniture: "Харидани мебел",
    buy_note: "Чатро бо фурӯшанда мекушоем ва ба ӯ фавран хабар медиҳем, ки шумо ин молро харидан мехоҳед.",
    your_name: "Номи шумо", name_placeholder: "Ба шумо чӣ тавр муроҷиат кунем",
    phone_number: "Рақами телефон", optional: "(ихтиёрӣ)", message: "Паём",
    message_placeholder: "Масалан: ранги дигар лозим аст, расонидан ба Хуҷанд",
    go_to_chat: "Гузаштан ба чат бо фурӯшанда", language_switch: "Иваз кардани забон",
    view_collection: "Дидани коллексия", write_seller: "Ба фурӯшанда навиштан",
    search_placeholder: "Диван, хобгоҳ, миз…", search_aria: "Ҷустуҷӯ дар эълонҳо",
    home_aria: "Muslihiddin Mebel — саҳифаи асосӣ", quick_actions: "Амалҳои зуд", sections: "Бахшҳо",
    country: "Тоҷикистон", breadcrumbs: "Гузариш", home: "Асосӣ",
    // page titles
    title_home: "Muslihiddin Mebel — мебел барои хобгоҳ",
    title_catalog: "Каталоги мебел — Muslihiddin Mebel",
    title_about: "Дар бораи мағоза — Muslihiddin Mebel",
    title_delivery: "Расонидан — Muslihiddin Mebel",
    title_contacts: "Тамос — Muslihiddin Mebel",
    title_chat: "Чат бо фурӯшанда — Muslihiddin Mebel",
    title_product: "Мебел — Muslihiddin Mebel",
    title_404: "Саҳифа ёфт нашуд — Muslihiddin Mebel", nf_title: "Саҳифа ёфт нашуд",
    nf_text: "Шояд эълон аллакай фурӯхта шуда ё суроға хато навишта шудааст. Ба каталог нигаред ё ба мо нависед.",
    // categories
    cat_bedroom: "Анҷомҳои хоб", cat_beds: "Катҳо", cat_wardrobes: "Ҷевонҳо", cat_dressers: "Мизҳои ороишӣ",
    cat_details: "Ҷевончаҳо, мизчаҳо, оинаҳо", cat_living: "Меҳмонхона", cat_dining: "Ошхона",
    all_goods: "Ҳама молҳо", favorites: "Интихобшуда", categories: "Категорияҳо", category: "Категория",
    // home page
    hero_pill: "Muslihiddin Mebel · Сифат · Услуб · Эътимод",
    hero_title: "Мебеле, ки аз нигоҳи <span>аввал дилро мебарад</span>",
    hero_text: "Анҷомҳои хоб, катҳо, ҷевонҳо ва мизҳои ороишӣ. Моделро интихоб кунед ва ба мо дар WhatsApp, Instagram ё Telegram нависед — фурӯшанда зуд ҷавоб медиҳад.",
    social_write: "Навиштан", social_follow: "Обуна шудан",
    stat_models: "модел дар каталог", stat_chat: "дархост дар чат", stat_delivery: "расонидан дар тамоми кишвар",
    logo_aria: "Логотипи Muslihiddin Mebel", motto: "Сифат · Услуб · Эътимод",
    float_title: "Мехоҳам «Хобгоҳи Арка»-ро харам", float_sent: "Паём ба фурӯшанда фиристода шуд ✓",
    m_bedrooms: "Анҷомҳои хоб", m_beds: "Катҳо бо равшанӣ", m_wardrobes: "Ҷевонҳо бо оина",
    m_dressers: "Мизҳои ороишӣ", m_delivery: "Расонидан дар тамоми Тоҷикистон", m_chat: "Ҷавоби зуд дар WhatsApp",
    all_ads_arrow: "Ҳама эълонҳо →", our_collection: "Коллексияи мо", see_all: "Ҳамаро дидан →",
    loading_ads: "Эълонҳо бор мешаванд…",
    how_title: "Чӣ тавр дар 3 қадам харидан мумкин",
    how_text: "Бе сабад ва формаҳои дароз — ҳама чиз дар WhatsApp бо фурӯшанда ҳал мешавад.",
    step1_title: "Молро интихоб кунед", step1_text: "Мебелро тавассути ҷустуҷӯ ё категорияҳо ёбед.",
    step2_title: "Дар WhatsApp нависед", step2_text: "Паёми тайёр дар бораи мол кушода мешавад — танҳо онро фиристед.",
    step3_title: "Дар бораи расонидан мувофиқа кунед", step3_text: "Нарх, мавҷудият ва расониданро дар Тоҷикистон аниқ кунед.",
    feat_turkey: "Мебел аз Туркия", feat_turkey_text: "Коллексияҳое, ки бо диққат ба мавод ва сифат интихоб шудаанд.",
    feat_delivery: "Расонидан дар тамоми кишвар", feat_delivery_text: "Мӯҳлат ва арзиш аз шаҳр вобаста аст — дар WhatsApp аниқ мекунем.",
    feat_chat: "Ҷавоби зуд", feat_chat_text: "Дар WhatsApp, Telegram ё Instagram нависед — фурӯшанда зуд ҷавоб медиҳад.",
    // catalog
    filters: "Филтрҳо", price_som: "Нарх, сомонӣ", from: "аз", to: "то", price_from: "Нарх аз", price_to: "Нарх то",
    price_hint: "Молҳо бо нархи мувофиқашаванда ҳамеша нишон дода мешаванд.",
    help_title: "Чизи лозимиро наёфтед?", help_text: "Ба фурӯшанда нависед — мебелро мувофиқи хонаи шумо интихоб мекунем.",
    write_chat: "Ба чат навиштан", loading: "Бор мешавад…", sort: "Тартиб",
    sort_default: "Тартиби мағоза", sort_new: "Аввал навҳо", sort_cheap: "Аввал арзонҳо", sort_expensive: "Аввал гаронҳо", sort_name: "Аз рӯи ном",
    found_count: "Эълонҳо ёфт шуд: {n}", search_prefix: "Ҷустуҷӯ",
    fav_empty: "Дар интихобшуда ҳоло холӣ аст", nothing_found: "Ҳеҷ чиз ёфт нашуд",
    try_filters: "Филтрҳоро тағйир диҳед ё ба фурӯшанда нависед — варианти мувофиқ меёбем.",
    models_one: "модел", models_few: "модел", models_many: "модел",
    // about
    about_img_alt: "Интерьери равшан бо мебел аз маводи табиӣ", philosophy: "Фалсафаи мо",
    about_h2: "Мебеле, ки ҷузви зиндагӣ мегардад",
    about_text: "Дар сомона — эълонҳои навтарин. Мол писанд омад? Ба мо дар WhatsApp, Telegram ё Instagram нависед — зуд ҷавоб медиҳем.",
    to_catalog: "Гузаштан ба каталог",
    character: "Хислат", character_text: "Чизҳои ҷолибе меёбем, ки ба интерьер кайфият мебахшанд.",
    comfort: "Роҳат", comfort_text: "Барои зиндагии ҳаррӯза мебели мувофиқ интихоб карданро ёрӣ медиҳем.",
    care: "Ғамхорӣ", care_text: "Дар WhatsApp дар тамос мемонем ва дар ҳар марҳилаи интихоб маслиҳат медиҳем.",
    // delivery
    delivery_h1: "Расонидан дар тамоми Тоҷикистон", delivery_h2: "Аз эълон то хонаи шумо",
    d1: "Интихоб мекунед", d1_text: "Молро дар каталог ёбед ва «Дар WhatsApp навиштан»-ро пахш кунед.",
    d2: "Муҳокима мекунем", d2_text: "Дар WhatsApp мавҷудиятро месанҷем ва шартҳо, мӯҳлат ва арзишро мувофиқа мекунем.",
    d3: "Мерасонем", d3_text: "Роҳи қулайи расониданро то шаҳри шумо интихоб мекунем.",
    delivery_q: "Дар бораи расонидан савол доред?", delivery_q_text: "Ба фурӯшанда нависед — тафсилоти фармоиши шуморо аниқ мекунем.",
    // contacts
    contacts_h1: "Бо мо тамос гиред", fastest: "Аз ҳама тезтар", site_chat: "Чат дар сомона",
    site_chat_text: "Мукотиба нигоҳ дошта мешавад ва фурӯшанда мебинад, ки кадом мол шуморо шавқманд кардааст.",
    call: "Занг задан", write: "Навиштан", news: "Навигариҳо", address: "Суроға", hours: "Соатҳои корӣ",
    looking: "Чизи мушаххасеро меҷӯед?", looking_text: "Ҳама эълонҳоро бинед ва дар он чи писандатон омад, «Дар WhatsApp навиштан»-ро пахш кунед.",
    wa_card_text: "Нависед — фурӯшанда дар бораи мол, нарх ва расонидан зуд ҷавоб медиҳад.",
    open_catalog: "Кушодани каталог",
    // chat
    chat_with_seller: "Чат бо фурӯшанда", furniture_shop: "Мағозаи мебел",
    seller_text: "Ба саволҳо дар бораи мавҷудият, нарх ва расонидан ҷавоб медиҳем. Ҷавобҳои нав дар чат худкор пайдо мешаванд.",
    back_to_ads: "Бозгашт ба эълонҳо", seller: "Фурӯшанда", chat_on_site: "чат дар сомона",
    write_to_seller: "Ба фурӯшанда нависед",
    chat_start_text: "Ё молеро аз каталог интихоб кунед ва «Харидан»-ро пахш кунед — паём худкор фиристода мешавад.",
    phone: "Телефон", start_placeholder: "Салом! Мехостам бипурсам…", send: "Фиристодан",
    composer_placeholder: "Паём нависед…", want_buy: "Мехоҳам харам",
    // product
    product: "Мол", similar: "Эълонҳои монанд", whole_catalog: "Тамоми каталог →", loading_ad: "Эълон бор мешавад…",
    price_negotiable: "Нарх бо мувофиқа", somoni: "сомонӣ", sold: "Фурӯхта шуд", product_sold: "Мол фурӯхта шуд",
    to_favorites: "Ба интихобшуда", in_favorites: "Дар интихобшуда",
    fav_added: "Ба интихобшуда илова шуд", fav_removed: "Аз интихобшуда хориҷ шуд",
    buy: "Харидан", furniture: "Мебел",
    write_whatsapp: "Дар WhatsApp навиштан", wa_message: "Ассалому алейкум! Мехоҳам харам",
    ad_not_found: "Эълон ёфт нашуд", maybe_sold: "Шояд мол аллакай фурӯхта шудааст. Эълонҳои дигарро бинед.",
    photo_n: "Акс {n}", description_h: "Тавсиф", default_desc: "Ҷузъи ҷолиб барои хонаи шумо.",
    specs: "Хусусиятҳо", spec_made: "Истеҳсол", turkey: "Туркия", all_tj: "Дар тамоми Тоҷикистон",
    spec_stock: "Мавҷудият", ask_in_chat: "Дар WhatsApp пурсед", show_phone: "Нишон додани телефон",
    buy_hint: "WhatsApp бо паёми тайёр дар бораи ҳамин мол кушода мешавад — танҳо «Фиристодан»-ро пахш кунед.",
    // feedback
    enter_name: "Номи худро нависед.", enter_phone: "Рақами телефонро нависед.",
    sending_to_seller: "Паём ба фурӯшанда фиристода мешавад…", done_opening: "Тайёр! Чат кушода мешавад…",
    sending: "Фиристода мешавад…", generic_error: "Хатогӣ рух дод. Боз кӯшиш кунед.",
    catalog_unavailable: "Ҳоло каталог дастрас нест. Саҳифаро аз нав бор кунед.",
  },
  ru: {
    delivery_country: "Доставка по всей стране",
    find: "Найти", catalog: "Каталог", chat: "Чат",
    bedrooms: "Спальни", beds: "Кровати", wardrobes: "Шкафы",
    dressers: "Туалетные столики", details: "Комоды и зеркала",
    about: "О магазине", delivery: "Доставка", contacts: "Контакты",
    footer_about: "Мебель из Турции с доставкой по Таджикистану. Нажмите «Написать в WhatsApp» на любом объявлении — продавец вам ответит.",
    for_buyers: "Покупателям", all_ads: "Все объявления", my_chat: "Мой чат с продавцом",
    shop: "Магазин", connection: "Связь", owner_login: "Вход для владельца",
    close: "Закрыть", buy_furniture: "Купить мебель",
    buy_note: "Мы откроем чат с продавцом и сразу отправим ему сообщение, что вы хотите купить этот товар.",
    your_name: "Ваше имя", name_placeholder: "Как к вам обращаться",
    phone_number: "Номер телефона", optional: "(необязательно)", message: "Сообщение",
    message_placeholder: "Например: нужен другой цвет, доставка в Худжанд",
    go_to_chat: "Перейти в чат с продавцом", language_switch: "Переключить язык",
    view_collection: "Смотреть коллекцию", write_seller: "Написать продавцу",
    search_placeholder: "Диван, спальня, стол…", search_aria: "Поиск по объявлениям",
    home_aria: "Muslihiddin Mebel — главная", quick_actions: "Быстрые действия", sections: "Разделы",
    country: "Таджикистан", breadcrumbs: "Навигация", home: "Главная",
    title_home: "Muslihiddin Mebel — мебель для спальни",
    title_catalog: "Каталог мебели — Muslihiddin Mebel",
    title_about: "О магазине — Muslihiddin Mebel",
    title_delivery: "Доставка — Muslihiddin Mebel",
    title_contacts: "Контакты — Muslihiddin Mebel",
    title_chat: "Чат с продавцом — Muslihiddin Mebel",
    title_product: "Мебель — Muslihiddin Mebel",
    title_404: "Страница не найдена — Muslihiddin Mebel", nf_title: "Страница не найдена",
    nf_text: "Возможно, объявление уже продано или адрес набран с ошибкой. Загляните в каталог или напишите нам.",
    cat_bedroom: "Спальные гарнитуры", cat_beds: "Кровати", cat_wardrobes: "Шкафы", cat_dressers: "Туалетные столики",
    cat_details: "Комоды, тумбы, зеркала", cat_living: "Гостиная", cat_dining: "Столовая",
    all_goods: "Все товары", favorites: "Избранное", categories: "Категории", category: "Категория",
    hero_pill: "Muslihiddin Mebel · Качество · Стиль · Доверие",
    hero_title: "Мебель, в которую <span>влюбляешься с первого взгляда</span>",
    hero_text: "Спальные гарнитуры, кровати, шкафы и туалетные столики. Выберите модель и напишите нам в WhatsApp, Instagram или Telegram — продавец быстро ответит.",
    social_write: "Написать", social_follow: "Подписаться",
    stat_models: "моделей в каталоге", stat_chat: "заявки в чате", stat_delivery: "доставка по стране",
    logo_aria: "Логотип Muslihiddin Mebel", motto: "Качество · Стиль · Доверие",
    float_title: "Хочу купить «Спальня Арка»", float_sent: "Сообщение отправлено продавцу ✓",
    m_bedrooms: "Спальные гарнитуры", m_beds: "Кровати с подсветкой", m_wardrobes: "Шкафы с зеркалами",
    m_dressers: "Туалетные столики", m_delivery: "Доставка по Таджикистану", m_chat: "Быстрый ответ в WhatsApp",
    all_ads_arrow: "Все объявления →", our_collection: "Наша коллекция", see_all: "Смотреть все →",
    loading_ads: "Загружаем объявления…",
    how_title: "Как купить за 3 шага",
    how_text: "Никаких корзин и долгих форм — всё решается с продавцом в WhatsApp.",
    step1_title: "Выберите товар", step1_text: "Найдите мебель через поиск или категории.",
    step2_title: "Напишите в WhatsApp", step2_text: "Откроется готовое сообщение о товаре — останется его отправить.",
    step3_title: "Договоритесь о доставке", step3_text: "Уточните цену, наличие и доставку по Таджикистану.",
    feat_turkey: "Мебель из Турции", feat_turkey_text: "Коллекции, подобранные с вниманием к материалам и качеству.",
    feat_delivery: "Доставка по стране", feat_delivery_text: "Сроки и стоимость зависят от города — уточним в WhatsApp.",
    feat_chat: "Быстрый ответ", feat_chat_text: "Напишите в WhatsApp, Telegram или Instagram — продавец быстро ответит.",
    filters: "Фильтры", price_som: "Цена, сомони", from: "от", to: "до", price_from: "Цена от", price_to: "Цена до",
    price_hint: "Товары с договорной ценой показываются всегда.",
    help_title: "Не нашли нужное?", help_text: "Напишите продавцу — подберём мебель под ваш интерьер.",
    write_chat: "Написать в чат", loading: "Загрузка…", sort: "Сортировка",
    sort_default: "По порядку магазина", sort_new: "Сначала новые", sort_cheap: "Сначала дешевле", sort_expensive: "Сначала дороже", sort_name: "По названию",
    found_count: "Найдено объявлений: {n}", search_prefix: "Поиск",
    fav_empty: "В избранном пока пусто", nothing_found: "Ничего не найдено",
    try_filters: "Попробуйте изменить фильтры или напишите продавцу — подберём вариант.",
    models_one: "модель", models_few: "модели", models_many: "моделей",
    about_img_alt: "Светлый интерьер с мебелью из натуральных материалов", philosophy: "Наша философия",
    about_h2: "Мебель, которая становится частью жизни",
    about_text: "На сайте — актуальные объявления. Понравился товар? Напишите нам в WhatsApp, Telegram или Instagram — быстро ответим.",
    to_catalog: "Перейти в каталог",
    character: "Характер", character_text: "Находим выразительные вещи, которые создают настроение интерьера.",
    comfort: "Комфорт", comfort_text: "Помогаем выбрать мебель для настоящей повседневной жизни.",
    care: "Забота", care_text: "Остаёмся на связи в WhatsApp и подсказываем на каждом этапе выбора.",
    delivery_h1: "Доставка по Таджикистану", delivery_h2: "От объявления до вашего дома",
    d1: "Выбираете", d1_text: "Найдите товар в каталоге и нажмите «Написать в WhatsApp».",
    d2: "Обсуждаем", d2_text: "В WhatsApp проверим наличие и согласуем условия, сроки и стоимость.",
    d3: "Доставляем", d3_text: "Подберём удобный вариант доставки до вашего города.",
    delivery_q: "Есть вопросы по доставке?", delivery_q_text: "Напишите продавцу — уточним детали для вашего заказа.",
    contacts_h1: "Свяжитесь с нами", fastest: "Быстрее всего", site_chat: "Чат на сайте",
    site_chat_text: "Переписка сохраняется, а продавец видит, какой товар вас интересует.",
    call: "Позвонить", write: "Написать", news: "Новинки", address: "Адрес", hours: "Режим работы",
    looking: "Ищете что-то конкретное?", looking_text: "Смотрите все объявления и нажимайте «Написать в WhatsApp» на том, что понравилось.",
    wa_card_text: "Напишите — продавец быстро ответит о товаре, цене и доставке.",
    open_catalog: "Открыть каталог",
    chat_with_seller: "Чат с продавцом", furniture_shop: "Магазин мебели",
    seller_text: "Отвечаем на вопросы о наличии, цене и доставке. Новые ответы появляются в чате автоматически.",
    back_to_ads: "Вернуться к объявлениям", seller: "Продавец", chat_on_site: "чат на сайте",
    write_to_seller: "Напишите продавцу",
    chat_start_text: "Или выберите товар в каталоге и нажмите «Купить» — сообщение отправится автоматически.",
    phone: "Телефон", start_placeholder: "Здравствуйте! Хочу узнать…", send: "Отправить",
    composer_placeholder: "Напишите сообщение…", want_buy: "Хочу купить",
    product: "Товар", similar: "Похожие объявления", whole_catalog: "Весь каталог →", loading_ad: "Загружаем объявление…",
    price_negotiable: "Цена договорная", somoni: "сомони", sold: "Продано", product_sold: "Товар продан",
    to_favorites: "В избранное", in_favorites: "В избранном",
    fav_added: "Добавлено в избранное", fav_removed: "Удалено из избранного",
    buy: "Купить", furniture: "Мебель",
    write_whatsapp: "Написать в WhatsApp", wa_message: "Здравствуйте! Хочу купить",
    ad_not_found: "Объявление не найдено", maybe_sold: "Возможно, товар уже продан. Посмотрите другие объявления.",
    photo_n: "Фото {n}", description_h: "Описание", default_desc: "Выразительная деталь для вашего дома.",
    specs: "Характеристики", spec_made: "Производство", turkey: "Турция", all_tj: "По всему Таджикистану",
    spec_stock: "Наличие", ask_in_chat: "Уточняйте в WhatsApp", show_phone: "Показать телефон",
    buy_hint: "Откроется WhatsApp с готовым сообщением об этом товаре — останется нажать «Отправить».",
    enter_name: "Укажите ваше имя.", enter_phone: "Укажите номер телефона.",
    sending_to_seller: "Отправляем сообщение продавцу…", done_opening: "Готово! Открываем чат…",
    sending: "Отправляем…", generic_error: "Что-то пошло не так. Попробуйте ещё раз.",
    catalog_unavailable: "Каталог пока недоступен. Попробуйте обновить страницу.",
  },
};

let language = store(LANGUAGE_KEY) || "tg";
if (!I18N[language]) language = "tg";
document.documentElement.lang = language;
const LOCALE = language === "tg" ? "tg-TJ" : "ru-RU";

function t(key, vars) {
  let text = (I18N[language] && I18N[language][key]) || I18N.tg[key] || key;
  if (vars) for (const [name, value] of Object.entries(vars)) text = text.replace(`{${name}}`, String(value));
  return text;
}

function applyTranslations() {
  document.querySelectorAll("[data-i18n]").forEach((node) => {
    node.textContent = t(node.dataset.i18n);
  });
  // Only for markup that comes from the I18N table above, never from user data.
  document.querySelectorAll("[data-i18n-html]").forEach((node) => {
    node.innerHTML = t(node.dataset.i18nHtml);
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((node) => {
    node.placeholder = t(node.dataset.i18nPlaceholder);
  });
  document.querySelectorAll("[data-i18n-aria]").forEach((node) => {
    node.setAttribute("aria-label", t(node.dataset.i18nAria));
  });
  document.querySelectorAll("[data-i18n-alt]").forEach((node) => {
    node.alt = t(node.dataset.i18nAlt);
  });
  const toggle = document.querySelector("#language-toggle");
  if (toggle) {
    toggle.textContent = language === "tg" ? "Русский" : "Тоҷикӣ";
  }
}

const CATEGORY_NAMES = Object.fromEntries(
  ["bedroom", "beds", "wardrobes", "dressers", "details", "living", "dining"].map((key) => [key, t(`cat_${key}`)])
);

const page = document.body.dataset.page;
const SHOP_PHONE = document.body.dataset.phone || "";
const SHOP_PHONE_HREF = document.body.dataset.phoneHref || "";
const SHOP_PHONE2 = document.body.dataset.phone2 || "";
const SHOP_PHONE2_HREF = document.body.dataset.phone2Href || "";
const SHOP_CITY = document.body.dataset.city || t("country");
const SHOP_WHATSAPP = document.body.dataset.whatsapp || "992502105000";
const SHOP_TELEGRAM_URL = document.body.dataset.telegramUrl || "";
const SHOP_INSTAGRAM_URL = document.body.dataset.instagramUrl || "";
const productGrid = document.querySelector("#product-grid");
const productDetail = document.querySelector("#product-detail");

let products = [];
const state = {
  category: "all",
  query: "",
  sort: "default",
  min: null,
  max: null,
};

/* ------------------------------------------------------------ helpers */

function store(key, value) {
  try {
    if (value === undefined) return localStorage.getItem(key);
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    return null;
  }
  return null;
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined && text !== null) node.textContent = text;
  return node;
}

function icon(id, className = "") {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  if (className) svg.setAttribute("class", className);
  svg.setAttribute("aria-hidden", "true");
  const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
  use.setAttribute("href", `#${id}`);
  svg.append(use);
  return svg;
}

function formatPrice(price) {
  if (!price) return t("price_negotiable");
  return `${Number(price).toLocaleString(LOCALE)} ${t("somoni")}`;
}

function productUrl(product) {
  return `/product/${encodeURIComponent(product.id)}`;
}

function getFavorites() {
  try {
    const saved = JSON.parse(store(FAVORITES_KEY) || "[]");
    return new Set(Array.isArray(saved) ? saved.filter((id) => typeof id === "string") : []);
  } catch {
    return new Set();
  }
}

function toggleFavorite(id) {
  const favorites = getFavorites();
  if (favorites.has(id)) favorites.delete(id);
  else favorites.add(id);
  store(FAVORITES_KEY, JSON.stringify([...favorites]));
  return favorites.has(id);
}

let toastTimer;
function toast(message) {
  const node = document.querySelector("#toast");
  if (!node) return;
  node.textContent = message;
  node.hidden = false;
  requestAnimationFrame(() => node.classList.add("is-visible"));
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    node.classList.remove("is-visible");
    setTimeout(() => { node.hidden = true; }, 250);
  }, 2600);
}

async function api(path, options = {}) {
  const headers = new Headers(options.headers || {});
  if (options.body) headers.set("Content-Type", "application/json");
  headers.set("X-Language", language);
  const response = await fetch(path, { ...options, headers });
  let result = null;
  try {
    result = await response.json();
  } catch {
    result = null;
  }
  if (!response.ok) {
    const error = new Error((result && result.error) || t("generic_error"));
    error.status = response.status;
    throw error;
  }
  return result;
}

/* ------------------------------------------------------------ listings */

// Uploaded photos have a 640px WebP copy for cards and gallery thumbnails (≈4× lighter).
function thumbUrl(src) {
  const match = /^\/media\/uploads\/([a-f0-9]{24})\.(?:jpg|png|webp)$/.exec(src || "");
  return match ? `/media/thumbs/${match[1]}.webp` : src;
}

function buildCard(product, index) {
  const card = el("article", "listing-card");
  card.style.setProperty("--i", String(index));

  const media = el("div", "listing-media");
  const link = el("a", "listing-image-link");
  link.href = productUrl(product);
  link.setAttribute("aria-label", product.name);
  const image = document.createElement("img");
  image.src = thumbUrl(product.image);
  image.alt = product.name;
  image.loading = "lazy";
  image.decoding = "async";
  // Photos fade in over a shimmer once they have loaded.
  const markLoaded = () => image.classList.add("is-loaded");
  if (image.complete) markLoaded();
  else {
    image.addEventListener("load", markLoaded, { once: true });
    image.addEventListener("error", markLoaded, { once: true });
  }
  link.append(image);
  media.append(link);
  if (product.sold) {
    card.classList.add("is-sold");
    media.append(el("span", "sold-badge", t("sold")));
  } else if (product.label) {
    media.append(el("span", "listing-label", product.label));
  }
  const photoCount = (product.images || []).length;
  if (photoCount > 1) media.append(el("span", "photo-count", `📷 ${photoCount}`));

  const fav = el("button", "fav-button");
  fav.type = "button";
  const isFav = getFavorites().has(product.id);
  fav.classList.toggle("is-active", isFav);
  fav.setAttribute("aria-pressed", String(isFav));
  fav.setAttribute("aria-label", `${t("to_favorites")}: ${product.name}`);
  fav.append(icon("i-heart"));
  fav.addEventListener("click", () => {
    const active = toggleFavorite(product.id);
    fav.classList.toggle("is-active", active);
    fav.setAttribute("aria-pressed", String(active));
    if (active) burst(fav);
    toast(active ? t("fav_added") : t("fav_removed"));
    updateCounts();
    if (state.category === "favorites") renderProducts();
  });
  media.append(fav);

  const body = el("div", "listing-body");
  body.append(el("p", product.price ? "listing-price" : "listing-price is-muted", formatPrice(product.price)));
  const title = el("a", "listing-title", product.name);
  title.href = productUrl(product);
  body.append(title);
  if (product.description) body.append(el("p", "listing-desc", product.description));
  const meta = el("p", "listing-meta");
  meta.append(icon("i-pin"), document.createTextNode(`${SHOP_CITY} · ${CATEGORY_NAMES[product.category] || t("furniture")}`));
  body.append(meta);

  let buy;
  if (product.sold) {
    buy = el("button", "btn btn-block listing-buy");
    buy.type = "button";
    buy.disabled = true;
    buy.textContent = t("sold");
  } else {
    buy = whatsappButton(product, "btn btn-whatsapp btn-block listing-buy");
  }
  body.append(buy);

  card.append(media, body);
  return card;
}

function filteredProducts() {
  const excluded = productGrid?.dataset.excludeProduct || "";
  const favorites = getFavorites();
  const query = state.query.toLowerCase();
  let list = products.filter((product) => product.id !== excluded);

  if (state.category === "favorites") list = list.filter((product) => favorites.has(product.id));
  else if (state.category !== "all") list = list.filter((product) => product.category === state.category);
  if (query) {
    // Every typed word must start some word of the product ("шкаф" finds "шкафы",
    // but "арка" no longer finds the Tajik "марказ").
    const terms = query.split(/[^\p{L}\p{N}]+/u).filter(Boolean);
    list = list.filter((product) => {
      const words = `${product.searchText || product.name} ${CATEGORY_NAMES[product.category] || ""}`
        .toLowerCase().split(/[^\p{L}\p{N}]+/u);
      return terms.every((term) => words.some((word) => word.startsWith(term)));
    });
  }
  if (state.min !== null) list = list.filter((product) => !product.price || product.price >= state.min);
  if (state.max !== null) list = list.filter((product) => !product.price || product.price <= state.max);

  const withIndex = list.map((product) => ({ product, index: products.indexOf(product) }));
  const priceOr = (product, fallback) => product.price || fallback;
  if (state.sort === "new") withIndex.sort((a, b) => b.index - a.index);
  if (state.sort === "cheap") withIndex.sort((a, b) => priceOr(a.product, Infinity) - priceOr(b.product, Infinity));
  if (state.sort === "expensive") withIndex.sort((a, b) => priceOr(b.product, -1) - priceOr(a.product, -1));
  if (state.sort === "name") withIndex.sort((a, b) => a.product.name.localeCompare(b.product.name, language === "tg" ? "tg" : "ru"));
  return withIndex.map((entry) => entry.product);
}

function renderProducts() {
  if (!productGrid) return;
  productGrid.replaceChildren();
  let visible = filteredProducts();
  const limit = Number(productGrid.dataset.limit || 0);
  if (limit) visible = visible.slice(0, limit);

  const count = document.querySelector("#results-count");
  if (count) count.textContent = t("found_count", { n: visible.length });
  const title = document.querySelector("#catalog-title");
  if (title) {
    let text = state.category === "favorites" ? t("favorites") : CATEGORY_NAMES[state.category] || t("all_ads");
    if (state.query) text = `${t("search_prefix")}: «${state.query}»`;
    title.textContent = text;
  }

  if (visible.length === 0) {
    const empty = el("div", "empty-state");
    empty.append(
      el("b", "", state.category === "favorites" ? t("fav_empty") : t("nothing_found")),
      el("p", "", t("try_filters")),
    );
    const link = el("a", "btn btn-whatsapp", t("write_whatsapp"));
    link.href = `https://wa.me/${SHOP_WHATSAPP}`;
    link.target = "_blank";
    link.rel = "noreferrer";
    empty.append(link);
    productGrid.append(empty);
    return;
  }
  visible.forEach((product, index) => productGrid.append(buildCard(product, index)));
}

function updateCounts() {
  const counts = { all: products.length, favorites: 0 };
  const favorites = getFavorites();
  for (const product of products) {
    counts[product.category] = (counts[product.category] || 0) + 1;
    if (favorites.has(product.id)) counts.favorites += 1;
  }
  document.querySelectorAll("[data-count]").forEach((node) => {
    const value = counts[node.dataset.count] || 0;
    if (node.hasAttribute("data-count-up")) countUp(node, value);
    else node.textContent = node.closest(".category-tile")
      ? `${value} ${plural(value, [t("models_one"), t("models_few"), t("models_many")])}`
      : String(value);
  });
}

function plural(n, forms) {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return forms[0];
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return forms[1];
  return forms[2];
}

function countUp(node, target) {
  if (node.dataset.done === String(target)) return;
  node.dataset.done = String(target);
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    node.textContent = String(target);
    return;
  }
  const start = performance.now();
  const duration = 1600;
  const step = (now) => {
    const progress = Math.min(1, (now - start) / duration);
    node.textContent = String(Math.round(target * (1 - Math.pow(1 - progress, 3))));
    if (progress < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

function setupCatalogControls() {
  const params = new URLSearchParams(window.location.search);
  const category = params.get("category");
  if (category && (CATEGORY_NAMES[category] || category === "favorites")) state.category = category;
  state.query = (params.get("q") || "").trim().slice(0, 80);

  document.querySelectorAll(".category-tab").forEach((button) => {
    button.classList.toggle("is-active", (button.dataset.category || "all") === state.category);
    button.addEventListener("click", () => {
      state.category = button.dataset.category || "all";
      document.querySelectorAll(".category-tab").forEach((tab) => tab.classList.toggle("is-active", tab === button));
      const url = new URL(window.location.href);
      if (state.category === "all") url.searchParams.delete("category");
      else url.searchParams.set("category", state.category);
      history.replaceState(null, "", url);
      renderProducts();
    });
  });

  document.querySelector("#sort-select")?.addEventListener("change", (event) => {
    state.sort = event.target.value;
    renderProducts();
  });
  const readPrice = (input) => {
    const value = Number(input.value);
    return input.value !== "" && Number.isFinite(value) && value >= 0 ? value : null;
  };
  const minInput = document.querySelector("#price-min");
  const maxInput = document.querySelector("#price-max");
  [minInput, maxInput].forEach((input) => input?.addEventListener("input", () => {
    state.min = readPrice(minInput);
    state.max = readPrice(maxInput);
    renderProducts();
  }));
}

/* ------------------------------------------------------------ product page */

function renderProductDetail() {
  if (!productDetail) return;
  const product = products.find((entry) => entry.id === productDetail.dataset.productId);
  productDetail.querySelector(".loading-state")?.remove();

  if (!product) {
    document.title = `${t("ad_not_found")} — Muslihiddin Mebel`;
    const notFound = el("div", "empty-state");
    notFound.append(el("b", "", t("ad_not_found")), el("p", "", t("maybe_sold")));
    const link = el("a", "btn btn-primary", t("open_catalog"));
    link.href = "/catalog";
    notFound.append(link);
    productDetail.append(notFound);
    return;
  }

  document.title = `${product.name} — Muslihiddin Mebel`;
  const crumb = document.querySelector("[data-detail-breadcrumb]");
  if (crumb) crumb.textContent = product.name;

  const main = el("div", "detail-main");
  const photo = el("div", "detail-photo");
  const image = document.createElement("img");
  const images = Array.isArray(product.images) && product.images.length ? product.images : [product.image];
  image.src = images[0];
  image.alt = product.name;
  image.fetchPriority = "high";
  photo.append(image);
  if (product.sold) photo.append(el("span", "sold-badge", t("sold")));
  else if (product.label) photo.append(el("span", "listing-label", product.label));
  const gallery = el("div", "detail-gallery");
  gallery.append(photo);
  if (images.length > 1) {
    const thumbs = el("div", "thumbs");
    images.forEach((src, index) => {
      const thumb = el("button", index === 0 ? "thumb is-active" : "thumb");
      thumb.type = "button";
      thumb.setAttribute("aria-label", t("photo_n", { n: index + 1 }));
      const small = document.createElement("img");
      small.src = thumbUrl(src);
      small.alt = "";
      small.loading = "lazy";
      thumb.append(small);
      thumb.addEventListener("click", () => {
        if (image.getAttribute("src") === src) return;
        image.src = src;
        if (!reducedMotion && image.animate) {
          image.animate(
            [{ opacity: 0, transform: "scale(1.06)", filter: "blur(10px)" }, { opacity: 1, transform: "none", filter: "none" }],
            { duration: 600, easing: "cubic-bezier(.16, 1, .3, 1)" },
          );
        }
        thumbs.querySelectorAll(".thumb").forEach((other) => other.classList.toggle("is-active", other === thumb));
      });
      thumbs.append(thumb);
    });
    gallery.append(thumbs);
  }

  const description = el("div", "detail-box");
  description.append(el("h2", "", t("description_h")), el("p", "", product.description || t("default_desc")));
  const specs = el("dl", "spec-list");
  const rows = [
    [t("category"), CATEGORY_NAMES[product.category] || t("furniture")],
    [t("spec_made"), t("turkey")],
    [t("delivery"), t("all_tj")],
    [t("spec_stock"), t("ask_in_chat")],
  ];
  for (const [term, value] of rows) {
    const row = el("div");
    row.append(el("dt", "", term), el("dd", "", value));
    specs.append(row);
  }
  const specsBox = el("div", "detail-box");
  specsBox.append(el("h2", "", t("specs")), specs);
  main.append(gallery, description, specsBox);

  const aside = el("aside", "detail-aside");
  const buyBox = el("div", "buy-box");
  buyBox.append(
    el("h1", "detail-title", product.name),
    el("p", product.price ? "detail-price" : "detail-price is-muted", formatPrice(product.price)),
  );
  const meta = el("p", "listing-meta");
  meta.append(icon("i-pin"), document.createTextNode(`${SHOP_CITY} · ${CATEGORY_NAMES[product.category] || t("furniture")}`));
  buyBox.append(meta);

  let buy;
  if (product.sold) {
    buy = el("button", "btn btn-lg btn-block");
    buy.type = "button";
    buy.disabled = true;
    buy.textContent = t("product_sold");
  } else {
    buy = whatsappButton(product, "btn btn-whatsapp btn-lg btn-block");
  }

  const phone = el("button", "btn btn-outline btn-lg btn-block");
  phone.type = "button";
  phone.append(icon("i-phone"), document.createTextNode(t("show_phone")));
  phone.addEventListener("click", () => {
    const link = el("a", "btn btn-outline btn-lg btn-block");
    link.href = `tel:${SHOP_PHONE_HREF}`;
    link.append(icon("i-phone"), document.createTextNode(SHOP_PHONE));
    const links = [link];
    if (SHOP_PHONE2) {
      const second = el("a", "btn btn-outline btn-lg btn-block");
      second.href = `tel:${SHOP_PHONE2_HREF}`;
      second.append(icon("i-phone"), document.createTextNode(SHOP_PHONE2));
      links.push(second);
    }
    phone.replaceWith(...links);
  });

  const fav = el("button", "btn btn-outline btn-block");
  fav.type = "button";
  const syncFav = () => {
    const active = getFavorites().has(product.id);
    fav.replaceChildren(icon("i-heart"), document.createTextNode(active ? t("in_favorites") : t("to_favorites")));
    fav.classList.toggle("is-active", active);
  };
  syncFav();
  fav.addEventListener("click", () => {
    const active = toggleFavorite(product.id);
    toast(active ? t("fav_added") : t("fav_removed"));
    syncFav();
    if (active) burst(fav);
  });
  buyBox.append(buy, phone, fav, el("p", "buy-hint", t("buy_hint")));

  const seller = el("div", "seller-card");
  const top = el("div", "seller-top");
  const sellerName = el("div");
  sellerName.append(el("b", "", "Muslihiddin Mebel"), el("small", "", `${t("furniture_shop")} · ${SHOP_CITY}`));
  const avatar = el("span", "seller-avatar");
  avatar.innerHTML = '<svg aria-hidden="true"><use href="#i-tree"/></svg>';
  top.append(avatar, sellerName);
  seller.append(top, socialLinks());

  aside.append(buyBox, seller);
  const layout = el("div", "detail-layout");
  layout.append(main, aside);
  productDetail.append(layout);
}

/* ------------------------------------------------------------ purchase flow */

// "Write on WhatsApp": opens a chat with the shop with a ready message about the product.
function whatsappButton(product, className) {
  const link = el("a", className);
  const price = product.price ? ` (${formatPrice(product.price)})` : "";
  // Names often already contain «…» (Шкаф «Amber»): only quote names without them.
  const name = /[«"]/.test(product.name) ? product.name : `«${product.name}»`;
  const text = `${t("wa_message")} ${name}${price}\n${new URL(productUrl(product), window.location.origin).href}`;
  link.href = `https://wa.me/${SHOP_WHATSAPP}?text=${encodeURIComponent(text)}`;
  link.target = "_blank";
  link.rel = "noreferrer";
  link.append(icon("i-whatsapp"), document.createTextNode(t("write_whatsapp")));
  return link;
}

// WhatsApp / Telegram / Instagram Direct buttons (the only ways to reach the shop).
function socialLinks() {
  const row = el("div", "seller-social");
  const items = [
    ["WhatsApp", "i-whatsapp", SHOP_WHATSAPP && `https://wa.me/${SHOP_WHATSAPP}`, "social-whatsapp"],
    ["Telegram", "i-telegram", SHOP_TELEGRAM_URL, "social-telegram"],
    ["Instagram", "i-instagram", SHOP_INSTAGRAM_URL, "social-instagram"],
  ];
  for (const [name, iconId, href, className] of items) {
    if (!href) continue;
    const link = el("a", `social-link ${className}`);
    link.href = href;
    link.target = "_blank";
    link.rel = "noreferrer";
    link.setAttribute("aria-label", `${t("social_write")}: ${name}`);
    link.append(icon(iconId), el("b", "", name));
    row.append(link);
  }
  return row;
}

/* ------------------------------------------------------------ motion */

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function setupHeroLogo() {
  const stage = document.querySelector("#hero-logo");
  if (!stage) return;
  // Split the wordmark into letters for the staggered 3D drop-in.
  let index = 0;
  stage.querySelectorAll("[data-split]").forEach((word) => {
    const letters = [...word.textContent];
    word.textContent = "";
    for (const letter of letters) {
      const span = el("span", "ch shine", letter);
      span.style.setProperty("--i", String(index++));
      word.append(span);
    }
  });
  if (reducedMotion) return;
  // Golden dust rising through the stage.
  const dust = stage.querySelector(".logo-particles");
  for (let i = 0; i < 28; i += 1) {
    const dot = document.createElement("i");
    dot.style.left = `${Math.random() * 100}%`;
    dot.style.setProperty("--s", `${2 + Math.random() * 5}px`);
    dot.style.setProperty("--t", `${7 + Math.random() * 8}s`);
    dot.style.setProperty("--delay", `${-Math.random() * 12}s`);
    dot.style.setProperty("--x", `${(Math.random() - 0.5) * 120}px`);
    dust.append(dot);
  }
  // 3D tilt that follows the mouse.
  const inner = stage.querySelector(".logo-stage");
  stage.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse") return;
    const box = stage.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = (event.clientY - box.top) / box.height - 0.5;
    inner.style.setProperty("--ry", `${x * 18}deg`);
    inner.style.setProperty("--rx", `${-y * 14}deg`);
  });
  stage.addEventListener("pointerleave", () => {
    inner.style.setProperty("--ry", "0deg");
    inner.style.setProperty("--rx", "0deg");
  });
}

const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
let revealObserver = null;

// Adds .is-visible once the element scrolls into view (at once without motion).
function observeReveal(node) {
  if (reducedMotion || !("IntersectionObserver" in window)) {
    node.classList.add("is-visible");
    return;
  }
  if (!revealObserver) {
    revealObserver = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
  }
  revealObserver.observe(node);
}

function setupReveal() {
  document.querySelectorAll(".reveal").forEach((item) => {
    const siblings = [...item.parentElement.children].filter((child) => child.classList.contains("reveal"));
    item.style.setProperty("--rd", `${Math.min(siblings.indexOf(item), 6) * 0.08}s`);
    observeReveal(item);
  });
  document.querySelectorAll(".info-media").forEach(observeReveal);
}

// Headings rise word by word out of a mask. Run after applyTranslations().
function setupSplitHeadings() {
  if (reducedMotion) return;
  const selector = ".page-head h1:not(#catalog-title), .block-head h2, .how-head h2, .cta-banner h2, .info-card h2, .chat-empty h2";
  document.querySelectorAll(selector).forEach((heading) => {
    if (heading.children.length) return;
    const text = heading.textContent.trim();
    const words = text.split(/\s+/);
    heading.setAttribute("aria-label", text);
    const parts = [];
    words.forEach((word, index) => {
      if (index) parts.push(document.createTextNode(" "));
      const outer = el("span", "w");
      outer.setAttribute("aria-hidden", "true");
      const inner = el("span", "wi", word);
      inner.style.setProperty("--wi", String(index));
      outer.append(inner);
      parts.push(outer);
    });
    heading.replaceChildren(...parts);
    heading.classList.add("split");
    observeReveal(heading);
  });
}

// 3D tilt and a soft light under the mouse on cards; magnetic big buttons.
function setupPointerEffects() {
  if (reducedMotion || !finePointer) return;
  const glow = ".listing-card, .category-tile, .feature, .contact-card, .filter-help, .seller-card";
  const tilt = ".listing-card, .category-tile";
  const magnets = ".btn-lg, .header-search .btn, .language-toggle";
  let lit = null;
  let magnet = null;
  let last = null;
  let frame = 0;

  const resetLit = (node) => {
    node.classList.remove("is-tilting", "is-lit");
    node.style.removeProperty("--rx");
    node.style.removeProperty("--ry");
  };
  const resetMagnet = (node) => {
    node.style.setProperty("--tx", "0px");
    node.style.setProperty("--ty", "0px");
    node.classList.remove("is-magnetic");
  };
  const update = () => {
    frame = 0;
    const target = last.target instanceof Element ? last.target : null;
    const card = target?.closest(glow) || null;
    if (lit && lit !== card) resetLit(lit);
    lit = card;
    if (card) {
      const box = card.getBoundingClientRect();
      const x = (last.clientX - box.left) / box.width;
      const y = (last.clientY - box.top) / box.height;
      card.style.setProperty("--mx", `${x * 100}%`);
      card.style.setProperty("--my", `${y * 100}%`);
      card.classList.add("is-lit");
      if (card.matches(tilt)) {
        card.style.setProperty("--rx", `${(0.5 - y) * 9}deg`);
        card.style.setProperty("--ry", `${(x - 0.5) * 11}deg`);
        card.classList.add("is-tilting");
      }
    }
    const button = target?.closest(magnets) || null;
    if (magnet && magnet !== button) resetMagnet(magnet);
    magnet = button;
    if (button) {
      const box = button.getBoundingClientRect();
      button.style.setProperty("--tx", `${(last.clientX - box.left - box.width / 2) * 0.22}px`);
      button.style.setProperty("--ty", `${(last.clientY - box.top - box.height / 2) * 0.35}px`);
      button.classList.add("is-magnetic");
    }
  };
  document.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse") return;
    last = event;
    if (!frame) frame = requestAnimationFrame(update);
  }, { passive: true });
  document.documentElement.addEventListener("mouseleave", () => {
    if (lit) resetLit(lit);
    if (magnet) resetMagnet(magnet);
    lit = magnet = null;
  });
}

// A golden ring that trails the mouse and grows over clickable things.
function setupCursor() {
  if (reducedMotion || !finePointer) return;
  const ring = el("div", "cursor-ring");
  ring.setAttribute("aria-hidden", "true");
  document.body.append(ring);
  let x = -100;
  let y = -100;
  let cx = x;
  let cy = y;
  let frame = 0;
  const loop = () => {
    cx += (x - cx) * 0.2;
    cy += (y - cy) * 0.2;
    ring.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
    frame = Math.abs(x - cx) + Math.abs(y - cy) > 0.3 ? requestAnimationFrame(loop) : 0;
  };
  document.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse") return;
    x = event.clientX;
    y = event.clientY;
    const target = event.target instanceof Element ? event.target : null;
    ring.classList.toggle("is-hover", Boolean(target?.closest("a, button, select, label, .listing-card")));
    ring.classList.add("is-on");
    if (!frame) frame = requestAnimationFrame(loop);
  }, { passive: true });
  document.addEventListener("pointerdown", () => ring.classList.add("is-down"));
  document.addEventListener("pointerup", () => ring.classList.remove("is-down"));
  document.documentElement.addEventListener("mouseleave", () => ring.classList.remove("is-on"));
}

// A wave from the exact point where a button was pressed.
function setupRipples() {
  if (reducedMotion) return;
  document.addEventListener("pointerdown", (event) => {
    const button = event.target instanceof Element ? event.target.closest(".btn") : null;
    if (!button || button.disabled) return;
    const box = button.getBoundingClientRect();
    const size = Math.max(box.width, box.height) * 2.2;
    const wave = el("span", "ripple");
    wave.style.width = wave.style.height = `${size}px`;
    wave.style.left = `${event.clientX - box.left - size / 2}px`;
    wave.style.top = `${event.clientY - box.top - size / 2}px`;
    button.append(wave);
    wave.addEventListener("animationend", () => wave.remove(), { once: true });
  });
}

// Gold progress line at the top and a parallax hero.
function setupScrollEffects() {
  const bar = el("div", "scroll-progress");
  bar.setAttribute("aria-hidden", "true");
  document.body.append(bar);
  const stage = document.querySelector(".hero-logo .logo-stage");
  const backdrop = document.querySelector(".hero-logo .logo-backdrop");
  let frame = 0;
  const update = () => {
    frame = 0;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? Math.min(1, window.scrollY / max) : 0})`;
    if (reducedMotion || !stage || window.scrollY > window.innerHeight * 1.5) return;
    stage.style.translate = `0 ${window.scrollY * 0.3}px`;
    stage.style.opacity = String(Math.max(0, 1 - window.scrollY / (window.innerHeight * 0.85)));
    if (backdrop) backdrop.style.translate = `0 ${window.scrollY * 0.12}px`;
  };
  const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  update();
}

// Browsers without cross-page View Transitions get a quick fade-out before leaving.
function setupPageTransitions() {
  if ("onpagereveal" in window || reducedMotion) return;
  document.addEventListener("click", (event) => {
    const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
    if (!link || event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if ((link.target && link.target !== "_self") || link.hasAttribute("download")) return;
    const url = new URL(link.href, window.location.href);
    if (url.origin !== window.location.origin || /^\/(admin|media|api)\b/.test(url.pathname)) return;
    if (url.pathname === window.location.pathname && url.search === window.location.search) return;
    event.preventDefault();
    document.documentElement.classList.add("is-leaving");
    setTimeout(() => { window.location.href = url.href; }, 260);
  });
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) document.documentElement.classList.remove("is-leaving");
  });
}

function burst(node) {
  if (reducedMotion) return;
  node.classList.remove("burst");
  void node.offsetWidth; // restart the animation
  node.classList.add("burst");
  setTimeout(() => node.classList.remove("burst"), 800);
}

function setupHeaderShadow() {
  const header = document.querySelector(".site-header");
  if (!header) return;
  const update = () => header.classList.toggle("is-scrolled", window.scrollY > 10);
  window.addEventListener("scroll", update, { passive: true });
  update();
}

setupHeroLogo();
applyTranslations();
setupSplitHeadings();
setupReveal();
setupHeaderShadow();
setupScrollEffects();
setupPointerEffects();
setupCursor();
setupRipples();
setupPageTransitions();
document.querySelector("#language-toggle")?.addEventListener("click", () => {
  language = language === "tg" ? "ru" : "tg";
  store(LANGUAGE_KEY, language);
  window.location.reload();
});

/* ------------------------------------------------------------ boot */

// name/description/label are Tajik; *_ru are the Russian versions (used when the site is in Russian).
// searchText keeps both languages, so a search finds a product whatever language it is typed in.
function localizeProduct(product) {
  const result = { ...product };
  if (language === "ru") {
    for (const key of ["name", "description", "label"]) {
      if (product[`${key}_ru`]) result[key] = product[`${key}_ru`];
    }
  }
  result.searchText = [product.name, product.description, product.label, product.name_ru, product.description_ru, product.label_ru]
    .filter(Boolean).join(" ");
  return result;
}

if (document.querySelector(".category-tab") || productGrid) setupCatalogControls();

if (productGrid || productDetail || document.querySelector("[data-count]")) {
  fetch("/api/products")
    .then((response) => {
      if (!response.ok) throw new Error("catalog");
      return response.json();
    })
    .then((catalog) => {
      products = Array.isArray(catalog) ? catalog.map(localizeProduct) : [];
      updateCounts();
      renderProducts();
      renderProductDetail();
    })
    .catch(() => {
      const target = productGrid || productDetail;
      if (target) target.replaceChildren(el("p", "empty-state", t("catalog_unavailable")));
    });
}
