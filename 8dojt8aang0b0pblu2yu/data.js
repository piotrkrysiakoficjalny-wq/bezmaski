// Potwierdzone adresy profili. Brakujące (X, Substack) pozostają nieaktywne do potwierdzenia.
// Profile autora. Puste url = ikona widoczna, ale nieaktywna do czasu podania adresu.
window.SOCIALS = [
  { id: 'facebook', name: 'Facebook', url: 'https://www.facebook.com/pkrysiak.96.f/' },
  { id: 'instagram', name: 'Instagram', url: 'https://www.instagram.com/piotr_krysiakk/' },
  { id: 'tiktok', name: 'TikTok', url: 'https://www.tiktok.com/@piotr_krysiak' },
  { id: 'x', name: 'X', url: null },
  { id: 'substack', name: 'Substack', url: null }
];
window.YOUTUBE = { name: 'YouTube', url: 'https://www.youtube.com/@Piotr_Krysiak', channelId: 'UCxvlqDrUSBomr0I5kHe20ug' };
// Oficjalne znaki marek (Simple Icons, CC0).
window.ICON_PATHS = {
 "facebook": "M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z",
 "instagram": "M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077",
 "tiktok": "M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z",
 "x": "M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z",
 "substack": "M22.539 8.242H1.46V5.406h21.08v2.836zM1.46 10.812V24L12 18.11 22.54 24V10.812H1.46zM22.54 0H1.46v2.836h21.08V0z",
 "youtube": "M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"
};

// Trzy progi wsparcia (WESPRZYJ). Nazwy i kwoty zatwierdzone. Dodatkowe korzyści: w przygotowaniu, nie publikować przed zatwierdzeniem.
window.TIERS = [
  { id: 'p1', name: 'INFORMATOR', price: '9,99 zł', perks: ['Dostęp do Strefy VIP na stronie i w aplikacji', 'Newsletter'] },
  { id: 'p2', name: 'ŚLEDCZY', price: '39,99 zł', top: true, perks: ['Dostęp do Strefy VIP na stronie i w aplikacji', 'Newsletter'], note: 'Dodatkowe korzyści w przygotowaniu.' },
  { id: 'p3', name: 'MECENAS', price: '99,99 zł', perks: ['Dostęp do Strefy VIP na stronie i w aplikacji', 'Newsletter'], note: 'Dodatkowe korzyści w przygotowaniu.' }
];
// Archiwum RTG LIVE: tylko nagrania sprawdzone 6.12.2026 (osadzenie działa). ok: false = YouTube podaje „wydarzenie nie jest już dostępne”.
window.RTG_ARCHIWUM = [
  { id: '25gmO28HaF0', title: 'ZAMACH W KRAKOWIE', czas: '1:47:46', rtg: true, ok: true },
  { id: 'e3nxNqPuwHg', title: 'REKRUTER EPSTEINA', czas: '1:34:40', rtg: true, ok: true },
  { id: 'mDwohI06jTc', title: 'Nowy stream', czas: '1:09:00', rtg: true, ok: true },
  { id: 'omGwyZg3Tp0', title: 'LEGENDA WIĘKSZA NIŻ FAKTY? RUTKOWSKI POD RENTGENEM', czas: '2:04:18', rtg: true, ok: false },
  { id: '8y7I2xhyWdc', title: 'CO WIEDZIAŁA DODA? |DAWID TOKARZ -PULS BIZNESU | LIVE', czas: '1:02:31', rtg: true, ok: false }
];
window.YT_JOIN = 'https://www.youtube.com/@Piotr_Krysiak/join';
window.PATRONITE = 'https://patronite.pl/krysiak';
// Wejście do Strefy VIP dla obecnych wspierających (od 7.12.2026).
// YouTube: członkowie kanału wchodzą od razu przez zakładkę Członkostwo (YouTube sam sprawdza członkostwo).
// Kod dostępu: przekazywany w poście tylko dla członków i na Patronite. Tu jest wyłącznie skrót SHA-256 kodu, nie sam kod.
// Zmiana kodu: dopisz nowy skrót do listy (stary usuń, gdy chcesz go unieważnić).
window.VIP_ACCESS = {
  ytMembers: 'https://www.youtube.com/@Piotr_Krysiak/membership',
  hashes: ['00c5bc97318ee37002bde4f4c6f951c69c88d4498977ac9c17fa7a1d1a2af7fb']
};
// Linki płatności Stripe (Payment Links) dla progów: wkleja właściciel z panelu Stripe. Puste = przycisk nieaktywny.

