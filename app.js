/* ==========================================================================
   Православни црквени календар 2027 — Interactive Web App
   ========================================================================== */

(function () {
    'use strict';

    const DATA = window.CALENDAR_2027;
    if (!DATA || !Array.isArray(DATA.months)) return;

    const YEAR = DATA.year || 2027;
    const months = DATA.months;

    // ===== STATE =====
    let currentScript = localStorage.getItem('cal2027_script') === 'lat' ? 'lat' : 'cyr';
    let showEnglish = localStorage.getItem('cal2027_en') !== 'false';
    let showFrescoes = localStorage.getItem('cal2027_frescoes') !== 'false';
    let currentView = localStorage.getItem('cal2027_view') === 'year' ? 'year' : 'monthly';
    let currentMonthIndex = 0;
    let isProgrammaticScroll = false;
    let scrollSpyFrame = null;
    let lastFocusedElement = null;
    let personalSlavas = loadPersonalSlavas();

    const weekDaysCyr = ['Пон', 'Уто', 'Сре', 'Чет', 'Пет', 'Суб', 'Нед'];
    const weekDaysEn = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const weekDaysShortCyr = ['П', 'У', 'С', 'Ч', 'П', 'С', 'Н'];
    const weekDaysShortLat = ['P', 'U', 'S', 'Č', 'P', 'S', 'N'];

    const monthShortCyr = ['Јан', 'Феб', 'Мар', 'Апр', 'Мај', 'Јун', 'Јул', 'Авг', 'Сеп', 'Окт', 'Нов', 'Дец'];

    // ===== CYRILLIC TO LATIN =====
    const cyrToLatMap = {
        'а': 'a', 'б': 'b', 'в': 'v', 'г': 'g', 'д': 'd', 'ђ': 'đ', 'е': 'e', 'ж': 'ž', 'з': 'z',
        'и': 'i', 'ј': 'j', 'к': 'k', 'л': 'l', 'љ': 'lj', 'м': 'm', 'н': 'n', 'њ': 'nj', 'о': 'o',
        'п': 'p', 'р': 'r', 'с': 's', 'т': 't', 'ћ': 'ć', 'у': 'u', 'ф': 'f', 'х': 'h', 'ц': 'c',
        'ч': 'č', 'џ': 'dž', 'ш': 'š',
        'А': 'A', 'Б': 'B', 'В': 'V', 'Г': 'G', 'Д': 'D', 'Ђ': 'Đ', 'Е': 'E', 'Ж': 'Ž', 'З': 'Z',
        'И': 'I', 'Ј': 'J', 'К': 'K', 'Л': 'L', 'Љ': 'Lj', 'М': 'M', 'Н': 'N', 'Њ': 'Nj', 'О': 'O',
        'П': 'P', 'Р': 'R', 'С': 'S', 'Т': 'T', 'Ћ': 'Ć', 'У': 'U', 'Ф': 'F', 'Х': 'H', 'Ц': 'C',
        'Ч': 'Č', 'Џ': 'Dž', 'Ш': 'Š'
    };

    function toLatin(str) {
        if (!str) return '';
        let out = '';
        for (let i = 0; i < str.length; i++) {
            out += cyrToLatMap[str[i]] || str[i];
        }
        return out;
    }

    function t(cyr) {
        return currentScript === 'lat' ? toLatin(cyr) : cyr;
    }

    function normalizeSearch(str) {
        return toLatin(String(str || ''))
            .toLowerCase()
            .replace(/đ/g, 'dj')
            .replace(/[čć]/g, 'c')
            .replace(/š/g, 's')
            .replace(/ž/g, 'z');
    }

    function escapeHtml(str) {
        return String(str == null ? '' : str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    // ===== AUTHENTIC LITURGICAL SVG ICONS (from 2027 print edition) =====
    function rosetteSvg(size) {
        return `<svg viewBox="0 0 48 48" width="${size}" height="${size}" aria-hidden="true">
            <g transform="translate(24 24)" fill="none" stroke="currentColor" stroke-width="1.35">
                <circle r="21"/><circle r="4.5"/>
                <path d="M0,0 C11,-7 18.5,-4 17,0 C18.5,4 11,7 0,0 Z"/>
                <path d="M0,0 C11,-7 18.5,-4 17,0 C18.5,4 11,7 0,0 Z" transform="rotate(45)"/>
                <path d="M0,0 C11,-7 18.5,-4 17,0 C18.5,4 11,7 0,0 Z" transform="rotate(90)"/>
                <path d="M0,0 C11,-7 18.5,-4 17,0 C18.5,4 11,7 0,0 Z" transform="rotate(135)"/>
                <path d="M0,0 C11,-7 18.5,-4 17,0 C18.5,4 11,7 0,0 Z" transform="rotate(180)"/>
                <path d="M0,0 C11,-7 18.5,-4 17,0 C18.5,4 11,7 0,0 Z" transform="rotate(225)"/>
                <path d="M0,0 C11,-7 18.5,-4 17,0 C18.5,4 11,7 0,0 Z" transform="rotate(270)"/>
                <path d="M0,0 C11,-7 18.5,-4 17,0 C18.5,4 11,7 0,0 Z" transform="rotate(315)"/>
            </g>
        </svg>`;
    }

    function fastIconSvg(code, size) {
        const s = size || 15;
        let paths = '';
        if (code === 'water') {
            paths = '<path d="M12 3.5 C9.2 8.5 6.5 11.2 7 14.8 C7.6 19 16.4 19 17 14.8 C17.5 11.2 14.8 8.5 12 3.5 Z"/>';
        } else if (code === 'oil') {
            paths = '<path d="M5 18 C8.5 14.5 15.5 8.5 19 5.5"/>' +
                '<path d="M9 14 C6 13.5 7 9.5 10.5 12.5"/>' +
                '<path d="M12 11.5 C15 12 14 16 10.5 13"/>' +
                '<path d="M13 10.5 C10 10 11 6 14.5 9"/>' +
                '<path d="M15.5 8.5 C18.5 9 17.5 12.5 14.5 10"/>';
        } else if (code === 'fish') {
            paths = '<path d="M4 16 C9.5 8.5 14.5 7.5 20 12 C14.5 16.5 9.5 15.5 4 8"/>' +
                '<circle cx="15.8" cy="11.6" r="0.7" fill="currentColor"/>';
        } else if (code === 'dairy') {
            paths = '<path d="M4.5 17 V11.5 L14 6 L19.5 11.5 V17 Z"/><line x1="4.5" y1="11.5" x2="19.5" y2="11.5"/>';
        } else if (code === 'wine') {
            paths = '<path d="M6.5 4.5 H17.5 C16.5 10.5 15 12.5 12 12.5 C9 12.5 7.5 10.5 6.5 4.5 Z"/>' +
                '<line x1="12" y1="12.5" x2="12" y2="19.5"/><line x1="8" y1="19.5" x2="16" y2="19.5"/>';
        } else if (code === 'abstain') {
            paths = '<line x1="6.5" y1="6.5" x2="17.5" y2="17.5"/><line x1="17.5" y1="6.5" x2="6.5" y2="17.5"/>';
        } else {
            paths = '<circle cx="12" cy="12" r="5.5"/>';
        }
        return `<svg class="fast-svg" viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
    }

    // ===== FASTING METADATA =====
    const FAST_META = {
        water: {
            sr: 'На води',
            en: 'Water (no oil)',
            descSr: 'Пост на води: кувана храна без биљног уља и вина; воће, поврће, житарице и махунарке.',
            descEn: 'Cooked food without oil or wine; fruit, vegetables, grains, and legumes.'
        },
        oil: {
            sr: 'На уљу',
            en: 'Oil & wine',
            descSr: 'Дозвољени су биљно уље и вино; без меса, рибе, млека и јаја.',
            descEn: 'Vegetable oil and wine permitted; no meat, fish, dairy, or eggs.'
        },
        fish: {
            sr: 'Риба',
            en: 'Fish',
            descSr: 'Дозвољени су риба, биљно уље и вино; без меса, млека и јаја.',
            descEn: 'Fish, vegetable oil, and wine permitted; no meat, dairy, or eggs.'
        },
        dairy: {
            sr: 'Бели мрс',
            en: 'Dairy & eggs',
            descSr: 'Дозвољени су млеко, сир и јаја, али без меса и рибе (Сиропусна седмица).',
            descEn: 'Milk, cheese, and eggs permitted; no meat or fish (Cheesefare week).'
        },
        free: {
            sr: 'Разрешено (мрс)',
            en: 'Fast-free',
            descSr: 'Без поста; дозвољена је сва храна.',
            descEn: 'Fast-free day; all foods permitted.'
        },
        wine: {
            sr: 'На вину',
            en: 'Wine, no oil',
            descSr: 'Пост на води уз разрешење на вино, без биљног уља.',
            descEn: 'Strict fast with wine permitted, without oil.'
        },
        abstain: {
            sr: 'Уздржање',
            en: 'Strict abstinence',
            descSr: 'Најстрожи пост и уздржање од хране по снази и благослову духовника.',
            descEn: 'Strictest abstinence from food according to strength and spiritual guidance.'
        }
    };

    // ===== 2027 LITURGICAL DAY DETAILS =====
    const DAY_DETAILS = {
        '01-05': {
            desc: 'Туциндан. Припрема за Бадњи дан и Божић; пост на води.',
            folk: 'По традицији, на Туциндан се припрема божићна печеница и уређује дом за празник.'
        },
        '01-06': {
            desc: 'Бадњи дан, навечерје Рођења Господа Исуса Христа. Завршни дан Божићног поста.',
            folk: 'Сечење и уношење бадњака, посипање сламе и посна бадњачка вечера у кругу породице.'
        },
        '01-07': {
            desc: 'Рођење Господа Исуса Христа (Божић), један од најрадоснијих хришћанских празника. Празнује се три дана.',
            reading: 'Гал 4,4–7; Мт 2,1–12',
            folk: 'Ломљење чеснице, положајник и поздрав „Христос се роди!” · „Ваистину се роди!”.'
        },
        '01-14': {
            desc: 'Обрезање Господње и спомен Светог Василија Великог. Почетак Нове године по јулијанском календару.',
            reading: 'Кол 2,8–12; Лк 2,20–21, 40–52',
            folk: 'Василица, празнично сабрање и честитање Православне Нове године.'
        },
        '01-18': {
            desc: 'Крстовдан уочи Богојављења. Дан поста и припреме за празник Крштења Господњег.',
            folk: 'У храмовима се врши велико освећење воде.'
        },
        '01-19': {
            desc: 'Богојављење, Крштење Господа Исуса Христа на реци Јордану. Један од дванаест великих празника.',
            reading: 'Тит 2,11–14; 3,4–7; Мт 3,13–17',
            folk: 'Освећење богојављенске водице, литије, пливање за Часни крст и поздрав „Бог се јави!” · „Ваистину се јави!”.'
        },
        '01-20': {
            desc: 'Сабор Светог Јована Крститеља (Јовањдан). Једна од најчешћих крсних слава у српском народу.',
            reading: 'Дела 19,1–8; Јн 1,29–34',
            folk: 'Празник кумства, побратимства и бројних породичних слава.'
        },
        '01-27': {
            desc: 'Свети Сава, први архиепископ српски (Савиндан). Просветитељ, законодавац и заштитник српског народа.',
            reading: 'Јевр 7,26–8,2; Јн 10,9–16',
            folk: 'Школска слава и крсна слава многих породица.'
        },
        '02-15': {
            desc: 'Сретење Господње. Сусрет Богомладенца Христа са праведним Симеоном Богопримцем у јерусалимском храму.',
            reading: 'Јевр 7,7–17; Лк 2,22–40',
            folk: 'У народном предању дан сусрета зиме и пролећа; Дан државности Србије.'
        },
        '03-15': {
            desc: 'Чисти понедељак, почетак Великог (Васкршњег) поста 2027. године.',
            reading: 'Покајни псалми, Велики канон Светог Андреја Критског и молитва Светог Јефрема Сирина.'
        },
        '04-07': {
            desc: 'Благовести Пресвете Богородице. Архангел Гаврило благовести Марији да ће родити Спаситеља света.',
            reading: 'Јевр 2,11–18; Лк 1,24–38',
            folk: 'Један од дванаест великих празника; у 2027. години пада у среду четврте седмице Великог поста.'
        },
        '04-24': {
            desc: 'Лазарева субота (Врбица). Спомен васкрсења четвородневног Лазара из Витаније.',
            reading: 'Јевр 12,28–13,8; Јн 11,1–45',
            folk: 'Дечји празник са освећеним врбовим гранчицама и звончићима.'
        },
        '04-25': {
            desc: 'Улазак Господа Исуса Христа у Јерусалим (Цвети). Почетак Страсне седмице.',
            reading: 'Фил 4,4–9; Јн 12,1–18',
            folk: 'Разрешење на рибу у току Великог поста.'
        },
        '04-30': {
            desc: 'Велики петак. Дан страдања и распећа Господа Исуса Христа на Голготи.',
            reading: '1. Кор 1,18–2,2; Мт 27,1–38; Лк 23,39–43; Јн 19,31–37; Мт 27,62–66',
            folk: 'Дан тишине, изношења плаштанице, фарбања васкршњих јаја и строгог уздржања.'
        },
        '05-01': {
            desc: 'Велика субота. Дан Христовог починка у гробу и силаска у ад.',
            reading: 'Рим 6,3–11; Мт 28,1–20',
            folk: 'Припрема празничне трпезе и ишчекивање Васкршњег јутрења.'
        },
        '05-02': {
            desc: 'Васкрсење Господа Исуса Христа (Васкрс 2027), празник над празницима.',
            reading: 'Дела 1,1–8; Јн 1,1–17',
            folk: 'Куцање васкршњим јајима и поздрав „Христос васкрсе!” · „Ваистину васкрсе!”.'
        },
        '05-06': {
            desc: 'Свети великомученик Георгије (Ђурђевдан). Једна од највећих српских крсних слава.',
            reading: 'Дела 12,1–11; Јн 15,17–16,2',
            folk: 'Ђурђевдански уранак, плетење венаца од биља и славско сабрање.'
        },
        '05-12': {
            desc: 'Свети Василије Острошки Чудотворац, велики светитељ и молитвеник.',
            folk: 'Ходочашће у манастир Острог и крсна слава многих породица.'
        },
        '06-10': {
            desc: 'Вазнесење Господње (Спасовдан), четрдесети дан после Васкрса.',
            reading: 'Дела 1,1–12; Лк 24,36–53',
            folk: 'Спасовданске литије и слава града Београда.'
        },
        '06-20': {
            desc: 'Силазак Светог Духа на апостоле (Духови, Педесетница, Тројице). Рођендан Цркве.',
            reading: 'Дела 2,1–11; Јн 7,37–52; 8,12',
            folk: 'Уношење свеже траве и плетење венаца у храмовима.'
        },
        '06-28': {
            desc: 'Свети кнез Лазар и свети српски мученици (Видовдан). Почетак Петровског поста 2027. године.',
            reading: 'Јевр 11,33–12,2; Мт 10,32–33; 11,27–30',
            folk: 'Спомен Косовске битке 1389. године и крсна слава.'
        },
        '07-07': {
            desc: 'Рођење Светог Јована Претече (Ивањдан).',
            reading: 'Рим 13,11–14,4; Лк 1,1–25, 57–68, 76, 80',
            folk: 'Плетење ивањданских венаца од пољског цвећа.'
        },
        '07-12': {
            desc: 'Свети апостоли Петар и Павле (Петровдан). Завршетак Петровског поста.',
            reading: '2. Кор 11,21–12,9; Мт 16,13–19',
            folk: 'Петровданске лиле и народни сабори.'
        },
        '08-02': {
            desc: 'Свети пророк Илија (Илиндан). Један од најпоштованијих светитеља у српском народу.',
            reading: 'Јак 5,10–20; Лк 4,22–30',
            folk: 'Илиндански сабори и крсна слава.'
        },
        '08-19': {
            desc: 'Преображење Господње на гори Тавор. Један од дванаест великих празника.',
            reading: '2. Петр 1,10–19; Мт 17,1–9',
            folk: 'Освећење и дељење првог грожђа у храмовима.'
        },
        '08-28': {
            desc: 'Успење Пресвете Богородице (Велика Госпојина). Завршетак Госпојинског поста.',
            reading: 'Фил 2,5–11; Лк 10,38–42; 11,27–28',
            folk: 'Великогоспојински сабори и храмовне славе.'
        },
        '09-11': {
            desc: 'Усековање главе Светог Јована Крститеља. Дан строгог поста.',
            reading: 'Дела 13,25–33; Мк 6,14–30',
            folk: 'Пост и молитвено сећање на страдање Претече.'
        },
        '09-21': {
            desc: 'Рођење Пресвете Богородице (Мала Госпојина).',
            reading: 'Фил 2,5–11; Лк 10,38–42; 11,27–28',
            folk: 'Јесењи сабори и породичне славе.'
        },
        '09-27': {
            desc: 'Воздвижење Часног Крста (Крстовдан). Дан строгог поста.',
            reading: '1. Кор 1,18–24; Јн 19,6–11, 13–20, 25–28, 30–35',
            folk: 'Освећење босиљка и поклоњење Часном крсту.'
        },
        '10-27': {
            desc: 'Преподобна мати Параскева (Света Петка). Велика светитељка и молитвеница.',
            folk: 'Једна од најчешћих крсних слава у српском народу.'
        },
        '11-08': {
            desc: 'Свети великомученик Димитрије Солунски (Митровдан).',
            reading: '2. Тим 2,1–10; Јн 15,17–16,2',
            folk: 'Велика крсна слава; у народној традицији почетак зимског доба.'
        },
        '11-21': {
            desc: 'Сабор Светог Архангела Михаила и осталих бестелесних сила (Аранђеловдан).',
            reading: 'Јевр 2,2–10; Лк 10,16–21',
            folk: 'Једна од најраспрострањенијих крсних слава.'
        },
        '11-28': {
            desc: 'Почетак Божићног (Филиповог) поста 2027. године, који траје 40 дана до Бадњег дана.',
            folk: 'Духовна и телесна припрема за празник Рођења Христовог.'
        },
        '12-04': {
            desc: 'Ваведење Пресвете Богородице у јерусалимски храм.',
            reading: 'Јевр 9,1–7; Лк 10,38–42; 11,27–28',
            folk: 'Слава манастира Хиландара и бројних породица.'
        },
        '12-19': {
            desc: 'Свети Николај, архиепископ Мирликијски (Никољдан). У 2027. години пада у недељу на Детињце.',
            reading: 'Јевр 13,17–21; Лк 6,17–23',
            folk: 'Најчешћа крсна слава у српском народу; посна славска трпеза са рибом.'
        }
    };

    // ===== 2027 MAJOR FASTS & FAST-FREE WEEKS =====
    const FAST_PERIODS = [
        {
            id: 'great',
            sr: 'Велики (Васкршњи) пост',
            en: 'Great Lent',
            start: new Date(2027, 2, 15),
            end: new Date(2027, 4, 1),
            monthIndex: 2
        },
        {
            id: 'apostles',
            sr: 'Петровски (Апостолски) пост',
            en: 'Apostles’ Fast',
            start: new Date(2027, 5, 28),
            end: new Date(2027, 6, 11),
            monthIndex: 5
        },
        {
            id: 'dormition',
            sr: 'Госпојински пост',
            en: 'Dormition Fast',
            start: new Date(2027, 7, 14),
            end: new Date(2027, 7, 27),
            monthIndex: 7
        },
        {
            id: 'nativity',
            sr: 'Божићни пост',
            en: 'Nativity Fast',
            start: new Date(2027, 10, 28),
            end: new Date(2028, 0, 6),
            monthIndex: 10
        }
    ];

    const TRAPAVE_WEEKS = [
        { sr: 'Божићни дани', en: 'Nativity season', rangeSr: '7–17. јан', rangeEn: '7–17 Jan' },
        { sr: 'Трапава седмица', en: 'Publican & Pharisee', rangeSr: '22–28. феб', rangeEn: '22–28 Feb' },
        { sr: 'Светла седмица', en: 'Bright Week', rangeSr: '3–8. мај', rangeEn: '3–8 May' },
        { sr: 'Духовска седмица', en: 'Pentecost Week', rangeSr: '21–27. јун', rangeEn: '21–27 Jun' }
    ];

    // Quick-jump slava options
    const QUICK_SLAVAS = [
        { sr: 'Стевањдан', mi: 0, dn: 9 },
        { sr: 'Јовањдан', mi: 0, dn: 20 },
        { sr: 'Савиндан', mi: 0, dn: 27 },
        { sr: 'Ђурђевдан', mi: 4, dn: 6 },
        { sr: 'Св. Василије Острошки', mi: 4, dn: 12 },
        { sr: 'Спасовдан', mi: 5, dn: 10 },
        { sr: 'Видовдан', mi: 5, dn: 28 },
        { sr: 'Петровдан', mi: 6, dn: 12 },
        { sr: 'Илиндан', mi: 7, dn: 2 },
        { sr: 'Мала Госпојина', mi: 8, dn: 21 },
        { sr: 'Михољдан', mi: 9, dn: 12 },
        { sr: 'Света Петка', mi: 9, dn: 27 },
        { sr: 'Лучиндан', mi: 9, dn: 31 },
        { sr: 'Митровдан', mi: 10, dn: 8 },
        { sr: 'Ђурђиц', mi: 10, dn: 16 },
        { sr: 'Аранђеловдан', mi: 10, dn: 21 },
        { sr: 'Мратиндан', mi: 10, dn: 24 },
        { sr: 'Никољдан', mi: 11, dn: 19 }
    ];

    function dateKey(mi, dn) {
        return `${String(mi + 1).padStart(2, '0')}-${String(dn).padStart(2, '0')}`;
    }

    function dayWord(n) {
        const abs = Math.abs(n);
        const singular = abs % 10 === 1 && abs % 100 !== 11;
        return t(singular ? 'дан' : 'дана');
    }

    function formatShortDate(d, includeYear) {
        const mName = monthShortCyr[d.getMonth()].toLowerCase();
        const base = `${d.getDate()}. ${t(mName)}`;
        return includeYear ? `${base} ${d.getFullYear()}.` : base;
    }

    // ===== RENDER: SAINT OF THE DAY STRIP =====
    function renderSaintOfDay() {
        const el = document.getElementById('saintOfDay');
        if (!el) return;

        const now = new Date();
        let mi = 0;
        let dn = 7;
        let isActualToday = false;

        if (now.getFullYear() === YEAR) {
            mi = now.getMonth();
            dn = now.getDate();
            isActualToday = true;
        } else if (now.getFullYear() < YEAR) {
            // Before 2027: highlight Christmas 2027 (7 Jan) as upcoming focal feast
            mi = 0;
            dn = 7;
        } else {
            mi = 4;
            dn = 2; // Pascha 2027
        }

        const month = months[mi];
        const day = month.days.find(d => d.n === dn) || month.days[0];
        const fm = FAST_META[day.f] || FAST_META.free;
        const kicker = isActualToday
            ? t('Данас у црквеном календару')
            : t('Издвојени празник 2027.');
        const detailsLabel = t('Детаљи дана');
        const jumpLabel = t('Прикажи у календару');

        el.innerHTML = `
            <div class="day-strip-main">
                <span class="day-strip-kicker">${kicker}</span>
                <span class="day-strip-saint">${escapeHtml(t(day.sr))}</span>
                <span class="day-strip-date">${day.n}. ${escapeHtml(t(month.name.toLowerCase()))} ${YEAR}. (${escapeHtml(t(day.o))})</span>
                <span class="day-strip-fast">${fastIconSvg(day.f, 15)}<span>${escapeHtml(t(fm.sr))}</span></span>
            </div>
            <div class="day-strip-actions">
                <button type="button" class="icon-btn" onclick="jumpToDay(${mi}, ${day.n})">${jumpLabel}</button>
                <button type="button" class="primary-btn" onclick="openDayModal(${mi}, ${day.n})">${detailsLabel}</button>
            </div>
        `;
    }

    // ===== RENDER: MONTH NAV =====
    function renderMonthNav() {
        const list = document.getElementById('monthNames');
        if (!list) return;
        list.innerHTML = months.map((m, idx) => `
            <button type="button"
                    class="month-tab${idx === currentMonthIndex ? ' active' : ''}"
                    data-month="${idx}"
                    aria-current="${idx === currentMonthIndex ? 'true' : 'false'}"
                    onclick="scrollToMonth(${idx})">${escapeHtml(t(monthShortCyr[idx]))}</button>
        `).join('');
    }

    function setActiveMonthTab(idx) {
        currentMonthIndex = idx;
        document.querySelectorAll('.month-tab').forEach((btn, i) => {
            const active = i === idx;
            btn.classList.toggle('active', active);
            btn.setAttribute('aria-current', active ? 'true' : 'false');
            if (active && window.innerWidth <= 820) {
                btn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
            }
        });
    }

    // ===== RENDER: SLAVA SELECT =====
    function renderSlavaSelect() {
        const sel = document.getElementById('slavaSelect');
        if (!sel) return;
        const placeholder = t('Крсне славе · избор');
        sel.innerHTML = `<option value="">${placeholder}</option>` + QUICK_SLAVAS.map((sl, i) => {
            const mShort = t(monthShortCyr[sl.mi].toLowerCase());
            return `<option value="${i}">${escapeHtml(t(sl.sr))} (${sl.dn}. ${mShort})</option>`;
        }).join('');
    }

    // ===== RENDER: FAST TRACKER =====
    function renderFastTracker() {
        const grid = document.getElementById('fastTrackerGrid');
        const trapave = document.getElementById('trapaveRow');
        if (!grid) return;

        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const dayMs = 86400000;

        grid.innerHTML = FAST_PERIODS.map(p => {
            const total = Math.round((p.end - p.start) / dayMs) + 1;
            let status = '';
            let progress = 0;

            if (today > p.end) {
                status = t('Завршен');
                progress = 100;
            } else if (today < p.start) {
                const diff = Math.ceil((p.start - today) / dayMs);
                status = `${t('Почиње за')} ${diff} ${dayWord(diff)}`;
            } else {
                const left = Math.floor((p.end - today) / dayMs) + 1;
                status = `${t('У току · још')} ${left} ${dayWord(left)}`;
                progress = Math.min(100, Math.max(4, (((today - p.start) / dayMs + 1) / total) * 100));
            }

            const range = `${formatShortDate(p.start, p.start.getFullYear() !== p.end.getFullYear())} – ${formatShortDate(p.end, true)}`;
            return `
                <button type="button" class="fast-card" onclick="scrollToMonth(${p.monthIndex})">
                    <span class="fast-card-title">${escapeHtml(t(p.sr))}</span>
                    <span class="fast-card-range">${escapeHtml(range)} <span class="en-text">· ${escapeHtml(p.en)}</span></span>
                    <span class="fast-card-status">${escapeHtml(status)}</span>
                    <span class="fast-progress" aria-hidden="true"><span style="width:${progress}%"></span></span>
                    <span class="fast-card-meta"><span>${t('Укупно')} ${total} ${dayWord(total)}</span><span>${Math.round(progress)}%</span></span>
                </button>
            `;
        }).join('');

        if (trapave) {
            const label = t('Трапаве (разрешене) седмице 2027.');
            trapave.innerHTML = `<strong>${label}:</strong> ` + TRAPAVE_WEEKS.map(w =>
                `<span>${escapeHtml(t(w.sr))} (${escapeHtml(t(w.rangeSr))})</span>`
            ).join('');
        }
    }

    // ===== RENDER: LEGEND =====
    function renderLegend() {
        const grid = document.getElementById('legendGrid');
        const marks = document.getElementById('legendMarks');
        if (!grid) return;

        const order = ['water', 'oil', 'fish', 'dairy', 'free', 'wine', 'abstain'];
        grid.innerHTML = order.map(code => {
            const fm = FAST_META[code];
            return `
                <div class="legend-item">
                    <span class="legend-icon-box">${fastIconSvg(code, 18)}</span>
                    <div class="legend-text">
                        <strong>${escapeHtml(t(fm.sr))} <span class="en-text">· ${escapeHtml(fm.en)}</span></strong>
                        <span>${escapeHtml(t(fm.descSr))}</span>
                    </div>
                </div>
            `;
        }).join('');

        if (marks) {
            marks.innerHTML = `
                <span class="legend-mark-item"><strong style="color:var(--crimson)">7</strong> ${t('Црвено слово и недеља')}</span>
                <span class="legend-mark-item"><span class="swatch swatch-season"></span> ${t('Вишедневни пост')}</span>
                <span class="legend-mark-item"><span class="swatch swatch-pascha"></span> ${t('Васкрс (2. мај)')}</span>
                <span class="legend-mark-item"><span class="swatch swatch-memorial"></span> ${t('Задушнице')}</span>
                <span class="legend-mark-item"><span style="color:var(--gold)">☩</span> ${t('Крсна слава')}</span>
            `;
        }
    }

    // ===== RENDER: PERSONAL SLAVA TRACKER =====
    function loadPersonalSlavas() {
        try {
            const raw = localStorage.getItem('cal2027_my_slavas');
            return raw ? JSON.parse(raw) : [];
        } catch {
            return [];
        }
    }

    function savePersonalSlavas() {
        try {
            localStorage.setItem('cal2027_my_slavas', JSON.stringify(personalSlavas));
        } catch {
            // ignore quota errors
        }
    }

    function renderPersonalSlavas() {
        const wrap = document.getElementById('personalSlavaList');
        if (!wrap) return;
        if (!personalSlavas.length) {
            wrap.innerHTML = `<p class="slava-empty">${t('Још нема уписаних слава. Додајте славе породице и пријатеља изнад.')}</p>`;
            return;
        }
        wrap.innerHTML = `
            <table class="slava-table">
                <thead>
                    <tr>
                        <th>${t('Датум')}</th>
                        <th>${t('Домаћин / породица')}</th>
                        <th>${t('Слава')}</th>
                        <th>${t('Белешке')}</th>
                        <th></th>
                    </tr>
                </thead>
                <tbody>
                    ${personalSlavas.map((item, idx) => `
                        <tr>
                            <td>${escapeHtml(item.date)}</td>
                            <td>${escapeHtml(item.host)}</td>
                            <td>${escapeHtml(item.feast)}</td>
                            <td>${escapeHtml(item.note || '')}</td>
                            <td><button type="button" class="slava-del-btn" onclick="deletePersonalSlava(${idx})" aria-label="${t('Обриши')}">×</button></td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    }

    window.addPersonalSlava = function (e) {
        e.preventDefault();
        const dateVal = document.getElementById('slavaDateInput').value.trim();
        const hostVal = document.getElementById('slavaHostInput').value.trim();
        const feastVal = document.getElementById('slavaFeastInput').value.trim();
        const noteVal = document.getElementById('slavaNoteInput').value.trim();
        if (!dateVal || !hostVal || !feastVal) return;
        personalSlavas.push({ date: dateVal, host: hostVal, feast: feastVal, note: noteVal });
        savePersonalSlavas();
        renderPersonalSlavas();
        document.getElementById('slavaForm').reset();
    };

    window.deletePersonalSlava = function (idx) {
        personalSlavas.splice(idx, 1);
        savePersonalSlavas();
        renderPersonalSlavas();
    };

    // ===== RENDER: MONTHLY CALENDAR =====
    function renderMonthlyCalendar() {
        const container = document.getElementById('calendar');
        if (!container) return;

        const today = new Date();
        const todayKey = today.getFullYear() === YEAR
            ? `${today.getMonth()}-${today.getDate()}`
            : '';

        const html = months.map((month, mi) => {
            const weekHeaderHtml = weekDaysCyr.map((wd, idx) => `
                <div class="week-day${idx === 6 ? ' is-sunday' : ''}">
                    ${escapeHtml(t(wd))}<span class="en-text"> / ${weekDaysEn[idx]}</span>
                </div>
            `).join('');

            let cells = '';
            for (let i = 0; i < month.firstDay; i++) {
                cells += '<div class="day empty" aria-hidden="true"></div>';
            }

            month.days.forEach((day, idx) => {
                const col = (month.firstDay + idx) % 7;
                const isSunday = col === 6;
                const isToday = `${mi}-${day.n}` === todayKey;
                const fm = FAST_META[day.f] || FAST_META.free;

                const cls = [
                    'day',
                    day.feast ? 'is-feast' : '',
                    day.emph ? 'is-emph' : '',
                    isSunday ? 'is-sunday' : '',
                    day.season ? 'in-season' : '',
                    day.pascha ? 'is-pascha' : '',
                    day.memorial ? 'is-memorial' : '',
                    isToday ? 'is-today' : ''
                ].filter(Boolean).join(' ');

                const focusable = isToday || (!todayKey && mi === 0 && day.n === 1);
                const aria = `${day.n}. ${t(month.name)} ${YEAR}., ${t(day.sr)}, ${t(fm.sr)}`.replace(/"/g, '&quot;');
                const slavaHtml = day.slava
                    ? `<span class="slava-cross" title="${escapeHtml(t('Крсна слава: ' + day.slava))}" aria-hidden="true">☩</span>`
                    : '';

                cells += `
                    <div class="${cls}"
                         id="day-${mi}-${day.n}"
                         role="button"
                         tabindex="${focusable ? 0 : -1}"
                         aria-label="${aria}"
                         aria-haspopup="dialog"
                         onclick="openDayModal(${mi}, ${day.n})"
                         onkeydown="handleDayKey(event, ${mi}, ${day.n})">
                        <div class="day-top">
                            <span class="day-num">${day.n}</span>
                            <span class="day-old">(${escapeHtml(t(day.o))})</span>
                        </div>
                        <div class="day-saint">${escapeHtml(t(day.sr))}</div>
                        <div class="day-en en-text">${escapeHtml(day.en)}</div>
                        <div class="day-bottom" title="${escapeHtml(t(fm.sr))}">
                            ${slavaHtml}
                            ${fastIconSvg(day.f, 15)}
                        </div>
                    </div>
                `;
            });

            // Fill trailing empty cells so the grid closes cleanly
            const totalCells = month.firstDay + month.days.length;
            const trailing = (7 - (totalCells % 7)) % 7;
            for (let i = 0; i < trailing; i++) {
                cells += '<div class="day empty" aria-hidden="true"></div>';
            }

            const f = month.fresco;

            return `
                <article class="month-sheet" id="month-${mi}" data-month="${mi}">
                    <header class="month-head">
                        <div class="month-head-titles">
                            <h2 class="month-title-sr">${escapeHtml(t(month.name))}</h2>
                            <span class="month-title-en en-text">${escapeHtml(month.en)}</span>
                        </div>
                        <span class="month-year-num">${YEAR}</span>
                    </header>

                    <figure class="fresco-frame">
                        <div class="fresco-inner">
                            <div class="fresco-media">
                                <img src="${escapeHtml(f.file)}" alt="${escapeHtml(t(f.titleSr))}" loading="${mi < 2 ? 'eager' : 'lazy'}" decoding="async">
                            </div>
                            <figcaption class="fresco-meta">
                                <span class="fresco-rosette">${rosetteSvg(24)}</span>
                                <span class="fresco-title-sr">${escapeHtml(t(f.titleSr))}</span>
                                <span class="fresco-title-en en-text">${escapeHtml(f.titleEn)}</span>
                            </figcaption>
                        </div>
                    </figure>

                    <div class="week-header" aria-hidden="true">${weekHeaderHtml}</div>
                    <div class="calendar-grid">${cells}</div>

                    <div class="month-foot">
                        <div class="month-foot-col">
                            <h3>${t('Пост')}<span class="en-text"> / Fasting</span></h3>
                            <p>${escapeHtml(t(month.fastSummarySr))}</p>
                            <p class="en-text">${escapeHtml(month.fastSummaryEn)}</p>
                        </div>
                        <div class="month-foot-col">
                            <h3>${t('Крсна слава')}<span class="en-text"> / Slava</span></h3>
                            <p>${escapeHtml(t(month.slavaSummarySr))}</p>
                            <p class="en-text">${escapeHtml(month.slavaSummaryEn)}</p>
                        </div>
                    </div>
                </article>
            `;
        }).join('');

        container.innerHTML = html;
    }

    // ===== RENDER: YEAR-AT-A-GLANCE POSTER =====
    function renderYearPoster() {
        const poster = document.getElementById('yearPoster');
        if (!poster) return;

        const wdLabels = currentScript === 'lat' ? weekDaysShortLat : weekDaysShortCyr;

        poster.innerHTML = `<div class="year-poster-grid">${months.map((m, mi) => {
            let cells = '';
            for (let i = 0; i < m.firstDay; i++) {
                cells += '<span></span>';
            }
            m.days.forEach((day, idx) => {
                const col = (m.firstDay + idx) % 7;
                const isFast = day.f !== 'free' && day.f !== 'dairy';
                const cls = [
                    'poster-day',
                    day.season ? 'in-season' : '',
                    day.feast ? 'is-feast' : '',
                    col === 6 ? 'is-sunday' : '',
                    day.pascha ? 'is-pascha' : '',
                    day.memorial ? 'is-memorial' : '',
                    isFast ? 'is-fast' : ''
                ].filter(Boolean).join(' ');
                const title = `${day.n}. ${t(m.name)} (${t(day.o)}) · ${t(day.sr)}`;
                cells += `<button type="button" class="${cls}" title="${escapeHtml(title)}" onclick="openDayModal(${mi}, ${day.n})">${day.n}</button>`;
            });

            return `
                <div class="poster-month">
                    <div class="poster-month-head">
                        <button type="button" class="poster-month-btn" onclick="openMonthFromPoster(${mi})">${escapeHtml(t(m.name))}</button>
                        <span class="poster-month-en en-text">${escapeHtml(m.en)}</span>
                    </div>
                    <div class="poster-weekdays">
                        ${wdLabels.map((w, i) => `<span class="poster-wd${i === 6 ? ' is-sunday' : ''}">${w}</span>`).join('')}
                    </div>
                    <div class="poster-days">${cells}</div>
                </div>
            `;
        }).join('')}</div>`;
    }

    // ===== DAY DETAIL MODAL =====
    window.openDayModal = function (mi, dn) {
        const month = months[mi];
        const day = month && month.days.find(d => d.n === dn);
        if (!day) return;

        lastFocusedElement = document.activeElement;
        const fm = FAST_META[day.f] || FAST_META.free;
        const detail = DAY_DETAILS[dateKey(mi, dn)] || {};

        document.getElementById('modalNS').textContent = `${day.n}.`;
        document.getElementById('modalMonth').textContent = `${t(month.name)} ${YEAR}.`;
        document.getElementById('modalOS').textContent = `${t('Стари календар')}: ${t(day.o)}`;

        const statusBits = [];
        if (day.pascha) statusBits.push(t('Васкрс · Празник над празницима'));
        else if (day.feast) statusBits.push(t('Црвено слово'));
        if (day.slava) statusBits.push(`☩ ${t('Крсна слава')}: ${t(day.slava)}`);
        if (day.memorial) statusBits.push(t('Задушнице'));

        let bodyHtml = '';
        if (statusBits.length) {
            bodyHtml += `<div class="modal-status-line">${escapeHtml(statusBits.join(' · '))}</div>`;
        }

        bodyHtml += `
            <div>
                <div class="modal-section-label">${t('Светитељи и празник')}</div>
                <h3 class="modal-saint-title" id="modalSaintHeading">${escapeHtml(t(day.sr))}</h3>
                <div class="modal-saint-en en-text">${escapeHtml(day.en)}</div>
                ${day.full ? `<div class="modal-full-saints">${escapeHtml(t(day.full))}</div>` : ''}
            </div>
            <div>
                <div class="modal-section-label">${t('Правило поста')}</div>
                <div class="modal-fast-row">${fastIconSvg(day.f, 18)}<span>${escapeHtml(t(fm.sr))} <span class="en-text">(${escapeHtml(fm.en)})</span></span></div>
                <p class="modal-detail-text">${escapeHtml(t(fm.descSr))}</p>
            </div>
        `;

        if (detail.reading) {
            bodyHtml += `
                <div>
                    <div class="modal-section-label">${t('Богослужбена читања')}</div>
                    <p class="modal-detail-text">${escapeHtml(t(detail.reading))}</p>
                </div>
            `;
        }
        if (detail.desc) {
            bodyHtml += `
                <div>
                    <div class="modal-section-label">${t('О празнику')}</div>
                    <p class="modal-detail-text">${escapeHtml(t(detail.desc))}</p>
                </div>
            `;
        }
        if (detail.folk) {
            bodyHtml += `
                <div>
                    <div class="modal-section-label">${t('Народни обичаји')}</div>
                    <p class="modal-detail-text">${escapeHtml(t(detail.folk))}</p>
                </div>
            `;
        }

        bodyHtml += `
            <p class="modal-disclaimer">${t('Правила поста су општа. За лични пост и појединости посаветујте се са својим свештеником.')}</p>
        `;

        document.getElementById('modalBody').innerHTML = bodyHtml;
        const modal = document.getElementById('dayModal');
        modal.classList.add('open');
        modal.setAttribute('aria-hidden', 'false');
        document.body.classList.add('modal-open');
        document.getElementById('mainContent').setAttribute('inert', '');
        setTimeout(() => document.getElementById('modalClose').focus(), 20);
    };

    window.closeModal = function (e) {
        const modal = document.getElementById('dayModal');
        if (e && e.target !== modal) return;
        if (!modal.classList.contains('open')) return;
        modal.classList.remove('open');
        modal.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('modal-open');
        document.getElementById('mainContent').removeAttribute('inert');
        if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
            lastFocusedElement.focus();
        }
    };

    // Focus trap inside modal
    document.getElementById('dayModal').addEventListener('keydown', e => {
        const modal = e.currentTarget;
        if (e.key !== 'Tab' || !modal.classList.contains('open')) return;
        const focusable = Array.from(
            modal.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')
        ).filter(el => el.offsetParent !== null);
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
        }
    });

    // ===== NAVIGATION & KEYBOARD GRID MOVEMENT =====
    window.scrollToMonth = function (idx, behavior) {
        if (currentView !== 'monthly') {
            setView('monthly');
        }
        const target = document.getElementById(`month-${idx}`);
        if (!target) return;
        isProgrammaticScroll = true;
        setActiveMonthTab(idx);
        target.scrollIntoView({ behavior: behavior || 'smooth', block: 'start' });
        setTimeout(() => { isProgrammaticScroll = false; }, 750);
    };

    window.openMonthFromPoster = function (idx) {
        setView('monthly');
        setTimeout(() => scrollToMonth(idx, 'smooth'), 30);
    };

    window.navigateMonth = function (delta) {
        const next = Math.max(0, Math.min(11, currentMonthIndex + delta));
        scrollToMonth(next);
    };

    window.jumpToDay = function (mi, dn) {
        if (currentView !== 'monthly') {
            setView('monthly');
        }
        clearHighlights();
        const el = document.getElementById(`day-${mi}-${dn}`);
        if (!el) return;
        isProgrammaticScroll = true;
        setActiveMonthTab(mi);
        el.classList.add('is-highlighted');
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        setTimeout(() => { isProgrammaticScroll = false; }, 800);
    };

    window.goToToday = function () {
        const now = new Date();
        if (now.getFullYear() === YEAR) {
            jumpToDay(now.getMonth(), now.getDate());
        } else {
            jumpToDay(0, 1);
        }
    };

    window.handleSlavaSelect = function (val) {
        if (val === '') {
            clearHighlights();
            return;
        }
        const sl = QUICK_SLAVAS[Number(val)];
        if (sl) jumpToDay(sl.mi, sl.dn);
    };

    function clearHighlights() {
        document.querySelectorAll('.day.is-highlighted').forEach(el => el.classList.remove('is-highlighted'));
    }

    function dayIndexOf(mi, dn) {
        let acc = 0;
        for (let i = 0; i < mi; i++) acc += months[i].days.length;
        return acc + (dn - 1);
    }

    function focusDayByLinearIndex(idx) {
        const clamped = Math.max(0, Math.min(364, idx));
        let acc = 0;
        for (let mi = 0; mi < months.length; mi++) {
            const len = months[mi].days.length;
            if (clamped < acc + len) {
                const dn = clamped - acc + 1;
                const el = document.getElementById(`day-${mi}-${dn}`);
                if (el) {
                    document.querySelectorAll('.day[tabindex="0"]').forEach(d => d.setAttribute('tabindex', '-1'));
                    el.setAttribute('tabindex', '0');
                    el.focus();
                }
                return;
            }
            acc += len;
        }
    }

    window.handleDayKey = function (e, mi, dn) {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openDayModal(mi, dn);
            return;
        }
        const deltas = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 7, ArrowUp: -7 };
        if (deltas[e.key] !== undefined) {
            e.preventDefault();
            focusDayByLinearIndex(dayIndexOf(mi, dn) + deltas[e.key]);
        }
    };

    // ===== SEARCH =====
    const searchInput = document.getElementById('searchInput');
    const searchResults = document.getElementById('searchResults');
    const searchClearBtn = document.getElementById('searchClearBtn');

    function performSearch(query) {
        const q = query.trim();
        searchClearBtn.hidden = !q;
        clearHighlights();

        if (q.length < 2) {
            searchResults.classList.remove('active');
            searchResults.innerHTML = '';
            return;
        }

        const normQ = normalizeSearch(q);
        const matches = [];

        months.forEach((m, mi) => {
            m.days.forEach(day => {
                const haystack = normalizeSearch(`${day.sr} ${day.full || ''} ${day.en} ${day.slava || ''}`);
                if (haystack.includes(normQ)) {
                    matches.push({ mi, m, day });
                }
            });
        });

        if (!matches.length) {
            searchResults.innerHTML = `<div class="search-result-item"><span class="search-result-saint">${t('Нема резултата за унети појам.')}</span></div>`;
            searchResults.classList.add('active');
            return;
        }

        matches.slice(0, 40).forEach(({ mi, day }) => {
            const cell = document.getElementById(`day-${mi}-${day.n}`);
            if (cell) cell.classList.add('is-highlighted');
        });

        searchResults.innerHTML = matches.slice(0, 24).map(({ mi, m, day }) => `
            <button type="button" class="search-result-item" role="option" onclick="selectSearchResult(${mi}, ${day.n})">
                <span class="search-result-saint">
                    ${escapeHtml(t(day.sr))}
                    <span class="search-result-en en-text">${escapeHtml(day.en)}</span>
                </span>
                <span class="search-result-date">${day.n}. ${escapeHtml(t(monthShortCyr[mi].toLowerCase()))}</span>
            </button>
        `).join('');
        searchResults.classList.add('active');
    }

    window.selectSearchResult = function (mi, dn) {
        searchResults.classList.remove('active');
        jumpToDay(mi, dn);
    };

    window.clearSearch = function () {
        searchInput.value = '';
        searchClearBtn.hidden = true;
        searchResults.classList.remove('active');
        searchResults.innerHTML = '';
        clearHighlights();
    };

    searchInput.addEventListener('input', e => performSearch(e.target.value));

    document.addEventListener('click', e => {
        const box = document.getElementById('searchBox');
        if (box && !box.contains(e.target)) {
            searchResults.classList.remove('active');
        }
    });

    // ===== COLLAPSIBLE DRAWER PANELS =====
    window.togglePanel = function (panelId, btn) {
        const panel = document.getElementById(panelId);
        if (!panel) return;
        const willOpen = panel.hidden;
        // Close other panels so layout stays uncluttered
        ['fastTrackerPanel', 'legendPanel', 'mySlavaPanel'].forEach(id => {
            const p = document.getElementById(id);
            if (p) p.hidden = true;
        });
        document.querySelectorAll('.drawer-btn').forEach(b => b.setAttribute('aria-expanded', 'false'));

        if (willOpen) {
            panel.hidden = false;
            btn.setAttribute('aria-expanded', 'true');
        }
    };

    // ===== VIEW / SCRIPT / TOGGLES =====
    window.setView = function (view) {
        currentView = view;
        localStorage.setItem('cal2027_view', view);
        const isYear = view === 'year';
        document.getElementById('calendar').hidden = isYear;
        document.getElementById('yearPoster').hidden = !isYear;
        document.getElementById('monthNav').hidden = isYear;
        document.getElementById('viewMonthlyBtn').classList.toggle('active', !isYear);
        document.getElementById('viewYearBtn').classList.toggle('active', isYear);
        document.getElementById('viewMonthlyBtn').setAttribute('aria-pressed', String(!isYear));
        document.getElementById('viewYearBtn').setAttribute('aria-pressed', String(isYear));
    };

    window.setScript = function (script) {
        currentScript = script;
        localStorage.setItem('cal2027_script', script);
        document.getElementById('btnCyr').classList.toggle('active', script === 'cyr');
        document.getElementById('btnLat').classList.toggle('active', script === 'lat');
        document.getElementById('btnCyr').setAttribute('aria-pressed', String(script === 'cyr'));
        document.getElementById('btnLat').setAttribute('aria-pressed', String(script === 'lat'));
        renderAll();
    };

    window.toggleEnglish = function () {
        showEnglish = !showEnglish;
        localStorage.setItem('cal2027_en', String(showEnglish));
        document.body.classList.toggle('hide-english', !showEnglish);
        document.getElementById('btnEn').setAttribute('aria-pressed', String(showEnglish));
    };

    window.toggleFrescoes = function () {
        showFrescoes = !showFrescoes;
        localStorage.setItem('cal2027_frescoes', String(showFrescoes));
        document.body.classList.toggle('hide-frescoes', !showFrescoes);
        document.getElementById('btnFresco').setAttribute('aria-pressed', String(showFrescoes));
    };

    window.toggleTheme = function () {
        const html = document.documentElement;
        const meta = document.querySelector('meta[name="theme-color"]');
        if (html.getAttribute('data-theme') === 'dark') {
            html.removeAttribute('data-theme');
            localStorage.setItem('cal2027_theme', 'light');
            if (meta) meta.setAttribute('content', '#FAF7F2');
        } else {
            html.setAttribute('data-theme', 'dark');
            localStorage.setItem('cal2027_theme', 'dark');
            if (meta) meta.setAttribute('content', '#14110F');
        }
    };

    window.printCalendar = function () {
        window.print();
    };

    window.scrollToTop = function () {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    // ===== RFC 5545 .ICS EXPORT (All 365 days of 2027) =====
    function icsEscape(val) {
        return String(val == null ? '' : val)
            .replace(/\\/g, '\\\\')
            .replace(/;/g, '\\;')
            .replace(/,/g, '\\,')
            .replace(/\r?\n/g, '\\n');
    }

    function icsFold(line) {
        const encoder = new TextEncoder();
        const parts = [];
        let cur = '';
        let bytes = 0;
        for (const ch of line) {
            const b = encoder.encode(ch).length;
            if (bytes + b > 75) {
                parts.push(cur);
                cur = ' ' + ch;
                bytes = 1 + b;
            } else {
                cur += ch;
                bytes += b;
            }
        }
        parts.push(cur);
        return parts.join('\r\n');
    }

    function pad2(v) {
        return String(v).padStart(2, '0');
    }

    window.exportICS = function () {
        const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
        const calName = t('Православни црквени календар 2027');
        const calDesc = t('Српски православни црквени календар 2027 · грегоријански и јулијански датуми');

        const lines = [
            'BEGIN:VCALENDAR',
            'VERSION:2.0',
            'PRODID:-//Orthodox Calendar 2027//SR//EN',
            'CALSCALE:GREGORIAN',
            'METHOD:PUBLISH',
            `X-WR-CALNAME:${icsEscape(calName)}`,
            `X-WR-CALDESC:${icsEscape(calDesc)}`,
            'X-WR-TIMEZONE:Europe/Belgrade'
        ];

        months.forEach((m, mi) => {
            m.days.forEach(day => {
                const next = new Date(Date.UTC(YEAR, mi, day.n + 1));
                const fm = FAST_META[day.f] || FAST_META.free;
                const detail = DAY_DETAILS[dateKey(mi, day.n)] || {};
                const desc = [
                    `${t('Нови календар')}: ${day.n}. ${t(m.name.toLowerCase())} ${YEAR}.`,
                    `${t('Стари календар')}: ${t(day.o)}`,
                    `${t('Пост')}: ${t(fm.sr)} (${fm.en})`
                ];
                if (day.en) desc.push(`English: ${day.en}`);
                if (day.full) desc.push(t(day.full));
                if (detail.reading) desc.push(`${t('Читања')}: ${t(detail.reading)}`);

                const cats = [];
                if (day.feast) cats.push(t('Црвено слово'));
                if (day.slava) cats.push(t('Крсна слава'));
                if (day.memorial) cats.push(t('Задушнице'));

                lines.push('BEGIN:VEVENT');
                lines.push(`UID:${YEAR}${pad2(mi + 1)}${pad2(day.n)}@orthodox-calendar-2027`);
                lines.push(`DTSTAMP:${stamp}`);
                lines.push(`DTSTART;VALUE=DATE:${YEAR}${pad2(mi + 1)}${pad2(day.n)}`);
                lines.push(`DTEND;VALUE=DATE:${next.getUTCFullYear()}${pad2(next.getUTCMonth() + 1)}${pad2(next.getUTCDate())}`);
                lines.push(`SUMMARY:${icsEscape(t(day.sr))}`);
                lines.push(`DESCRIPTION:${icsEscape(desc.join('\n'))}`);
                if (cats.length) lines.push(`CATEGORIES:${cats.map(icsEscape).join(',')}`);
                lines.push('TRANSP:TRANSPARENT');
                lines.push('END:VEVENT');
            });
        });

        lines.push('END:VCALENDAR');
        const icsContent = lines.map(icsFold).join('\r\n') + '\r\n';
        const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'pravoslavni-kalendar-2027.ics';
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 2000);
    };

    // ===== UPDATE STATIC UI COPY =====
    function updateStaticUI() {
        document.title = t('Православни црквени календар 2027');
        document.getElementById('brandTitle').textContent = t('Православни црквени календар 2027');
        document.getElementById('skipLink').textContent = t('Прескочи на календар');
        document.getElementById('viewMonthlyBtn').textContent = t('Месеци');
        document.getElementById('viewYearBtn').textContent = t('Година');
        document.getElementById('btnFresco').textContent = t('Фреске');
        document.getElementById('btnTodayLabel').textContent = t('Данас');
        document.getElementById('searchInput').placeholder = t('Претражи светитеља или празник...');
        document.getElementById('fastTrackerBtnLabel').textContent = t('Постови 2027');
        document.getElementById('legendBtnLabel').textContent = t('Ознаке поста');
        document.getElementById('mySlavaBtnLabel').textContent = t('Моје славе');
        document.getElementById('fastTrackerTitle').textContent = t('Велики постови 2027.');
        document.getElementById('fastTrackerSub').textContent = t('179 посних дана · 83 на води · 60 на уљу · 30 са рибом · 3 на вину · 3 уздржања');
        document.getElementById('legendTitle').textContent = t('Како се чита календар и ознаке поста');
        document.getElementById('mySlavaTitle').textContent = t('Моје крсне славе');
        document.getElementById('mySlavaSub').textContent = t('Лични подсетник слава породице и пријатеља (чува се локално у прегледачу).');
        document.getElementById('slavaDateInput').placeholder = t('Датум (нпр. 19. дец)');
        document.getElementById('slavaHostInput').placeholder = t('Домаћин / породица');
        document.getElementById('slavaFeastInput').placeholder = t('Слава (нпр. Никољдан)');
        document.getElementById('slavaNoteInput').placeholder = t('Белешке');
        document.getElementById('slavaAddBtn').textContent = t('Додај');
        document.getElementById('footerTitle').textContent = t('Православни црквени календар 2027');
        document.getElementById('footerSub').textContent = t('Према календару Српске православне цркве · Грегоријански и јулијански датуми');
        document.getElementById('footerCredits').textContent = t('Извор: Svetosavlje.org · Фреске: BLAGO Fund (CC BY 4.0) и Wikimedia Commons');
        document.getElementById('keyboardHint').innerHTML =
            `<kbd>T</kbd> ${t('тема')} · <kbd>P</kbd> ${t('штампа')} · <kbd>D</kbd> ${t('данас')} · <kbd>E</kbd> .ics · <kbd>Esc</kbd> ${t('затвори')}`;
    }

    function renderAll() {
        updateStaticUI();
        renderSaintOfDay();
        renderMonthNav();
        renderSlavaSelect();
        renderFastTracker();
        renderLegend();
        renderPersonalSlavas();
        renderMonthlyCalendar();
        renderYearPoster();
    }

    // ===== SCROLL SPY & HEADER ELEVATION =====
    function updateScrollState() {
        const header = document.getElementById('siteHeader');
        const scrollBtn = document.getElementById('scrollTopBtn');
        const y = window.scrollY;
        header.classList.toggle('scrolled', y > 8);
        scrollBtn.classList.toggle('visible', y > 360);

        if (isProgrammaticScroll || currentView !== 'monthly') return;
        const offset = 150;
        let active = 0;
        for (let i = 0; i < months.length; i++) {
            const el = document.getElementById(`month-${i}`);
            if (el && el.getBoundingClientRect().top <= offset) {
                active = i;
            }
        }
        if (active !== currentMonthIndex) {
            setActiveMonthTab(active);
        }
    }

    window.addEventListener('scroll', () => {
        if (scrollSpyFrame) return;
        scrollSpyFrame = requestAnimationFrame(() => {
            scrollSpyFrame = null;
            updateScrollState();
        });
    }, { passive: true });

    // ===== GLOBAL KEYBOARD SHORTCUTS =====
    document.addEventListener('keydown', e => {
        const tag = e.target.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
            if (e.key === 'Escape') {
                searchResults.classList.remove('active');
                e.target.blur();
            }
            return;
        }
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        switch (e.key.toLowerCase()) {
            case 't':
                toggleTheme();
                break;
            case 'p':
                e.preventDefault();
                printCalendar();
                break;
            case 'd':
                goToToday();
                break;
            case 'e':
                exportICS();
                break;
            case 'escape':
                closeModal();
                searchResults.classList.remove('active');
                clearHighlights();
                break;
        }
    });

    // ===== INITIALIZE =====
    if (localStorage.getItem('cal2027_theme') === 'dark') {
        document.documentElement.setAttribute('data-theme', 'dark');
        const meta = document.querySelector('meta[name="theme-color"]');
        if (meta) meta.setAttribute('content', '#14110F');
    }

    document.body.classList.toggle('hide-english', !showEnglish);
    document.getElementById('btnEn').setAttribute('aria-pressed', String(showEnglish));

    document.body.classList.toggle('hide-frescoes', !showFrescoes);
    document.getElementById('btnFresco').setAttribute('aria-pressed', String(showFrescoes));

    document.getElementById('btnCyr').classList.toggle('active', currentScript === 'cyr');
    document.getElementById('btnLat').classList.toggle('active', currentScript === 'lat');
    document.getElementById('btnCyr').setAttribute('aria-pressed', String(currentScript === 'cyr'));
    document.getElementById('btnLat').setAttribute('aria-pressed', String(currentScript === 'lat'));

    renderAll();
    setView(currentView);

    if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
        navigator.serviceWorker.register('sw.js').catch(() => {});
    }
})();
