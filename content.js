/* Treści redakcyjne Bez Maski. Tu dodaje się teczki, wydania Radaru i aktualizacje.
   Zasada: fakty i źródła, bez emocjonalnych ocen. Komentarz zawsze oznaczony jako komentarz. */
window.CONTENT = {
  slogan: 'Bez clickbaitów i medialnej papki. Rzeczywiste newsy i clou tematu.',
  contactEmail: 'bezmaski_yt@proton.me',

  // Radar: trzy wydania czytane przez autora. Wydanie poranne (7:00) przygotowywane jest wieczorem lub w nocy.
  // Przykład wpisu: { slot: '7:00', date: '2026-12-06', audio: 'https://...', items: [{ title, text, change, source, sourceUrl }] }
  radar: [],

  // Teczki spraw są w pliku data/teczki.json i edytuje się je w panelu: bezmaski.me/panel/

  // POZNAJ MNIE — do akceptacji autora.
  bio: [
    'Jestem dziennikarzem śledczym i pisarzem. Pierwszą pracę w dziennikarstwie zacząłem w 1998 roku. Pracowałem m.in. w tygodniku „Wprost” i w TVP.',
    'Jestem autorem książki „Dziewczyny z Dubaju” (2018), na podstawie której powstał film, oraz kolejnych reportaży: „Chłopaki z Dubaju”, „Dziewczyny z Dubaju 2”, „Diler gwiazd”, „Wyspa Ślepców” i „Agent Tomek. Spowiedź”.',
    'Bez Maski to mój autorski program i serwis: teczki spraw, które trwają dłużej niż jeden odcinek, Radar z najważniejszymi informacjami dnia i bezpośredni kontakt dla osób, które mają wiedzę o sprawach ważnych publicznie.'
  ],
  media: [
    { title: 'Zasłynął „Dziewczynami z Dubaju”, miał policyjną ochronę, spędził noc na dołku. Kim jest Piotr Krysiak?', outlet: 'Wirtualnemedia.pl, Beata Czuma', date: '17.07.2023', url: 'https://www.wirtualnemedia.pl/piotr-krysiak-dziewczyny-z-dubaju-mial-policyjna-ochrone-spedzil-kiedys-noc-na-dolku-edyta-gorniak-omenaa-mensah-senator-pozew,7169503207396993a' },
    { title: 'Piotr Krysiak sprzedał ponad 430 tys. egzemplarzy „Dziewczyn z Dubaju”. Teraz walczy w sądzie', outlet: 'Wirtualnemedia.pl, Beata Czuma', date: '04.07.2023', url: 'https://www.wirtualnemedia.pl/piotr-krysiak-dziewczyny-z-dubaju-ksiazka-o-kim-jest-pozwy,7169507356211329a' },
    { title: 'Znany dziennikarz śledczy dołączył do „Newsweeka”', outlet: 'Wirtualnemedia.pl, Beata Czuma', date: '04.03.2024', url: 'https://www.wirtualnemedia.pl/piotr-krysiak-newsweek-dziewczyny-z-dubaju,7169429243287169a' },
    { title: 'Audioteka wycofała ze sprzedaży obie części „Dziewczyn z Dubaju”', outlet: 'Wirtualnemedia.pl, Beata Czuma', date: '03.08.2023', url: 'https://www.wirtualnemedia.pl/audioteka-wycofala-ksiazka-dziewczyny-z-dubaju-dziewczyny-z-dubaju-2-gdzie-kupic,7169497800267393a' }
  ],

  // KLUBOWICZE: imiona lub nicki wspierających, wyłącznie za ich zgodą. { name: 'Anna K.', tier: 'AKTA KRYSIAKA', since: '2026-12' }
  klubowicze: [],

  // STREFA VIP — opisy tego, co dostają wspierający (bez treści, które jeszcze nie powstały).
  vip: [
    { kind: 'KOMENTARZ', tier: 'PO DRUGIEJ STRONIE MASKI', title: 'Komentarz autorski po odcinku', text: '3–5 minut po każdym odcinku: co zostało poza kadrem. Opinia autora, oddzielona od ustaleń.' },
    { kind: 'ODCINEK PLUS', tier: 'AKTA KRYSIAKA', title: 'ODCINEK PLUS do każdego serialu', text: 'Kulisy, niewykorzystane fragmenty i dodatkowe tropy.' },
    { kind: 'PREMIERA', tier: 'AKTA KRYSIAKA', title: 'Cały serial w dniu premiery', text: 'Wszystkie odcinki nowego serialu od dnia premiery pierwszego.' },
    { kind: 'NA ŻYWO', tier: 'AKTA KRYSIAKA', title: 'Spotkanie na żywo raz w miesiącu', text: 'Rozmowa z autorem i pytania od wspierających.' },
    { kind: 'NIEDZIELA 19:00', tier: 'PO DRUGIEJ STRONIE MASKI', title: 'Przewodnik po tygodniu', text: 'Co nas czeka w nadchodzącym tygodniu i plan nowych materiałów.' },
    { kind: 'TWOJE ŚLEDZTWO', tier: 'AKTA KRYSIAKA', title: 'Śledztwo ze wspierającymi', text: 'Wspólna praca nad tematem zgłoszonym przez wspierających. Start wkrótce.' }
  ]
};