// Książki autora: lista na podstawie katalogu lubimyczytac.pl i wydawnictwa (stan 1.12.2026), do potwierdzenia przez autora.
// price: cena brutto w zł (liczba). null = książka widoczna, zamówienie nieaktywne do podania ceny.
window.BOOKS = [
  { id: 'dzd2', img: '/okladki/ksiazki/dzd2.jpg?v=46', desc: 'Kontynuacja pierwszej części. Piszę w niej także o wątkach, których prokuratura nie podjęła.', price: null, title: 'Dziewczyny z Dubaju 2', year: 2023, pub: 'Deadline', shop: null, unavailable: 'Książka jest obecnie niedostępna z powodu toczącego się postępowania sądowego.' },
  { id: 'chzd', img: '/okladki/ksiazki/chzd.jpg', desc: 'Reportaż o mężczyznach, którzy sprzedają seks. Ich kalendarze wyglądają jak perfekcyjnie zaplanowane trasy gwiazd rocka. Tydzień w Berlinie, tydzień na Ibizie, potem Hiszpania, Wielka Brytania, Katar, Dubaj, Austria, Szwajcaria. Wśród ich klientów są politycy, dziennikarze, pisarze, celebryci, księża, biznesmeni, aferzyści. Przez weekend zarabiają blisko 4 tysiące euro. Podczas trzyletniej infiltracji tego środowiska poznałem wielu z nich. Przyglądałem się, jak wykańczają ich narkotyki. Jak się staczają. Tylko niewielu potrafi odbić się od dna.', price: 30, title: 'Chłopaki z Dubaju', year: 2021, pub: 'Deadline', shop: null },
  { id: 'dzd', img: '/okladki/ksiazki/dzd.jpg', desc: 'Cały świat należał do nich. Luksusowe jachty, najdroższe hotele, popularne plaże w Dubaju, Cannes czy Saint-Tropez. Kolorowe drinki, narkotyki i seks. Tak wyglądało życie ekskluzywnych prostytutek z Polski. Były wśród nich modelki, celebrytki, finalistki konkursów piękności, artystki. Ich klientami byli nie tylko biznesmeni czy arabscy książęta, ale także polscy artyści i sportowcy. Książka była nominowana do Bestsellerów Empiku 2018 w kategorii literatura faktu.', price: 30, title: 'Dziewczyny z Dubaju', year: 2018, pub: 'Deadline', shop: null },
  { id: 'diler', img: '/okladki/ksiazki/diler.jpg', desc: 'Sprawa dilera gwiazd rozpala wyobraźnię. Kto jest na jego liście? Politycy. Dziennikarze. Artyści. Prawnicy. I ich dzieci. O Cezarym P., dawnym pracowniku Miejskiego Przedsiębiorstwa Oczyszczania w Warszawie, krążą legendy. Głównie o jego zaszyfrowanym notesie i o tym, kto go wsypał. W 2022 roku sąd prawomocnie skazał go na sześć lat więzienia.', price: 30, title: 'Diler gwiazd', year: 2018, pub: 'Deadline', shop: null },
  { id: 'wyspa', img: '/okladki/ksiazki/wyspa.jpg', desc: 'Ta afera pedofilska wstrząsnęła nie tylko polskim Kościołem, ale też Watykanem i całym katolickim światem. W połowie 2013 roku dwóch polskich księży pracujących na Dominikanie – misjonarza Wojciecha G. oraz nuncjusza apostolskiego arcybiskupa Józefa Wesołowskiego – publicznie oskarżono o seksualne wykorzystywanie nieletnich. Wojciecha G. sąd w Polsce skazał w 2015 roku na siedem lat więzienia. Józef Wesołowski zmarł, zanim zapadł wyrok. Piotr Krysiak odsłania wiele szczegółów tej historii – jej dominikańskie i polskie wątki. I cały czas szuka odpowiedzi na pytanie, dlaczego nikt nie słuchał i nie ochronił dzieci, choć pomoc ofiarom wymagała jedynie dobrej woli.', price: 30, title: 'Wyspa Ślepców', year: 2017, pub: 'Deadline', shop: null },
  { id: 'tomek', img: '/okladki/ksiazki/tomek.jpg', desc: 'Aby dowiedzieć się, jak naprawdę wyglądała kariera agenta Tomka, odbyłem z nim wiele spotkań. Aby odtworzyć szczegóły jego głośnych akcji w CBA, przeprowadziłem dziesiątki rozmów z jego znajomymi, kolegami z pracy, śledczymi. Ponieważ obowiązuje go tajemnica służbowa, nie mógł mi niczego potwierdzić. Ale niczemu też nie zaprzeczał.', price: 30, title: 'Agent Tomek. Spowiedź', year: 2010, pub: 'Akapit Press', shop: null },
  { id: 'gorniak', img: '/okladki/ksiazki/gorniak.jpg', desc: 'Edyta Górniak to postać, wobec której nikt nie jest obojętny. Ta piękna kobieta obdarzona wyjątkowym talentem dzieli Polskę na pół. Na tych, którzy ją kochali, i tych, którzy jej nie cierpią. Mnie zafascynowała, od kiedy ją poznałem w 1994 roku.', price: null, title: 'Edyta Górniak. Bez cenzury', year: 2005, pub: 'Akapit Press', shop: null, unavailable: 'Niedostępna. W 2009 roku sąd prawomocnie zakazał rozpowszechniania książki w części dotyczącej życia prywatnego artystki oraz części zdjęć.' }
];
// E-booki i audiobooki. price: null = „Cena wkrótce” i bezpłatna rezerwacja.
// Przed wpisaniem ceny uzupełnić regulamin sklepu (dziś obejmuje tylko książki papierowe).
window.BOOK_DIGITAL = [
  { id: 'dzd-ebook', book: 'dzd', kind: 'E-book', format: 'EPUB, MOBI, PDF', price: null },
  { id: 'dzd-audio', book: 'dzd', kind: 'Audiobook', format: 'MP3', price: null },
  { id: 'chzd-ebook', book: 'chzd', kind: 'E-book', format: 'EPUB, MOBI, PDF', price: null },
  { id: 'chzd-audio', book: 'chzd', kind: 'Audiobook', format: 'MP3', price: null }
];
// Pakiety: dowolne tytuły, liczy się łączna liczba egzemplarzy.
window.BOOK_PACKS = { 1: 30, 2: 50, 3: 75, 4: 100 };
// Promocja robocza: tier, który dostaje kupujący książkę na 30 dni.
window.BOOK_GIFT = { tier: 'p2', days: 30 };

