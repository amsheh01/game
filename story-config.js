/* ==========================================================================
   STORY-CONFIG.JS — Customize Your Names, Memories, Dialogue & Date Ideas!
   ========================================================================== */

window.STORY_CONFIG = {
  // 0. RELATIONSHIP MILESTONE CONFIG (Customize your start/anniversary date!)
  ANNIVERSARY_DATE: '2024-06-15',
  COUPLE_TAGLINE: 'PLAYER 1 & PLAYER 2 · CO-OP FOREVER',

  // 1. FIGHTERS ("HIM" & "HER")
  // Tip: Change `displayName` to your real names or nicknames!
  CHARACTERS: {
    him: {
      id: 'him',
      label: 'HIM',
      displayName: 'KAI',
      title: 'THE COZY BRAWLER',
      style: 'SHOTOKAN HUG-STYLE',
      bio: 'Steady, warm-hearted, and always brings snacks to the arena. Fights with big heart energy and stubborn devotion.',
      hadoukenName: 'HEART HADOUKEN',
      superName: 'SHINKU HEART-DOUKEN',
      stats: {
        PWR: 88,
        SPD: 76,
        CHM: 84,
        DEF: 86
      },
      combat: {
        walkSpeed: 2.8,
        jumpForce: -8.6,
        damageScale: 1.08,
        projectileSpeed: 5.8,
        projectileColor: '#00e5ff',
        projectileCore: '#ff4d8d'
      },
      palette: {
        skin: '#f5c29b',
        skinShade: '#d4956a',
        hair: '#241c18',
        headband: '#e6002e',
        outfit: '#f4f6ff',
        outfitShade: '#b8c4e0',
        belt: '#202642',
        gloves: '#e6002e',
        accent: '#00e5ff'
      }
    },
    her: {
      id: 'her',
      label: 'HER',
      displayName: 'ARIA',
      title: 'THE SPARK STRIKER',
      style: 'LIGHTNING ACROBATICS',
      bio: 'Quick-witted, dazzling combos, and unbeatable charm. Never misses a detail—and never lets him forget the good jokes.',
      hadoukenName: 'CUPID HADOUKEN',
      superName: 'HYAKURETSU LOVE COMBO',
      stats: {
        PWR: 78,
        SPD: 94,
        CHM: 92,
        DEF: 76
      },
      combat: {
        walkSpeed: 3.35,
        jumpForce: -9.1,
        damageScale: 0.96,
        projectileSpeed: 6.5,
        projectileColor: '#ff4d8d',
        projectileCore: '#ffe600'
      },
      palette: {
        skin: '#fad0b4',
        skinShade: '#dc9f7d',
        hair: '#3d1e14',
        headband: '#ffd43b',
        outfit: '#1d4ed8',
        outfitShade: '#13318c',
        belt: '#ffd43b',
        gloves: '#ff4d8d',
        accent: '#ff4d8d'
      }
    }
  },

  // 2. MULTI-STAGE STORYLINE (3 CHAPTERS + MEMORY CARDS)
  STORY_STAGES: [
    {
      id: 'stage-1',
      number: 1,
      title: 'HOW WE MET',
      location: 'NEON COFFEE CORNER',
      theme: 'cafe',
      aiAggression: 0.38,
      roundsToWin: 2,
      isPeaceStage: false,
      vsQuote: {
        him: '"Wait... is that the cute stranger from across the counter?"',
        her: '"Did he seriously just smile at me over an iced coffee?"'
      },
      preDialogue: {
        him: [
          { speaker: 'him', text: 'Okay, play it cool. Just walk up, say hi, and do NOT spill the latte.' },
          { speaker: 'her', text: 'Careful! Step into my cafe zone and you might catch feelings!' },
          { speaker: 'him', text: 'Challenge accepted. Let\'s see what sparks fly!' }
        ],
        her: [
          { speaker: 'her', text: 'He\'s been glancing over here for five minutes. Time to make a move!' },
          { speaker: 'him', text: 'Uh—hi! Is this seat taken, or are we about to be Player 1 & Player 2?' },
          { speaker: 'her', text: 'Smooth line! Show me your best combo first!' }
        ]
      },
      postDialogue: {
        him: [
          { speaker: 'her', text: 'Okay, okay—you actually had great timing. Maybe we SHOULD grab coffee again!' },
          { speaker: 'him', text: 'Best first match ever. Memory Card #1 unlocked!' }
        ],
        her: [
          { speaker: 'him', text: 'Whoa... one combo and I\'m completely stunned. Same time tomorrow?' },
          { speaker: 'her', text: 'Definitely. Don\'t keep me waiting, Player 1!' }
        ]
      },
      memoryCard: {
        id: 'mem-1',
        stageLabel: 'STAGE 1 CLEAR',
        title: 'THE FIRST SPARK',
        dateTag: 'CHAPTER I · HOW WE MET',
        description: 'Nervous laughs, warm lights, and the moment two solo players decided to team up for good.',
        quote: '"From the very first round, you were my favorite person to talk to."'
      }
    },
    {
      id: 'stage-2',
      number: 2,
      title: 'FAVORITE MOMENTS',
      location: 'STARLIGHT ARCADE PIER',
      theme: 'pier',
      aiAggression: 0.56,
      roundsToWin: 2,
      isPeaceStage: false,
      vsQuote: {
        him: '"Winner picks tonight\'s dessert—loser gives unlimited forehead kisses!"',
        her: '"Oh, it\'s ON. Prepare for a 10-hit combo of inside jokes!"'
      },
      preDialogue: {
        him: [
          { speaker: 'him', text: 'Late-night walks, arcade tickets, and laughing till our ribs hurt...' },
          { speaker: 'her', text: 'Don\'t get nostalgic mid-match! Watch out for my Cupid Hadouken!' },
          { speaker: 'him', text: 'Bring it on! Every moment with you is a bonus stage!' }
        ],
        her: [
          { speaker: 'her', text: 'Remember how we stayed out under the pier lights talking about everything?' },
          { speaker: 'him', text: 'Still my favorite memory—right after beating your high score!' },
          { speaker: 'her', text: 'Excuse me?! Let\'s settle that score right here!' }
        ]
      },
      postDialogue: {
        him: [
          { speaker: 'her', text: 'Alright, you win dessert duty tonight—and I\'m stealing half of yours anyway.' },
          { speaker: 'him', text: 'Deal! Memory Card #2 unlocked!' }
        ],
        her: [
          { speaker: 'him', text: 'Okay, you officially own the arcade crown. Ice cream on me!' },
          { speaker: 'her', text: 'Double scoop, no mercy! Memory Card #2 unlocked!' }
        ]
      },
      memoryCard: {
        id: 'mem-2',
        stageLabel: 'STAGE 2 CLEAR',
        title: 'STARLIGHT & INSIDE JOKES',
        dateTag: 'CHAPTER II · FAVORITE MOMENTS',
        description: 'Late-night snacks, silly voices, stolen hoodies, and turning ordinary evenings into core memories.',
        quote: '"Every ordinary day feels like a secret bonus level with you."'
      }
    },
    {
      id: 'stage-3',
      number: 3,
      title: 'PEACE-OFFERING FINALE',
      location: 'CHERRY BLOSSOM SHRINE',
      theme: 'shrine',
      aiAggression: 0.72,
      roundsToWin: 2,
      isPeaceStage: true,
      vsQuote: {
        him: '"Even when we disagree, I\'m always on your team. Peace offering ready!"',
        her: '"No pride allowed at the Shrine—let\'s fight it out with hugs!"'
      },
      preDialogue: {
        him: [
          { speaker: 'him', text: 'Okay, even the best co-op partners have grumpy days or tiny misunderstandings.' },
          { speaker: 'her', text: 'True... so are you here to stubbornly button-mash, or make peace?' },
          { speaker: 'him', text: 'I brought a Heart Hadouken AND a peace offering. Let\'s clear the air!' }
        ],
        her: [
          { speaker: 'her', text: 'Sometimes life gets loud and we both get tired. Time for a reset!' },
          { speaker: 'him', text: 'Wait—I come bearing snacks, a sincere sorry, and a giant hug!' },
          { speaker: 'her', text: 'Earn that truce in the ring first, tough guy!' }
        ]
      },
      postDialogue: {
        him: [
          { speaker: 'her', text: 'Peace offering accepted! Come here—you big dork.' },
          { speaker: 'him', text: 'No matter the matchup, it\'s always Us vs. The Problem. Storyline Complete!' }
        ],
        her: [
          { speaker: 'him', text: 'Truce! I\'m sorry for being stubborn earlier—and I love you tons.' },
          { speaker: 'her', text: 'Apology accepted with a 100-Hit Hug Combo! Storyline Complete!' }
        ]
      },
      memoryCard: {
        id: 'mem-3',
        stageLabel: 'FINAL STAGE CLEAR',
        title: 'THE PEACE TREATY',
        dateTag: 'CHAPTER III · PEACE-OFFERING',
        description: 'Because loving each other means choosing kindness, forgiving fast, and always hitting Continue together.',
        quote: '"Us against the world—never against each other. Always Player 1 & Player 2."'
      }
    }
  ],

  // 3. PIXEL MOOD ICONS FOR DAILY UPDATE BOARD
  MOOD_ICONS: [
    { id: 'in_love', label: 'IN LOVE', color: '#ff4d8d' },
    { id: 'happy', label: 'HAPPY', color: '#ffe600' },
    { id: 'cozy', label: 'COZY', color: '#ff9f43' },
    { id: 'miss_u', label: 'MISS U', color: '#00e5ff' },
    { id: 'hungry', label: 'HUNGRY', color: '#38e57c' },
    { id: 'sleepy', label: 'SLEEPY', color: '#a29bfe' },
    { id: 'hyped', label: 'HYPED', color: '#ff5252' },
    { id: 'sorry', label: 'PEACE?', color: '#f8a5c2' }
  ],

  // 4. RANDOM DATE IDEAS POOL
  DEFAULT_DATE_IDEAS: [
    // Cozy
    { id: 'd1', category: 'Cozy', title: 'Sunset Blanket Fort & Hot Cocoa', desc: 'Build a pillow-and-fairy-lights fort and watch our favorite comfort movie.' },
    { id: 'd2', category: 'Cozy', title: 'Rainy Cafe Reading & Pastry Date', desc: 'Share two warm drinks, sit by the window, and swap book/music picks.' },
    { id: 'd3', category: 'Cozy', title: 'Golden Hour Stargazing Picnic', desc: 'Pack snacks, bring a speaker with chill lo-fi, and spot constellations.' },
    { id: 'd4', category: 'Cozy', title: 'Candlelit Vinyl / Playlist Night', desc: 'Turn off bright lights, make a 10-song playlist for each other, and slow dance.' },
    // Foodie
    { id: 'd5', category: 'Foodie', title: 'Midnight Ramen & Boba Run', desc: 'Hunt down the coziest late-night noodle spot and rate every topping.' },
    { id: 'd6', category: 'Foodie', title: 'DIY Homemade Pizza Battle', desc: 'Each person crafts a custom personal pizza—taste-test and crown a champion.' },
    { id: 'd7', category: 'Foodie', title: 'Street Taco & Ice Cream Crawl', desc: 'Pick 3 local spots in one evening and share one dish at every stop.' },
    { id: 'd8', category: 'Foodie', title: 'Sunday Pancake & Coffee Lab', desc: 'Flip pixel-shaped pancakes and invent ridiculous signature iced lattes.' },
    // Adventure
    { id: 'd9', category: 'Adventure', title: 'Retro Arcade Token Showdown', desc: 'Hit a local arcade, play co-op beat-em-ups, and win a prize for each other.' },
    { id: 'd10', category: 'Adventure', title: 'Mystery Neighborhood Photo Walk', desc: 'Take disposable-style candid photos of each other in a part of town we never explore.' },
    { id: 'd11', category: 'Adventure', title: 'Sunrise Lookout & Bakery Mission', desc: 'Wake up early once, catch the sunrise, and reward ourselves with fresh croissants.' },
    { id: 'd12', category: 'Adventure', title: 'Botanical Garden / Museum Quest', desc: 'Find the weirdest plant or painting and make up a dramatic backstory for it.' },
    // Stay-In
    { id: 'd13', category: 'Stay-In', title: '2-Player Co-Op Game Marathon', desc: 'Pick a classic couch co-op game with snacks on deck—no rage-quitting allowed!' },
    { id: 'd14', category: 'Stay-In', title: 'Spa Masks & Back-Rub Championship', desc: 'Sheet masks, soothing music, and 15-minute shoulder massages each.' },
    { id: 'd15', category: 'Stay-In', title: 'Blind Taste-Test Snack Challenge', desc: 'Buy 6 weird snacks/sodas, blindfold each other, and guess the flavors.' },
    { id: 'd16', category: 'Stay-In', title: 'PowerPoint Night: Silly Presentations', desc: 'Make a 5-slide deck on a hilarious topic ("Why u are cute", "Our dream house").' }
  ]
};
