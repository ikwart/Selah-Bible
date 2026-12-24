import {
  AtlasSite,
  BiblicalPerson,
  QuizQuestion,
  StoryModule,
  TimelineEvent,
} from '../types/bible';

export const BIBLICAL_PEOPLE: BiblicalPerson[] = [
  {
    id: 'david',
    name: 'David',
    role: 'Shepherd, Psalmist & King',
    era: 'United Monarchy',
    testament: 'old',
    keyPassage: 'Psalm 23',
    bookId: 'psa',
    chapter: 23,
    summary: {
      children:
        'A young shepherd who wrote songs of trust about God caring for him like a good shepherd cares for sheep.',
      teenagers:
        'Poet, musician, and complex leader whose honest songs express joy, fear, regret, and deep trust.',
      adults:
        'Second king of Israel traditionally associated with Psalm 23 and the Davidic covenant shaping later biblical hope.',
    },
  },
  {
    id: 'moses',
    name: 'Moses',
    role: 'Prophet & Lawgiver',
    era: 'Exodus & Wilderness',
    testament: 'old',
    keyPassage: 'Genesis 1 (Torah)',
    bookId: 'gen',
    chapter: 1,
    summary: {
      children:
        'Leader who helped guide Israel out of Egypt and taught the people how to live as God’s family.',
      teenagers:
        'Reluctant leader called into big responsibility who stood between a struggling people and the covenant at Sinai.',
      adults:
        'Central figure of the Pentateuch uniting liberation narrative, covenant law, and wilderness formation.',
    },
  },
  {
    id: 'john-evangelist',
    name: 'John',
    role: 'Apostle & Evangelist',
    era: 'First-Century Judea & Ephesus',
    testament: 'new',
    keyPassage: 'John 1:1–5',
    bookId: 'jhn',
    chapter: 1,
    summary: {
      children:
        'A close friend of Jesus who wrote about light shining in the dark and God’s love for everyone.',
      teenagers:
        'Storyteller who opens his Gospel with cosmic poetry connecting the beginning of Genesis to Jesus.',
      adults:
        'Authorial tradition behind the Fourth Gospel, blending Jewish Scripture echoes with clear theological prose.',
    },
  },
  {
    id: 'ruth',
    name: 'Ruth',
    role: 'Moabite Daughter-in-Law',
    era: 'Period of the Judges',
    testament: 'old',
    keyPassage: 'Ruth (Catalog)',
    bookId: 'rut',
    chapter: 1,
    summary: {
      children:
        'A brave and loyal friend who stayed with Naomi and chose to help her family start fresh in Bethlehem.',
      teenagers:
        'An outsider who chose costly loyalty and kindness—and became part of King David’s family story.',
      adults:
        'Central figure illustrating steadfast covenant kindness (ḥesed) crossing ethnic and social boundaries.',
    },
  },
];

export const TIMELINE_EVENTS: TimelineEvent[] = [
  {
    id: 'evt-creation',
    eraLabel: 'Primeval History',
    period: 'Foundational',
    title: 'Creation Prologue',
    testament: 'old',
    reference: 'Genesis 1:1–5',
    bookId: 'gen',
    chapter: 1,
    description: {
      children: 'God spoke light into the quiet dark and made a wonderful beginning for the world.',
      teenagers: 'Genesis opens with voice, light, and rhythm—framing creation as intentional and good.',
      adults: 'Scripture opens with God bringing light, order, and purpose out of formlessness and darkness.',
    },
  },
  {
    id: 'evt-monarchy',
    eraLabel: 'United Monarchy',
    period: 'c. 1000 BCE',
    title: 'Psalms of the Shepherd King',
    testament: 'old',
    reference: 'Psalm 23',
    bookId: 'psa',
    chapter: 23,
    description: {
      children: 'Songs written in the green hills reminding people that God stays close like a kind shepherd.',
      teenagers: 'Davidic poetry born out of real hillsides, hardship, and worship that shaped Israel’s songbook.',
      adults: 'Poetry rooted in Judean hillside pastures shaping generations of communal prayer and lament.',
    },
  },
  {
    id: 'evt-exile',
    eraLabel: 'Exile & Return',
    period: 'c. 586–515 BCE',
    title: 'Scribal Preservation & Renewal',
    testament: 'old',
    reference: 'Ezra / Daniel',
    bookId: 'ezr',
    chapter: 1,
    hasMatureContext: true,
    description: {
      children: 'After a long time away from home, families gathered together to hear Scripture read aloud again.',
      teenagers: 'Rebuilding community identity after loss through careful preservation of Hebrew and Aramaic texts.',
      adults: 'Public reading of Scripture and preservation of Hebrew and Imperial Aramaic texts following exile.',
    },
  },
  {
    id: 'evt-gospels',
    eraLabel: 'First Century CE',
    period: 'c. 30–95 CE',
    title: 'The Prologue of the Word',
    testament: 'new',
    reference: 'John 1:1–5',
    bookId: 'jhn',
    chapter: 1,
    description: {
      children: 'John opened his story with the same words as Genesis to show how bright Jesus’ light shines.',
      teenagers: 'Written in Koine Greek to reach the Mediterranean world while echoing Genesis 1:1 directly.',
      adults: 'The Fourth Gospel echoes Genesis 1:1 in Koine Greek to proclaim light and life in the Word.',
    },
  },
];