// Formularze (newsletter, zamówienia książek) trafiają na skrzynkę autora przez FormSubmit.
// Pierwsze zgłoszenie wymaga jednorazowego potwierdzenia linkiem z e-maila od FormSubmit.
window.FORM_ENDPOINT = 'https://formsubmit.co/ajax/bezmaski_yt@proton.me';
// Operator płatności (Tpay lub HotPay): uzupełnić po założeniu konta. null = płatność linkiem wysłanym e-mailem.
// Płatności w Klubie: enabled=false ukrywa przyciski do czasu wyboru operatora (HotPay / Autopay).
window.PAYMENT = { operator: null, enabled: false };

// Powiadomienia push (OneSignal, plan bezpłatny). appId wpisuje się po założeniu aplikacji w OneSignal.
// Kategorie powiadomień; użytkownik wybiera je w aplikacji.
window.PUSH = { provider: 'OneSignal', appId: null };
window.PUSH_TAGS = [['breaking', 'BREAKING NEWS'], ['tylko', 'TYLKO U NAS'], ['live', 'NA ŻYWO'], ['serwis', 'Radar i Temat dnia'], ['wideo', 'Nowe filmy']];

/* 5 najczęściej oglądanych podcastów (strona główna). Liczby: YouTube, w tysiącach, stan z pola TOP5_STAN. */
window.TOP5_STAN = '2026-12-24';
// Anonimowa sonda dla widzów. on:false = formularz nie wysyła głosów.
window.SONDA = {
  on: true,
  endpoint: 'https://docs.google.com/forms/d/e/1FAIpQLSfbUMMSZDHa0fyGMkoCTwmwgqWls3SA0nWp3PQVsUqNLDVKiA/formResponse',
  fields: { q1: 'entry.1471511227', other: 'entry.1753958222', q2: 'entry.1934202786', q3: 'entry.1049071661' }
};
// List w kopercie /2027/. Każdy akapit jest osobną pozycją.
window.KOPERTA_2027 = {
  akapity: [
    'Otrzymaliście wcześniejszy dostęp do akt styczniowego śledztwa. Na razie nie mogę jeszcze za dużo powiedzieć, ale mam wrażenie, że tym tematem interesuje się ponad pół Polski.',
    'To nie będzie jeden odcinek podcastu. Nie zmieściliby się w nim wszyscy bohaterowie. Pokażę Wam, kto był na rynku, zanim powstało Collegium Humanum.',
    'Opowiem Wam przedziwną historię o tym, jak do jednej z uczelni trafił Jeffrey Epstein i po co szukał miejsca na kierunku związanym z medycyną.',
    'Zdradzę Wam, kto według prokuratury miał za pieniądze wystawiać zaświadczenia o studiach dla prawie 1100 Ukraińców.',
    'Sprawdzę też, czy wykładowcy z zarzutami dostali zakaz wykonywania zawodu, czy może wciąż uczą studentów. I czy ktokolwiek skontrolował uczelnie, na których pracowali lub pracują, i ustalił, komu wydano tam dyplomy.'
  ],
  podpis: 'Piotr Krysiak'
};

window.TOP5 = [
  { id: 'dc08qhciwjI', title: 'UKRYTY MAJĄTEK DODY: UJAWNIAMY KULISY', tys: 390 },
  { id: 'Z8bvPC6QXLE', title: 'DODA&EMIL: NAGRALI JAK UKRYWALI SWÓJ MAJĄTEK. TAŚMA W PROKURATURZE', tys: 315 },
  { id: '1FdIFzgJI1Q', title: 'Nieprzydatny, chaotyczny, bez efektów operacyjnych. Tajna teczka Rutkowskiego z ZOMO', tys: 247 },
  { id: 'zPXx1clRGug', title: 'WYCHOWYWAŁEM DZIECKO "DZIEWCZYNY Z DUBAJU". HISTORIA PRAWDZIWA', tys: 245 },
  { id: 'ws6ZsX6ml8o', title: 'TAJEMNICE ANTONIEGO I "ZBYNIA"', tys: 226 }
];
