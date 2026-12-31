"""The eight apps of the first screen, for shoot.py: which page each is, what is in it, its parts (each comes up by itself) and how it is used.

A step: `tap` where the finger is (a selector; None when the app does it by itself), `do` what happens in the real page (a tap on the same, when left out),
`gone` the parts that leave, `below` the parts under them that move up into their place, `swap` what is different afterwards (cut out of the page after the
tap), and `how` it comes: 'fade', 'roll' (a number, from below), 'flip' (a card turns over),
or 'page' (another tab). A place with four numbers is left, top, width and height."""

APPS = {
    'shopping': {
        'css': '.sp-ed { display: none !important } .sp-rows .sp-row { padding-right: var(--side) !important }',  # the three dots of a row stay behind when it goes
        'parts': ['.sp-list', '[data-settings]', '#h-sub', '#h-form', '.sp-money', '.sp-cat-h', '.sp-row', '#h-foot'],
        'steps': [
            {'tap': '.sp-row >> nth=0', 'gone': '.sp-row >> nth=0', 'below': '.sp-row, .sp-cat-h', 'swap': ['#h-foot', '#h-sub']},
            {'tap': '.sp-row >> nth=0', 'gone': '.sp-row >> nth=0', 'below': '.sp-row, .sp-cat-h', 'swap': ['#h-foot', '#h-sub']},
        ],
    },
    'savings': {
        'parts': ['#h-title', '#h-by', '.sv-top .acts > *', '.sv-one:first-child .sv-thing', '.sv-one:first-child > b', '.sv-one:first-child > span:last-of-type', '.sv-am button', '#fr-go', '.sv-sh', '.sv-wr'],
        'steps': [{'tap': '[data-am="50"]', 'swap': ['.sv-am', '#fr-go']}, {'tap': '#fr-go', 'swap': ['.sv-one:first-child > b'], 'how': 'roll'}],
    },
    'planner': {
        'home': '#tl',
        'parts': ['.pl-date .t', '.ui-roundbtn', '.pl-wd', '.pl-ad', '.pl-now', '.pl-line h3', '.pl-ls', '.ui-tabbar', '.ui-tabadd'],
        'steps': [{'tap': '.pl-now footer button', 'swap': [[0, 247, 360, 440]], 'how': 'fade'}],
    },
    'flashcards': {
        'prep': ['#hero-stk'],
        'home': '#review',
        'parts': ['.ui-nav-l', '#rv-title', '.ui-nav-r', '#rv-counts', '#rv-card', '#rv-undo', '.fc-rvtools .r > *', '#rv-show'],
        'steps': [{'tap': '#rv-show', 'swap': ['#rv-card', '.fc-rvbar'], 'how': 'flip'}],
    },
    'chores': {
        'off': 'check money',
        'parts': [':has(> #t-title)', '.ch-top > button', '.ch-kid', '.ch-me', '.ch-job', '.ui-tabbar', '.ui-tabadd'],
        'steps': [{'tap': '.ch-two > div:nth-child(2) .ch-job >> nth=1', 'swap': ['TAP', '.ch-two > div:nth-child(2) .ch-me .st']}, {'tap': '.ch-two > div:nth-child(1) .ch-job >> nth=2', 'swap': ['TAP', '.ch-two > div:nth-child(1) .ch-me .st']}],
    },
    'countdown': {
        'css': '.cd-dock .seg, .cd-dock .rd:not(.add) { background: #f6f7f8 !important } .cd-next small i, .cd-next p { color: #fff !important }',
        'parts': ['.cd-top button', '.cd-next .k', '#next-dig', '.cd-next h2', '.cd-next p', '#tags button', '.cd-row', '.cd-dock'],
        'steps': [
            {'tap': None, 'swap': ['#next-dig small']},
            {'tap': '[data-span=mo]', 'gone': '.cd-row >> nth=3', 'also': '.cd-row >> nth=4', 'below': '.none', 'swap': ['#tags button >> nth=0', '[data-span=mo]']},
        ],
    },
    'books': {
        'home': '#lib',
        'parts': ['#lib-t', '.bk-rb', '#now .bk-cv', '#now .who', '#now .bar', '#now .pr', '.bk-st', '#nx-sec .bk-sh', '#nx .bk-lr', '.ui-tabbar'],
        'steps': [{'tap': '#now .bk-st .s >> nth=1', 'swap': ['#now-n'], 'how': 'roll'}, {'tap': '[data-tab=st]', 'swap': [[0, 0, 360, 704], '.ui-tabbar'], 'how': 'page'}],
    },
    'knit': {
        'made': True,
        'parts': ['.kr-name', '[data-a=set]', '#projs button', '.kr-count', '.kr-back', '.kr-next', '.kr-mini'],
        'steps': [{'tap': '#next', 'swap': ['.kr-num', [28, 312, 304, 74], '#projs button >> nth=0'], 'how': 'roll'}, {'tap': '#next', 'swap': ['.kr-num', [28, 312, 304, 74], '#projs button >> nth=0'], 'how': 'roll'}],
    },
}

# The same on a phone from the United States or Canada (30 December 2026: its first screen counted in pounds): what the page shows with that phone's
# money, clock and measures, and the words of its example that are British. An app that is not here shows nothing of either.
DATES = ("'en-GB'", "'en-US'")
AMERICA = {
    'shopping': [("l1.name = 'Big shop'", "l1.name = 'Groceries'"), ("'Fruit and veg'", "'Produce'"), ('Yoghurt', 'Yogurt'), (' in the basket', ' in the cart')],
    'savings': [DATES],
    'planner': [DATES, ('</head>', '<style>.pl-row .tm { white-space: nowrap; font-size: 12.5px !important; letter-spacing: -.02em }</style></head>'), ('Mum’s', 'Mom’s')],
    'chores': [DATES, ('Today’s jobs', 'Today’s chores')],
    'countdown': [DATES, ("'Maths paper 1'", "'Math test'"), ("n: 'Mum'", "n: 'Mom'"), ("'Bank holiday'", "'Holiday'"), ("pad(d.getHours()) + ':' + pad(d.getMinutes())", 'UI.clock(d)')],
}

# What an example says by the season or the year, on every phone (30 December 2026): see DATELESS in shoot.py.
NEVER_OLD = {
    'countdown': [("n: 'Christmas Day', t: holNext(holOf('xmas')), allday: true, c: '#34c759', ic: 'fir', tag: 'life', rep: 'y', hol: 'xmas'", "n: 'Concert', t: at(10, 19, 30), allday: false, c: '#3d5afe', ic: 'music', tag: 'life'")],
    'books': [("'Your ' + stYear + ' in books'", "'Your year in books'"), ("' of reading in ' + stYear", "' of reading this year'")],
}