export const ATLAS_SITES: AtlasSite[] = [
  {
    id: 'jerusalem',
    name: 'Jerusalem',
    region: 'Judean Hill Country',
    svgX: 54,
    svgY: 56,
    significance: {
      children: 'The hilltop city where families gathered to sing songs like Psalm 23 and worship God together.',
      teenagers: 'Royal capital and center of worship where Psalms were sung and key Gospel events unfolded.',
      adults: 'Royal city of David, site of the Temple, and focal point of the Psalms and Gospels.',
    },
    reference: 'Psalm 23',
    bookId: 'psa',
    chapter: 23,
  },
  {
    id: 'bethlehem',
    name: 'Bethlehem',
    region: 'Judea',
    svgX: 51,
    svgY: 64,
    significance: {
      children: 'A quiet village surrounded by sheep pastures where Ruth lived and young David cared for flocks.',
      teenagers: 'Small hill town with deep family roots connecting Ruth, David, and the Gospel birth accounts.',
      adults: 'Pastoral hill town tied to Ruth, David’s youth as a shepherd, and the birth narratives.',
    },
    reference: 'Psalm 23',
    bookId: 'psa',
    chapter: 23,
  },
  {
    id: 'galilee',
    name: 'Sea of Galilee',
    region: 'Northern Israel',
    svgX: 60,
    svgY: 28,
    significance: {
      children: 'A sparkling lake where fishermen cast nets and friends listened to Jesus’ stories by the shore.',
      teenagers: 'Working freshwater lake surrounded by towns where much of Jesus’ teaching took place.',
      adults: 'Freshwater lake surrounded by fishing villages central to the Gospel accounts.',
    },
    reference: 'John 1:1–5',
    bookId: 'jhn',
    chapter: 1,
  },
  {
    id: 'jordan',
    name: 'Jordan Valley',
    region: 'Rift Valley',
    svgX: 64,
    svgY: 46,
    significance: {
      children: 'A long winding river valley stretching from Galilee down toward the quiet salt lake.',
      teenagers: 'Key travel corridor and symbolic crossing point throughout Israel’s history.',
      adults: 'River corridor running from Galilee toward the Dead Sea, marking key covenant crossings.',
    },
    reference: 'Genesis 1',
    bookId: 'gen',
    chapter: 1,
  },
  {
    id: 'caesarea',
    name: 'Mediterranean Coast',
    region: 'Coastal Plain',
    svgX: 34,
    svgY: 40,
    significance: {
      children: 'Wide blue waters where boats carried messages and travelers to faraway cities.',
      teenagers: 'Maritime bridge connecting Judea to Greek-speaking cities across the Roman Empire.',
      adults: 'Maritime gateway connecting ancient Judea with Greek-speaking ports across the empire.',
    },
    reference: 'John 1:1–5',
    bookId: 'jhn',
    chapter: 1,
  },
];

