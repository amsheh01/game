/* ==========================================================================
   STORY-CONFIG.JS — Customize Names, Appearances, Dialogue, Dates & Gifts!
   ==========================================================================
   Everything personal lives right here so you can edit text anytime without
   touching any game engine or rendering code.
   ========================================================================== */

window.STORY_CONFIG = {
  // 0A. OPENING APOLOGY PROLOGUE (First screen on load — Edit anytime!)
  OPENING_PROLOGUE: {
    title: 'FOR YOU — BEFORE WE PLAY',
    body:
      "I'm truly sorry for any hurt or distress I've caused you. In pursuit of your happiness, I created this little world as a way to show you all the other sides of my love for you—from where we started, to every day ahead.",
    buttonText: 'PRESS START / ENTER OUR WORLD →'
  },

  // 0. DATES & MILESTONE MARQUEE SETTINGS
  // Days Together counts from DATING_START_DATE (July 11 = 7/11)
  DATING_START_DATE: '2024-07-11',
  // Official Anniversary Countdown targets every September 11 (9/11)
  ANNIVERSARY_MONTH_DAY: '09-11',
  ANNIVERSARY_LABEL: '9/11 ANNIVERSARY',
  COUPLE_TAGLINE: 'STARTED 7/11 · CELEBRATED 9/11 · CO-OP FOREVER',

  // 1. FIGHTERS ("HIM" & "HER") — Customize names, colors, stats & taunts!
  CHARACTERS: {
    him: {
      id: 'him',
      label: 'HIM',
      displayName: 'KAI',
      title: 'THE VIKING PROTECTOR',
      style: 'SHOTOKAN HUG-STYLE',
      bio: 'Swears he remembers every date accurately—yet somehow ended up with a 7/11 start and a 9/11 anniversary. Loyal, goofy, rocking the black high-collar fleece & blue wristband.',
      hadoukenName: 'HEART HADOUKEN',
      superName: 'SHINKU HEART-DOUKEN',
      taunts: [
        '"Check the 7/11 receipt!!"',
        '"It\'s 9/11 canon, look it up!"',
        '"Wait—did u eat yet?"',
        '"Flowers on deck for u!"'
      ],
      stats: {
        PWR: 88,
        SPD: 78,
        LORE: 65,
        LOVE: 99
      },
      combat: {
        walkSpeed: 2.85,
        jumpForce: -8.7,
        damageScale: 1.06,
        projectileSpeed: 5.9,
        projectileColor: '#38E8FF',
        projectileCore: '#FF4D79'
      },
      palette: {
        skin: '#E2AE86',
        skinShade: '#C08860',
        hair: '#1C1B22',
        beard: '#1C1B22',
        eyes: '#1C1B22',
        jacket: '#181920',
        jacketShade: '#2A2C38',
        crest: '#EAEAEA',
        wristband: '#2D6CDF',
        pants: '#1E202B',
        sneakers: '#181920',
        sneakerSole: '#4A4E60',
        outfit: '#181920',
        outfitShade: '#2A2C38',
        belt: '#2D6CDF',
        gloves: '#2D6CDF',
        accent: '#38E8FF'
      }
    },
    her: {
      id: 'her',
      label: 'HER',
      displayName: 'ARIA',
      title: 'THE SPARK STRIKER',
      style: 'ICED-COFFEE ACROBATICS',
      bio: 'Lightning-fast combos, sharpest memory in the arena, and never without her iced drink. Never lets him live down the 7/11 lore.',
      hadoukenName: 'ICED-COFFEE HADOUKEN',
      superName: 'HYAKURETSU LOVE COMBO',
      taunts: [
        '"7/11 vs 9/11—don\'t ask!"',
        '"Sipping iced coffee mid-combo!"',
        '"Try blocking this smile!"',
        '"Need more iced coffee ♥"'
      ],
      stats: {
        PWR: 80,
        SPD: 95,
        LORE: 96,
        LOVE: 99
      },
      combat: {
        walkSpeed: 3.35,
        jumpForce: -9.1,
        damageScale: 0.98,
        projectileSpeed: 6.5,
        projectileColor: '#FF4D79',
        projectileCore: '#E2B66D'
      },
      palette: {
        skin: '#E4B490',
        skinShade: '#C48E68',
        eyes: '#2E1A12',
        hijab: '#8D847E',
        hijabShade: '#706863',
        hijabLight: '#A89F98',
        innerLayer: '#16161C',
        jacket: '#F5F6FA',
        jacketShade: '#D5D9E4',
        zipper: '#B8C0CC',
        pants: '#1F222E',
        sneakers: '#F5F6FA',
        sneakerSole: '#B8C0CC',
        cup: '#CFE8F5',
        coffee: '#6E472B',
        straw: '#E2B66D',
        outfit: '#F5F6FA',
        outfitShade: '#D5D9E4',
        belt: '#B8C0CC',
        gloves: '#FF4D79',
        accent: '#FF4D79'
      }
    }
  },

  // 2. 4-STAGE STORYLINE ARCADE MODE (Customize stages, bosses & keepsakes!)
  STORY_STAGES: [
    {
      id: 'stage-1',
      number: 1,
      title: 'THE 7/11 INCIDENT',
      location: 'SUNSET CONVENIENCE STREET',
      theme: 'seven_eleven',
      aiAggression: 0.36,
      roundsToWin: 2,
      dropKeepsakes: false,
      isBoss: false,
      isFinale: false,
      vsQuote: {
        him: '"We started dating on 7/11, celebrate on 9/11... Don\'t question the lore, just fight!"',
        her: '"Started on 7/11, anniversary on 9/11—don\'t question the lore, just fight!"'
      },
      preDialogue: {
        him: [
          { speaker: 'her', text: 'Hold on—before we start: why DID we start dating on 7/11 and make 9/11 our anniversary?!' },
          { speaker: 'him', text: 'Look, the timeline got patched in Season 2! 7/11 was the spark, 9/11 is the official lore!' },
          { speaker: 'her', text: 'Haha, fair enough! Don\'t question the lore, just fight!' }
        ],
        her: [
          { speaker: 'him', text: 'Wait—check the neon sign behind us! Why does it keep glitching between 7/11 and 9/11?!' },
          { speaker: 'her', text: 'Because we started dating on 7/11, celebrate our anniversary on 9/11, and our timeline refuses to be normal!' },
          { speaker: 'him', text: 'Don\'t question the lore, just fight!' }
        ]
      },
      postDialogue: {
        him: [
          { speaker: 'her', text: 'Okay, okay—7/11 OR 9/11, both dates are my favorite chapters with you.' },
          { speaker: 'him', text: 'Lore preserved! Trophy #1 unlocked!' }
        ],
        her: [
          { speaker: 'him', text: 'Alright, you win the calendar debate... this round! Still celebrating both dates!' },
          { speaker: 'her', text: 'Double anniversary snacks—deal! Trophy #1 unlocked!' }
        ]
      },
      memoryCard: {
        id: 'mem-1',
        stageLabel: 'STAGE 1 TROPHY',
        title: 'THE 7/11 & 9/11 LORE',
        dateTag: '7/11 START · 9/11 ANNIVERSARY',
        description: 'Started on 7/11, officially celebrated on 9/11. A timeline glitch that turned into our favorite story.',
        quote: '"Don\'t question the lore, just fight—and keep celebrating both!"'
      }
    },
    {
      id: 'stage-2',
      number: 2,
      title: 'THE HIGHLIGHT REEL',
      location: 'FAVORITE HANGOUT PIER',
      theme: 'highlight_reel',
      aiAggression: 0.52,
      roundsToWin: 2,
      dropKeepsakes: true,
      isBoss: false,
      isFinale: false,
      keepsakesPool: ['BOBA CUP', 'MOVIE TICKET', 'POLAROID', 'PLUSHIE', 'COFFEE CUP'],
      vsQuote: {
        him: '"Land combos to drop our favorite keepsakes—collect \'em all!"',
        her: '"Every combo drops a memory keepsake—winner gets extra boba!"'
      },
      preDialogue: {
        him: [
          { speaker: 'him', text: 'All our favorite hangouts, late-night snacks, and trips packed into one stage!' },
          { speaker: 'her', text: 'Watch out! Land a 2-hit combo and see which keepsake drops onto the pier!' }
        ],
        her: [
          { speaker: 'her', text: 'Remember all those random trips and midnight food runs? Welcome to the Highlight Reel!' },
          { speaker: 'him', text: 'Catch me grabbing every keepsake drop mid-combo!' }
        ]
      },
      postDialogue: {
        him: [
          { speaker: 'her', text: 'Best highlight reel ever—and we haven\'t even hit the best adventures yet!' },
          { speaker: 'him', text: 'Every trip with you is S-tier. Trophy #2 unlocked!' }
        ],
        her: [
          { speaker: 'him', text: 'Look at all those keepsakes we collected! Ready for the boss stage?' },
          { speaker: 'her', text: 'Always! Trophy #2 unlocked!' }
        ]
      },
      memoryCard: {
        id: 'mem-2',
        stageLabel: 'STAGE 2 TROPHY',
        title: 'THE HIGHLIGHT REEL',
        dateTag: 'TRIPS & HANGOUTS',
        description: 'Midnight snacks, spontaneous walks, saved ticket stubs, and turning ordinary days into core memories.',
        quote: '"Every ordinary day feels like a bonus stage with you."'
      }
    },
    {
      id: 'stage-3',
      number: 3,
      title: 'THE INSIDE JOKE BOSS',
      location: 'NEON LOUNGE BOSS ARENA',
      theme: 'boss_arena',
      aiAggression: 0.68,
      roundsToWin: 2,
      dropKeepsakes: false,
      isBoss: true,
      isFinale: false,
      bossTitle: 'CEO OF INSIDE JOKES',
      bossQuote: '"NOBODY ESCAPES MY UNDEFEATED SARCASM COMBO!!"',
      vsQuote: {
        him: '"Warning: Boss Challenger incoming—\'The Inside Joke Boss\'!"',
        her: '"Time to dethrone the self-proclaimed \'Inside Joke Boss\'!"'
      },
      preDialogue: {
        him: [
          { speaker: 'her', text: 'CHALLENGER APPROACHING! You really think you can out-joke the Boss of Inside Jokes?!' },
          { speaker: 'him', text: 'Half of our vocabulary makes zero sense to anyone else—let\'s settle who started it!' }
        ],
        her: [
          { speaker: 'him', text: 'WELCOME TO THE BOSS ROUND! Name three inside jokes without laughing—I dare you!' },
          { speaker: 'her', text: 'Easy! Watch my Heart Hadouken wipe that smirk off your boss health bar!' }
        ]
      },
      postDialogue: {
        him: [
          { speaker: 'her', text: 'Okay, okay—boss defeated! I\'ll admit your comeback timing was legendary.' },
          { speaker: 'him', text: 'Co-op inside jokes: undefeated forever. Trophy #3 unlocked!' }
        ],
        her: [
          { speaker: 'him', text: 'Boss KO\'d! You officially hold the crown for best terrible puns.' },
          { speaker: 'her', text: 'Finally, recognition! Onward to the rooftop! Trophy #3 unlocked!' }
        ]
      },
      memoryCard: {
        id: 'mem-3',
        stageLabel: 'STAGE 3 TROPHY',
        title: 'THE INSIDE JOKE BOSS',
        dateTag: 'BOSS STAGE CLEAR',
        description: 'Laughing till our ribs hurt over weird voices, nicknames, and jokes nobody else would ever understand.',
        quote: '"Our weirdness level is permanently set to MAX."'
      }
    },
    {
      id: 'stage-4',
      number: 4,
      title: 'THE PEACE OFFERING',
      location: 'RAINY ROOFTOP FINALE',
      theme: 'rainy_rooftop',
      aiAggression: 0.74,
      roundsToWin: 2,
      dropKeepsakes: false,
      isBoss: false,
      isFinale: true,
      vsQuote: {
        him: '"No storm lasts forever—I\'m right here with flowers, iced coffee, and all my heart."',
        her: '"Through any storm, I built this world to choose your happiness every single day."'
      },
      preDialogue: {
        him: [
          { speaker: 'her', text: 'I know things got stormy and I\'m truly sorry for any hurt I caused. Let\'s clear these clouds together.' },
          { speaker: 'him', text: 'Bring your best heart combo—I\'m listening and right here on your team.' }
        ],
        her: [
          { speaker: 'her', text: 'I built this whole world for your happiness—to clear the rain and show you every side of my love for you.' },
          { speaker: 'him', text: 'Show me everything you\'ve got—then let\'s see those stars come out.' }
        ]
      },
      postDialogue: {
        him: [
          { speaker: 'her', text: 'Look up—the rain stopped and the stars came out! Here—pixel flowers, your favorite iced coffee, and a peace offering from me to you.' }
        ],
        her: [
          { speaker: 'her', text: 'The sky cleared! Here—flowers, iced coffee, and my whole heart. Thank you for always being my Player 2.' }
        ]
      },
      memoryCard: {
        id: 'mem-4',
        stageLabel: 'FINALE TROPHY',
        title: 'THE PEACE OFFERING',
        dateTag: 'STAGE 4 · CO-OP FOR LIFE',
        description: 'HER peace offering to HIM: pixel flowers, iced coffee, a starry sky after the rain, and a promise to always protect each other\'s happiness.',
        quote: '"PLAYER 1 & PLAYER 2: CO-OP FOR LIFE"'
      }
    }
  ],

  // 3. FINALE "CONTINUE? 9... 8..." APOLOGY LETTER & GIFT (HER -> HIM, Edit anytime!)
  APOLOGY_LETTER_AND_GIFT: {
    heading: 'FOR YOU — A PEACE OFFERING FROM ME',
    letter:
      "I'm truly sorry for any hurt or distress I've caused you. In pursuit of your happiness, I made this entire arcade world so you can always see how deeply I care about our story—from the 7/11 & 9/11 lore, to every inside joke, to every single day ahead. Here are pixel flowers, an iced coffee, and all my love.",
    giftTitle: '★ HER GIFT TO HIM · REDEEMABLE ANYTIME ★',
    giftDescription:
      '1x Coffee & Date Night on me + your favorite meal + unlimited patience and hugs ♥',
    finaleBanner: 'PLAYER 1 & PLAYER 2: CO-OP FOR LIFE'
  },

  // 4. SECRET 6-BUTTON CHEAT CODE HIDDEN LOVE NOTE (Up, Up, Down, Down, U, J)
  SECRET_CHEAT_LOVE_NOTE: {
    title: 'SECRET 6-BUTTON LOVE NOTE UNLOCKED!',
    message:
      'Psst—you found the secret arcade code! Just wanted to remind you that out of every player in the world, you will ALWAYS be my #1 co-op partner. I love you more than yesterday and less than tomorrow ♥ (+250 Co-Op XP)'
  },

  // 5. PIXEL MOOD ICONS FOR DAILY UPDATE BOARD
  MOOD_ICONS: [
    { id: 'in_love', label: 'IN LOVE', color: '#FF4D79' },
    { id: 'happy', label: 'HAPPY', color: '#FFD13B' },
    { id: 'cozy', label: 'COZY', color: '#F08A5D' },
    { id: 'miss_u', label: 'MISS U', color: '#38E8FF' },
    { id: 'hungry', label: 'HUNGRY', color: '#38e57c' },
    { id: 'sleepy', label: 'SLEEPY', color: '#a29bfe' },
    { id: 'hyped', label: 'HYPED', color: '#E62E45' },
    { id: 'sorry', label: 'PEACE?', color: '#f8a5c2' }
  ],

  // 6. RANDOM DATE IDEAS POOL
  DEFAULT_DATE_IDEAS: [
    { id: 'd1', category: 'Cozy', title: 'Sunset Blanket Fort & Hot Cocoa', desc: 'Build a pillow-and-fairy-lights fort and watch our favorite comfort movie.' },
    { id: 'd2', category: 'Cozy', title: 'Rainy Cafe Reading & Pastry Date', desc: 'Share two warm drinks, sit by the window, and swap book/music picks.' },
    { id: 'd3', category: 'Cozy', title: 'Golden Hour Stargazing Picnic', desc: 'Pack snacks, bring a speaker with chill lo-fi, and spot constellations.' },
    { id: 'd4', category: 'Cozy', title: 'Candlelit Vinyl / Playlist Night', desc: 'Turn off bright lights, make a 10-song playlist for each other, and slow dance.' },
    { id: 'd5', category: 'Foodie', title: 'Midnight Ramen & Boba Run', desc: 'Hunt down the coziest late-night noodle spot and rate every topping.' },
    { id: 'd6', category: 'Foodie', title: 'DIY Homemade Pizza Battle', desc: 'Each person crafts a custom personal pizza—taste-test and crown a champion.' },
    { id: 'd7', category: 'Foodie', title: 'Street Taco & Ice Cream Crawl', desc: 'Pick 3 local spots in one evening and share one dish at every stop.' },
    { id: 'd8', category: 'Foodie', title: 'Sunday Pancake & Coffee Lab', desc: 'Flip pixel-shaped pancakes and invent ridiculous signature iced lattes.' },
    { id: 'd9', category: 'Adventure', title: '7/11 Snack Run + Rooftop Walk', desc: 'Grab crazy convenience store snacks in honor of our 7/11 lore and catch sunset.' },
    { id: 'd10', category: 'Adventure', title: 'Retro Arcade Token Showdown', desc: 'Hit a local arcade, play co-op beat-em-ups, and win a prize for each other.' },
    { id: 'd11', category: 'Adventure', title: 'Mystery Neighborhood Photo Walk', desc: 'Take candid photos of each other in a part of town we never explore.' },
    { id: 'd12', category: 'Adventure', title: 'Sunrise Lookout & Bakery Mission', desc: 'Wake up early once, catch the sunrise, and reward ourselves with fresh croissants.' },
    { id: 'd13', category: 'Stay-In', title: '2-Player Co-Op Game Marathon', desc: 'Pick a classic couch co-op game with snacks on deck—no rage-quitting allowed!' },
    { id: 'd14', category: 'Stay-In', title: 'Spa Masks & Back-Rub Championship', desc: 'Sheet masks, soothing music, and 15-minute shoulder massages each.' },
    { id: 'd15', category: 'Stay-In', title: 'Blind Taste-Test Snack Challenge', desc: 'Buy 6 weird snacks/sodas, blindfold each other, and guess the flavors.' },
    { id: 'd16', category: 'Stay-In', title: 'PowerPoint Night: Silly Presentations', desc: 'Make a 5-slide deck on a hilarious topic ("Our 7/11 vs 9/11 Lore", "Why u are cute").' }
  ]
};