export const STORY_MODULES: StoryModule[] = [
  {
    id: 'story-creation',
    title: 'When Light Broke the Silence',
    reference: 'Genesis 1:1–5',
    bookId: 'gen',
    chapter: 1,
    imagePath: '/src/assets/images/discover_creation_light_1798039241419.jpg',
    imageAlt: 'Gouache illustration of first morning light breaking over calm deep blue waters',
    zoomEdgeFix: true,
    theme: 'Beginnings & Order',
    summary: {
      children:
        'Before there were mountains, birds, or sunrises, everything was dark and quiet. Then God spoke, and warm light filled the sky for the very first time.',
      teenagers:
        'Genesis opens not with chaos winning, but with a voice bringing rhythm and clarity. Notice how John 1 returns to this exact phrase centuries later.',
      adults:
        'A structured prologue pairing heavens and earth as a merism, contrasting primeval darkness with God’s ordered decree of light and time.',
    },
    reflectionPrompt: {
      children: 'Where do you notice beauty or light in the world outside today?',
      teenagers: 'How does starting a story with “light is good” shape how you view hard days?',
      adults: 'How do Genesis 1:1–5 and John 1:1–5 converse with each other across languages and centuries?',
    },
  },
  {
    id: 'story-shepherd',
    title: 'Beside the Quiet Waters',
    reference: 'Psalm 23:1–6',
    bookId: 'psa',
    chapter: 23,
    imagePath: '/src/assets/images/discover_shepherd_valley_1798039240857.jpg',
    imageAlt: 'Painterly illustration of peaceful green pastures beside a clear valley stream',
    theme: 'Trust & Rest',
    summary: {
      children:
        'In the hills of Judea, sheep listened carefully to their shepherd’s voice. David wrote this song to remember that God stays close even in shadowy valleys.',
      teenagers:
        'Psalm 23 doesn’t pretend scary valleys disappear—it shifts the tone from “he” to “you” right in the darkest verse, turning theology into presence.',
      adults:
        'Moving from pastoral imagery (vv. 1–4) to Near Eastern table hospitality (vv. 5–6), this psalm grounds reassurance in covenant presence rather than easy circumstances.',
    },
    reflectionPrompt: {
      children: 'What helps you feel safe when something feels unfamiliar or scary?',
      teenagers: 'What stands out about the psalm shifting from talking about God to talking directly to God in verse 4?',
      adults: 'How does the transition from shepherd to host expand the metaphor of provision and shelter?',
    },
  },
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  // Children-friendly story questions
  {
    id: 'q-child-gen',
    question: 'What was the very first thing God spoke into existence in Genesis 1:3?',
    options: ['Light', 'Tall mountains', 'Ocean fish'],
    correctIndex: 0,
    explanation: 'In Genesis 1:3, God said, “Let there be light: and there was light.”',
    reference: 'Genesis 1:3',
    audience: ['children'],
  },
  {
    id: 'q-child-psa',
    question: 'Who does Psalm 23 compare God’s loving care to?',
    options: ['A busy sailor', 'A caring shepherd', 'A distant builder'],
    correctIndex: 1,
    explanation: 'Psalm 23:1 begins, “The LORD is my shepherd; I shall not want.”',
    reference: 'Psalm 23:1',
    audience: ['children'],
  },
  {
    id: 'q-child-jhn',
    question: 'In John 1:5, what does the light do in the darkness?',
    options: ['Hides away quietly', 'Shines in the darkness', 'Turns into fog'],
    correctIndex: 1,
    explanation: 'John 1:5 celebrates that the light shines in the darkness and is not overcome.',
    reference: 'John 1:5',
    audience: ['children'],
  },
  // Teenagers & Adults deeper questions
  {
    id: 'q-gen-1',
    question: 'In the Hebrew text of Genesis 1:1, which untranslated grammatical particle appears before “the heavens”?',
    options: ['אֵת (ʾēṯ) — direct object marker', 'שָׁלוֹם (šālôm) — peace', 'אָמֵן (ʾāmēn) — truly'],
    correctIndex: 0,
    explanation:
      'אֵת (ʾēṯ, Strong’s H853) signals a definite direct object in Biblical Hebrew and has no standalone English equivalent—an essential example of non-1:1 alignment.',
    reference: 'Genesis 1:1',
    audience: ['teenagers', 'adults'],
    requiresOriginalLanguage: true,
  },
  {
    id: 'q-psa-23',
    question: 'How does Psalm 23 describe God’s care during difficult moments in verse 4?',
    options: ['Removing every valley from the map', 'Being present with comfort (“for thou art with me”)', 'Sending angels with trumpets'],
    correctIndex: 1,
    explanation:
      'Psalm 23:4 highlights God’s presence and comforting guidance (“thy rod and thy staff they comfort me”) rather than the absence of shadows.',
    reference: 'Psalm 23:4',
    audience: ['teenagers', 'adults'],
  },
  {
    id: 'q-jhn-1',
    question: 'Which Greek noun opens John 1:1 to describe the Word in the beginning?',
    options: ['Χάρις (Charis)', 'Λόγος (Logos)', 'Εἰρήνη (Eirēnē)'],
    correctIndex: 1,
    explanation:
      'John 1:1 uses Λόγος (Logos, Strong’s G3056), echoing both Jewish wisdom/creation traditions and Greek philosophical dialogue.',
    reference: 'John 1:1',
    audience: ['teenagers', 'adults'],
    requiresOriginalLanguage: true,
  },
];
