/* ==========================================================================
   STORY-CONFIG.JS — Customize Names, Appearances, Dialogue, Dates & Gifts!
   ==========================================================================
   Everything personal lives right here so you can edit text anytime without
   touching any game engine or rendering code.
   ========================================================================== */

window.STORY_CONFIG = {
  // 0A. OPENING APPRECIATION PROLOGUE (First screen on load — Edit anytime!)
  OPENING_PROLOGUE: {
    seal: '♥ FROM YOUR KIDDO ♥',
    title: 'FOR YOU.WHAT MY HEART SEES',
    body:
      "My eyes notice the easy things. The way you walk into a room, the way you smile, the way you always look like you belong at the top. My heart is the one that actually appreciates them. Every quiet effort, every steady moment, every little way you care. I built this world to hold onto what my eyes see and what my heart never wants to stop noticing.",
    buttonText: 'PRESS START / ENTER OUR WORLD →'
  },

  // 0. DATES & MILESTONE MARQUEE SETTINGS
  // Official dating start & anniversary date: September 11 (9/11)
  DATING_START_DATE: '2024-09-11',
  ANNIVERSARY_MONTH_DAY: '09-11',
  ANNIVERSARY_LABEL: '9/11 OFFICIAL ANNIVERSARY',
  COUPLE_TAGLINE: 'OFFICIAL DATE 9/11 · CO-OP FOREVER',

  // 1. FIGHTERS ("BOODY" & "KIDDO") — Customize names, colors, stats & taunts!
  CHARACTERS: {
    him: {
      id: 'him',
      label: 'BOODY',
      displayName: 'BOODY',
      title: 'THE VIKING PROTECTOR',
      style: 'SHOTOKAN HUG STYLE',
      bio: 'Quick to react, loving and caring. Never enters a room without being the best in it.',
      hadoukenName: 'FIREBALL',
      superName: 'SHINKU FIREBALL',
      taunts: [
        '"Check the 9/11 receipt!!"',
        '"It\'s 9/11 canon, look it up!"',
        '"Wait, did u eat yet?"',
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
      label: 'KIDDO',
      displayName: 'KIDDO',
      title: 'THE SPARK STRIKER',
      style: 'ICED COFFEE ACROBATICS',
      bio: 'Never misses a day without going on an emotional rollercoaster. Lightning fast combos, never without her iced drink, and could never live without her Boody.',
      hadoukenName: 'KAMEHAMEHA',
      superName: 'CYAN KAMEHAMEHA',
      taunts: [
        '"9/11 official canon ♥"',
        '"Sipping iced coffee mid combo!"',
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
        her: '"Started on 7/11, anniversary on 9/11. Don\'t question the lore, just fight!"'
      },
      preDialogue: {
        him: [
          { speaker: 'her', text: 'Hold on, before we start: why DID we start dating on 7/11 and make 9/11 our anniversary?!' },
          { speaker: 'him', text: 'Look, the timeline got patched in Season 2! 7/11 was the spark, 9/11 is the official lore!' },
          { speaker: 'her', text: 'Haha, fair enough! Don\'t question the lore, just fight!' }
        ],
        her: [
          { speaker: 'him', text: 'Wait, check the neon sign behind us! Why does it keep glitching between 7/11 and 9/11?!' },
          { speaker: 'her', text: 'Because we started dating on 7/11, celebrate our anniversary on 9/11, and our timeline refuses to be normal!' },
          { speaker: 'him', text: 'Don\'t question the lore, just fight!' }
        ]
      },
      postDialogue: {
        him: [
          { speaker: 'her', text: 'Okay, okay, 7/11 OR 9/11, both dates are my favorite chapters with you.' },
          { speaker: 'him', text: 'Lore preserved! Trophy #1 unlocked!' }
        ],
        her: [
          { speaker: 'him', text: 'Alright, you win the calendar debate... this round! Still celebrating both dates!' },
          { speaker: 'her', text: 'Double anniversary snacks, deal! Trophy #1 unlocked!' }
        ]
      },
      memoryCard: {
        id: 'mem-1',
        stageLabel: 'STAGE 1 TROPHY',
        title: 'THE 7/11 & 9/11 LORE',
        dateTag: '7/11 START · 9/11 ANNIVERSARY',
        description: 'Started on 7/11, officially celebrated on 9/11. A timeline glitch that turned into our favorite story.',
        quote: '"Don\'t question the lore, just fight, and keep celebrating both!"'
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
        him: '"Land combos to drop our favorite keepsakes and collect \'em all!"',
        her: '"Every combo drops a memory keepsake, and the winner gets extra boba!"'
      },
      preDialogue: {
        him: [
          { speaker: 'him', text: 'All our favorite hangouts, late night snacks, and trips packed into one stage!' },
          { speaker: 'her', text: 'Watch out! Land a 2 hit combo and see which keepsake drops onto the pier!' }
        ],
        her: [
          { speaker: 'her', text: 'Remember all those random trips and midnight food runs? Welcome to the Highlight Reel!' },
          { speaker: 'him', text: 'Catch me grabbing every keepsake drop mid combo!' }
        ]
      },
      postDialogue: {
        him: [
          { speaker: 'her', text: 'Best highlight reel ever, and we haven\'t even hit the best adventures yet!' },
          { speaker: 'him', text: 'Every trip with you is S tier. Trophy #2 unlocked!' }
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
        him: '"Warning: Boss Challenger incoming, \'The Inside Joke Boss\'!"',
        her: '"Time to dethrone the self proclaimed \'Inside Joke Boss\'!"'
      },
      preDialogue: {
        him: [
          { speaker: 'her', text: 'CHALLENGER APPROACHING! You really think you can beat the Boss of Inside Jokes?!' },
          { speaker: 'him', text: 'Half of our vocabulary makes zero sense to anyone else. Let\'s settle who started it!' }
        ],
        her: [
          { speaker: 'him', text: 'WELCOME TO THE BOSS ROUND! Name three inside jokes without laughing, I dare you!' },
          { speaker: 'her', text: 'Easy! Watch my Heart Hadouken wipe that smirk off your boss health bar!' }
        ]
      },
      postDialogue: {
        him: [
          { speaker: 'her', text: 'Okay, okay, boss defeated! I\'ll admit your comeback timing was legendary.' },
          { speaker: 'him', text: 'Our inside jokes are undefeated forever. Trophy #3 unlocked!' }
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
      title: 'ALWAYS IN YOUR CORNER',
      location: 'STARRY ROOFTOP FINALE',
      theme: 'rainy_rooftop',
      aiAggression: 0.74,
      roundsToWin: 2,
      dropKeepsakes: false,
      isBoss: false,
      isFinale: true,
      vsQuote: {
        him: '"No matter what the day brings, I\'m always in your corner with flowers, iced coffee, and all my heart."',
        her: '"I built this world to hold onto what my eyes see and what my heart appreciates in you every day."'
      },
      preDialogue: {
        him: [
          { speaker: 'her', text: 'Every quiet effort, every steady moment—my heart sees all of it. Ready for our rooftop finale?' },
          { speaker: 'him', text: 'Bring your best heart combo. Always in your corner, always on your team.' }
        ],
        her: [
          { speaker: 'her', text: 'I built this whole world to celebrate what my eyes see and what my heart never wants to stop noticing in you.' },
          { speaker: 'him', text: 'Show me everything you\'ve got, then let\'s watch those stars come out together.' }
        ]
      },
      postDialogue: {
        him: [
          { speaker: 'her', text: 'Look up, the stars came out! Here are pixel flowers, your favorite iced coffee, and everything my heart appreciates in you.' }
        ],
        her: [
          { speaker: 'her', text: 'The sky lit up with stars! Here are flowers, iced coffee, and my whole heart. Thank you for always being my partner, Boody.' }
        ]
      },
      memoryCard: {
        id: 'mem-4',
        stageLabel: 'FINALE TROPHY',
        title: 'ALWAYS IN YOUR CORNER',
        dateTag: 'STAGE 4 · CO-OP FOR LIFE',
        description: 'Pixel flowers, iced coffee, a starry rooftop sky, and celebrating every quiet effort and steady moment together.',
        quote: '"BOODY & KIDDO: CO-OP FOR LIFE"'
      }
    }
  ],

  // 3. FINALE "CONTINUE? 9... 8..." APPRECIATION LETTER & GIFT (KIDDO -> BOODY, Edit anytime!)
  APPRECIATION_LETTER_AND_GIFT: {
    heading: 'WHAT MY HEART SEES · FOR BOODY',
    letter:
      "Every quiet effort, every steady moment, every little way you care—my heart notices and appreciates all of it. I made this entire arcade world to hold onto our story, from our 9/11 chapter to every inside joke and every single day ahead. Here are pixel flowers, an iced coffee, and all my love.",
    giftTitle: '★ KIDDO\'S GIFT TO BOODY · REDEEMABLE ANYTIME ★',
    giftDescription:
      '1x Coffee & Date Night on me + your favorite meal + unlimited cheering and hugs ♥',
    finaleBanner: 'BOODY & KIDDO: CO-OP FOR LIFE'
  },

  // 3B. VITAL SAFETY DISCLAIMER (Shown before entering 6-button SF2 Fight Mode)
  SAFETY_DISCLAIMER: {
    title: 'ARCADE SAFETY NOTICE',
    body:
      'Friendly Reminder: This 16 bit Street Fighter II combat mode is purely a playful, lighthearted arcade game and does NOT represent anything in real life. Every match ends with a mandatory virtual kiss for the loser ♥'
  },

  // 3C. QUOTABLE MARQUEE (Daily quotes & reflections shown on the Arcade Hub)
  DAILY_QUOTES: [
    '“What the eyes see, the heart remembers and mine keeps choosing you.”',
    '“We worry too much till we see how small the bubble is from the outside.”',
    '“Every level in this world is built to hold onto what my heart appreciates in you.”',
    '“Official since 9/11. Our story stays undefeated.”',
    '“No matter how many rounds life throws at us, it’s always Boody & Kiddo.”',
    '“Even under a quiet night sky, our rooftop always lights up with stars.”',
    '“One iced coffee, one smile, and a lifetime of adventures together.”'
  ],

  // 3F. "THINGS I LOVED & NOTICED TODAY" SEED ENTRIES (Uncomment & swap in real ones anytime!)
  // Format: { id: 'seed-loved-1', player: 'her' | 'him', date: 'YYYY-MM-DD', text: '...' }
  LOVED_NOTICED_SEEDS: [
    /*
    // Placeholder 1 — Swap with a real thing you noticed & loved today:
    {
      id: 'seed-loved-1',
      player: 'her',
      date: '2026-12-26',
      text: 'The steady, calm way you walked into the room and made everything feel lighter.'
    },
    // Placeholder 2 — Swap with a quiet effort or thoughtful detail you appreciated:
    {
      id: 'seed-loved-2',
      player: 'her',
      date: '2026-12-25',
      text: 'Every little check-in you sent even while juggling a super busy day.'
    },
    // Placeholder 3 — Swap with a favorite moment from Boody or Kiddo:
    {
      id: 'seed-loved-3',
      player: 'him',
      date: '2026-12-24',
      text: 'The way your smile shows up the exact second you take the first sip of iced coffee.'
    }
    */
  ],

  // 3G. "TODAY'S AUDIO TRACK" RETRO JUKEBOX (Update your daily songs anytime!)
  // - audioUrl: local .mp3 (e.g. './audio/song.mp3') or direct audio URL.
  //             Leave empty ('') to play the built-in 16-bit synthPreset.
  // - synthPreset: 'beethoven9' | 'clair_de_lune' | 'gymnopedie1' | 'starlight_coop'
  // - externalLink: optional Spotify / YouTube / SoundCloud URL for fallback button.
  // - bpm: tempo used to sync playback & Kiddo + Boody's pixel dance bounce.
  TODAYS_AUDIO_TRACK: {
    title: 'SYMPHONY NO. 9 · ODE TO JOY',
    artist: 'LUDWIG VAN BEETHOVEN',
    note: 'A joyful classic while we celebrate every quiet effort and bright moment together.',
    audioUrl: '',
    externalLink: '',
    synthPreset: 'beethoven9',
    bpm: 116
  },

  AUDIO_JUKEBOX_TRACKS: [
    {
      title: 'SYMPHONY NO. 9 · ODE TO JOY',
      artist: 'LUDWIG VAN BEETHOVEN',
      note: 'A joyful classic while we celebrate every quiet effort and bright moment together.',
      audioUrl: '',
      externalLink: '',
      synthPreset: 'beethoven9',
      bpm: 116
    },
    {
      title: 'CLAIR DE LUNE (16-BIT NIGHT)',
      artist: 'CLAUDE DEBUSSY',
      note: 'Soft moonlight, slow sway, and quiet late-night talks under the skyline.',
      audioUrl: '',
      externalLink: '',
      synthPreset: 'clair_de_lune',
      bpm: 82
    },
    {
      title: 'GYMNOPÉDIE NO. 1 (PIXEL LO-FI)',
      artist: 'ERIK SATIE',
      note: 'Warm cozy cafe soundtrack for iced coffee sips and steady moments.',
      audioUrl: '',
      externalLink: '',
      synthPreset: 'gymnopedie1',
      bpm: 88
    },
    {
      title: 'STARLIGHT CO-OP (ARCADE MIX)',
      artist: 'SKYLINE 911 · ORIGINAL',
      note: 'Upbeat 16-bit chiptune groove for our favorite co-op adventures.',
      audioUrl: '',
      externalLink: '',
      synthPreset: 'starlight_coop',
      bpm: 112
    }
  ],

  // 3D. 4-ACT WALKABLE STORYLINE MODE (Chronological Interactive Story)
  STORY_ACTS: [
    {
      id: 'act-1',
      actNumber: 1,
      title: 'ACT I: THE TEAM DYNAMIC',
      dateStamp: 'END OF FIRST YEAR',
      location: 'UNIVERSITY CAMPUS',
      theme: 'campus',
      trophyId: 'act-mem-1',
      trophyTitle: 'CAMPUS BEGINNINGS',
      objective: {
        him: 'Walk around campus, check the Team Board, and talk to Kiddo near the quad.',
        her: 'Explore the university campus and walk over to Boody, the Team President.'
      },
      introBanner: {
        him: 'University Campus · End of First Year. You are the Team President wrapping up club duties.',
        her: 'University Campus · End of First Year. You are a Team Member crossing the campus quad.'
      },
      hotspots: [
        {
          id: 'board',
          label: 'TEAM BOARD',
          x: 155,
          y: 162,
          radius: 44,
          dialogue: {
            him: [
              { speaker: 'narrator', text: 'UNIVERSITY TEAM ROSTER: PRESIDENT BOODY · TEAM MEMBER KIDDO.' },
              { speaker: 'him', expr: 'normal', text: 'Being Team President kept me busy all year, but Kiddo always brought the brightest spark to every meeting.' }
            ],
            her: [
              { speaker: 'narrator', text: 'UNIVERSITY TEAM ROSTER: PRESIDENT BOODY · TEAM MEMBER KIDDO.' },
              { speaker: 'her', expr: 'happy', text: 'Boody led the whole team with so much calm and care. Best Team President we could have asked for.' }
            ]
          }
        },
        {
          id: 'teammate',
          label: 'TEAMMATE',
          x: 295,
          y: 268,
          radius: 44,
          dialogue: {
            him: [
              { speaker: 'npc', name: 'TEAMMATE', text: 'Great semester, Prez! Everyone\'s heading into summer break, so make sure you actually rest!' }
            ],
            her: [
              { speaker: 'npc', name: 'TEAMMATE', text: 'Our Team President is still over there finishing notes before summer break!' }
            ]
          }
        }
      ],
      mainTrigger: {
        id: 'partner-act1',
        label: 'TALK TO PARTNER',
        x: 492,
        y: 210,
        radius: 52,
        dialogue: {
          him: [
            { speaker: 'her', expr: 'happy', text: 'Hey Team President! Still finishing end of year club forms while everyone else already left?' },
            { speaker: 'him', expr: 'normal', text: 'Just tying up loose ends! Honestly, having you as a team member made this whole first year way more fun.' },
            { speaker: 'her', expr: 'happy', text: 'A compliment from the Team President?! Careful, I might actually text you over summer!' },
            { speaker: 'him', expr: 'normal', text: 'Have an awesome summer break... Little did I know what my phone had coming.' }
          ],
          her: [
            { speaker: 'him', expr: 'normal', text: 'Hey! Thanks for everything you helped with this year, best team member on campus.' },
            { speaker: 'her', expr: 'happy', text: 'Anytime, Mr. President! You made our whole first year feel like home.' },
            { speaker: 'him', expr: 'normal', text: 'Enjoy summer break, and don\'t be a stranger before next term!' },
            { speaker: 'her', expr: 'blush', text: 'End of first year... Why do I already want to find an excuse to text him this summer?' }
          ]
        }
      }
    },
    {
      id: 'act-2',
      actNumber: 2,
      title: 'ACT II: THE "HI BESTIE" SPARK',
      dateStamp: 'SUMMER BREAK',
      location: 'SUNNY SUMMER BOARDWALK',
      theme: 'summer',
      trophyId: 'act-mem-2',
      trophyTitle: 'HI BESTIE SPARK',
      objective: {
        him: 'Walk to the glowing Phone Notification spot to check the incoming summer text!',
        her: 'Walk to the Summer Pier spot to send "Hi bestie" to the Team President!'
      },
      introBanner: {
        him: 'Summer Break. A quiet sunny afternoon, until your phone suddenly buzzes.',
        her: 'Summer Break. You miss talking to Boody. Time to send the boldest casual text.'
      },
      hotspots: [
        {
          id: 'icecream',
          label: 'ICED COFFEE CART',
          x: 150,
          y: 204,
          radius: 44,
          dialogue: {
            him: [
              { speaker: 'him', expr: 'normal', text: 'Summer sun is out. Wonder what the campus crew is up to...' }
            ],
            her: [
              { speaker: 'her', expr: 'happy', text: 'Got my iced coffee ready. Deep breath, time to walk over and hit send!' }
            ]
          }
        }
      ],
      mainTrigger: {
        id: 'summer-spark',
        label: 'PHONE CUTSCENE',
        x: 470,
        y: 215,
        radius: 54,
        cutsceneType: 'hi_bestie_montage',
        dialoguePre: {
          him: [
            { speaker: 'narrator', text: 'DING! NEW TEXT MESSAGE FROM KIDDO...' },
            { speaker: 'her', expr: 'texting', bubble: 'Hi bestie', text: '"Hi bestie"' },
            { speaker: 'him', expr: 'confused', bubble: 'What do you mean bestie?', text: '"What do you mean bestie?"' },
            { speaker: 'him', expr: 'confused', text: 'Wait... since when are we "bestie"?! Why is my brain spinning over two words?!' },
            { speaker: 'her', expr: 'happy', text: 'Haha! Just rolling with it! So... what are you up to today, bestie?' }
          ],
          her: [
            { speaker: 'narrator', text: 'YOU TYPE OUT TWO LITTLE WORDS AND HIT SEND...' },
            { speaker: 'her', expr: 'texting', bubble: 'Hi bestie', text: '"Hi bestie"' },
            { speaker: 'him', expr: 'confused', bubble: 'What do you mean bestie?', text: '"What do you mean bestie?"' },
            { speaker: 'her', expr: 'happy', text: 'Boody is SO confused and weirded out right now. It actually worked!!' },
            { speaker: 'him', expr: 'normal', text: 'Okay fine, "bestie". Tell me everything about your summer.' }
          ]
        },
        montage: [
          { day: 'DAY 1', tag: '2 WEEKS OF DAILY TEXTING', himText: 'Still calling me bestie huh?', herText: 'Locked in forever now!' },
          { day: 'DAY 5', tag: 'LATE NIGHT CHATS', himText: 'Wait it\'s 2 AM already?!', herText: 'Time flies with u!' },
          { day: 'DAY 10', tag: 'EVERY SINGLE DAY', himText: 'Good morning! Iced coffee?', herText: 'Always checking in first ♥' },
          { day: 'DAY 14', tag: 'RETURN TO UNIVERSITY', himText: 'Back on campus, saved u a seat!', herText: 'Ultra close best friends!' }
        ],
        dialoguePost: {
          him: [
            { speaker: 'narrator', text: 'TWO WEEKS LATER · RETURNING TO UNIVERSITY AS ULTRA CLOSE FRIENDS.' },
            { speaker: 'him', expr: 'happy', text: 'Two straight weeks of daily texting turned into walking back onto campus as ultra close friends.' }
          ],
          her: [
            { speaker: 'narrator', text: 'TWO WEEKS LATER · RETURNING TO UNIVERSITY AS ULTRA CLOSE FRIENDS.' },
            { speaker: 'her', expr: 'happy', text: 'Returning to university together, nobody in the world feels closer than us.' }
          ]
        }
      }
    },
    {
      id: 'act-3',
      actNumber: 3,
      title: 'ACT III: THE VENOM MOVIE NIGHT',
      dateStamp: 'NOVEMBER 7, 2024',
      location: 'CINEMA TO NIGHT BUS / BEDROOM',
      theme: 'cinema',
      trophyId: 'act-mem-3',
      trophyTitle: 'NOV 7 · VENOM NIGHT',
      objective: {
        him: 'Talk outside the Venom cinema, then walk to the Night Bus / Home stop!',
        her: 'Chat about Venom outside the cinema, then head to the Night Bus / Bedtime reflection.'
      },
      introBanner: {
        him: 'November 7, 2024 · Stepping outside the cinema after watching Marvel\'s Venom!',
        her: 'November 7, 2024 · Fresh out of the theater after laughing through Venom.'
      },
      hotspots: [
        {
          id: 'poster',
          label: 'VENOM POSTER',
          x: 165,
          y: 165,
          radius: 44,
          dialogue: {
            him: [
              { speaker: 'narrator', text: 'NOVEMBER 7, 2024 · MARVEL\'S "VENOM" STARRING TOM HARDY.' },
              { speaker: 'him', expr: 'happy', text: 'Tom Hardy arguing with Venom had Kiddo laughing the entire runtime.' }
            ],
            her: [
              { speaker: 'narrator', text: 'NOVEMBER 7, 2024 · MARVEL\'S "VENOM" STARRING TOM HARDY.' },
              { speaker: 'her', expr: 'happy', text: 'Honestly, watching Venom with Boody made every silly scene ten times funnier.' }
            ]
          }
        }
      ],
      mainTrigger: {
        id: 'cinema-chat',
        label: 'DISCUSS VENOM',
        x: 335,
        y: 225,
        radius: 48,
        requiresSecondStep: true,
        dialogue: {
          him: [
            { speaker: 'him', expr: 'happy', text: 'November 7, 2024: officially a legendary movie night! Marvel\'s Venom was wild.' },
            { speaker: 'her', expr: 'happy', text: 'Tom Hardy was hilarious, and sharing popcorn with you made the whole night fly by.' },
            { speaker: 'him', expr: 'happy', text: 'Head right toward the bus stop. Get home safe and text me when you\'re in bed!' }
          ],
          her: [
            { speaker: 'her', expr: 'happy', text: 'I\'m still laughing at Venom! Best movie night of the semester.' },
            { speaker: 'him', expr: 'happy', text: 'Anytime! Catch the bus safely and text me once you\'re home.' },
            { speaker: 'her', expr: 'blush', text: 'Okay... heading onto the night bus now.' }
          ]
        }
      },
      walkHomeTrigger: {
        id: 'bus-bed-monologue',
        label: 'NIGHT BUS / HOME',
        x: 556,
        y: 230,
        radius: 50,
        cutsceneType: 'bus_bed_monologue',
        dialogue: {
          him: [
            { speaker: 'narrator', text: 'LATER THAT NIGHT · ON THE BUS & STARING AT THE CEILING IN BED (NOV 7, 2024).' },
            { speaker: 'her-thought', expr: 'blush', text: '[KIDDO\'S INNER MONOLOGUE]: "Sitting by the bus window watching the streetlights blur... why am I still smiling about tonight?"' },
            { speaker: 'her-thought', expr: 'blush', text: '[KIDDO\'S INNER MONOLOGUE]: "I\'ve fallen for Boody, way deeper than just being friends. From Team President, to \'Hi bestie\', to tonight..."' },
            { speaker: 'her-thought', expr: 'determined', text: '[KIDDO\'S INNER MONOLOGUE]: "I refuse to lose Boody. Not ever."' }
          ],
          her: [
            { speaker: 'narrator', text: 'ON THE NIGHT BUS & LYING AWAKE IN BED · NOVEMBER 7, 2024.' },
            { speaker: 'her-thought', expr: 'blush', text: '[KIDDO\'S INNER MONOLOGUE]: "Watching the city lights pass from the bus window, my heart won\'t calm down after tonight..."' },
            { speaker: 'her-thought', expr: 'blush', text: '[KIDDO\'S INNER MONOLOGUE]: "I\'m wide awake in bed realizing the truth: I have deep, undeniable feelings for Boody."' },
            { speaker: 'her-thought', expr: 'determined', text: '[KIDDO\'S INNER MONOLOGUE]: "Whatever it takes, I refuse to lose Boody."' }
          ]
        }
      }
    },
    {
      id: 'act-4',
      actNumber: 4,
      title: 'ACT IV: THE CONFESSION',
      dateStamp: 'THE CALL & GIFT',
      location: 'MOONLIT CALL SPOT',
      theme: 'overlook',
      trophyId: 'act-mem-4',
      trophyTitle: 'THE CONFESSION & GIFT',
      objective: {
        him: 'Walk to the glowing ♥ Phone Call spot on the overlook to hear Kiddo\'s confession!',
        her: 'Walk to the glowing ♥ Phone Call spot to finally tell Boody everything over call.'
      },
      introBanner: {
        him: 'Your phone is ringing under the night sky. Walk to the glowing ♥ spot to answer Kiddo\'s call.',
        her: 'Hands shaking with your phone in hand... Walk to the glowing ♥ spot to call Boody.'
      },
      hotspots: [
        {
          id: 'lantern',
          label: 'MEMORY LANTERN',
          x: 225,
          y: 215,
          radius: 44,
          dialogue: {
            him: [
              { speaker: 'him', expr: 'normal', text: 'From Year 1 team duties, to "Hi bestie", to Venom on Nov 7... everything led to this call.' }
            ],
            her: [
              { speaker: 'her', expr: 'crying', text: 'I can\'t hold it inside anymore... even if my voice shakes, I have to tell Boody on this call.' }
            ]
          }
        }
      ],
      mainTrigger: {
        id: 'confession-spot',
        label: '♥ ANSWER CALL',
        x: 505,
        y: 205,
        radius: 56,
        isFinale: true,
        dialogue: {
          him: [
            { speaker: 'narrator', text: 'ON THE CALL · KIDDO\'S VOICE IS FULL OF EMOTION...' },
            { speaker: 'her', expr: 'crying', bubble: '*emotional call*', text: '(Through happy tears) "Boody, I just had to call you tonight... ever since Venom night, I realized how much you mean to me."' },
            { speaker: 'her', expr: 'crying', text: '"I\'m deeply in love with you. From the moment I sent \'Hi bestie\', I just wanted to be close to you forever."' },
            { speaker: 'him', expr: 'blush', text: '"Hey Kiddo, don\'t cry. You\'ve always got me. I\'ve been falling for you the whole time too."' },
            { speaker: 'her', expr: 'offer_gift', text: '"Then here is my gift to you, Boody: pixel flowers, your favorite iced coffee, and a whole world built for what my heart sees in you!"' },
            { speaker: 'narrator', text: '★ BOODY & KIDDO: CO-OP FOR LIFE ★' }
          ],
          her: [
            { speaker: 'narrator', text: 'ON THE CALL · HEART FULL AS YOU FINALLY SPEAK YOUR FEELINGS...' },
            { speaker: 'her', expr: 'crying', bubble: '*emotional call*', text: '(Voice trembling with emotion) "Boody, I couldn\'t sleep holding it in anymore. I\'m completely in love with you, and I always want to be in your corner."' },
            { speaker: 'him', expr: 'blush', text: '"Breathe, Kiddo. I\'m right here and I\'m not going anywhere. I love you too, so much."' },
            { speaker: 'her', expr: 'offer_gift', text: '"And this whole 16 bit world, plus flowers and iced coffee, is my gift to you. From your Kiddo ♥"' },
            { speaker: 'narrator', text: '★ BOODY & KIDDO: CO-OP FOR LIFE ★' }
          ]
        }
      }
    }
  ],

  // 4. SECRET 6 BUTTON CHEAT CODE HIDDEN BONUS NOTE (U, I, O, J, K, L or Up, Up, Down, Down, U, J)
  SECRET_CHEAT_LOVE_NOTE: {
    title: 'SECRET BONUS NOTE',
    message:
      'Psst, you found the secret arcade code! Just wanted to remind you that out of every player in the world, you will ALWAYS be my #1 partner. I love you more than yesterday and less than tomorrow ♥ (+250 Coop XP)'
  },

  // 4B. TOP CORNER "IS KIDDO SLEEPING?" WIDGET VARIATIONS
  SLEEP_WIDGET: {
    question: 'IS KIDDO SLEEPING?',
    yesMessages: [
      'She must be dreaming about you ♥',
      'Kiddo is recharging... probably dreaming of you!',
      'Sweet dreams about your next date together ★',
      'Shh... sleeping tight and dreaming of Boody ♥'
    ],
    noMessages: [
      'She must miss you ♥',
      'Go talk to her right now!',
      "I'm sure she thinks about you!",
      'Sure she wants to kiss you rn ♥',
      'Send Kiddo a sweet note in the inbox!'
    ]
  },

  // 4C. PRE MARKED SPECIAL DATES ON SHARED CALENDAR (MM-DD annual milestones)
  SPECIAL_CALENDAR_DATES: {
    '09-11': {
      title: 'Official Anniversary',
      note: '9/11 Official Date ♥',
      icon: '★'
    }
  },

  // 4D. "LET'S GO ON A DATE" INTERACTIVE MINI GAMES
  DATE_ADVENTURES: {
    cafe: {
      id: 'cafe',
      title: 'CAFE DATE',
      subtitle: 'Cozy coffee corner, warm pastries & sweet talks',
      calendarTitle: 'Cozy Pixel Cafe Date',
      calendarIcon: '☕',
      steps: [
        {
          prompt: 'Step 1: Order your drinks at the pixel counter!',
          choices: [
            { label: 'Two Iced Lattes & Caramel', reaction: 'Kiddo lights up! Exact usual order unlocked ♥', happyGain: 35, prop: 'iced_coffee' },
            { label: 'Hot Cocoa & Marshmallows', reaction: 'Warm mugs and extra whipped cream smiles!', happyGain: 34, prop: 'cocoa' },
            { label: 'Sparkling Iced Matcha', reaction: 'Refreshing sips and cute clinks across the counter!', happyGain: 32, prop: 'matcha' }
          ]
        },
        {
          prompt: 'Step 2: Pick something sweet from the pastry case!',
          choices: [
            { label: 'Warm Glazed Croissant', reaction: 'Sharing flaky bites makes both hearts float!', happyGain: 35, prop: 'croissant' },
            { label: 'Strawberry Shortcake', reaction: 'Two forks, one berry slice, huge grins ♥', happyGain: 35, prop: 'cake' },
            { label: 'Cinnamon Sugar Swirl', reaction: 'Sweetest aroma in the whole 16 bit cafe!', happyGain: 33, prop: 'swirl' }
          ]
        },
        {
          prompt: 'Step 3: Choose your cozy corner activity!',
          choices: [
            { label: 'Window Booth Hand Holding', reaction: 'Golden light hits the booth as you laugh together ♥', happyGain: 36, prop: 'hearts' },
            { label: 'Swap Headphones Playlist', reaction: 'Listening to each other\'s favorite song on repeat ★', happyGain: 35, prop: 'music' },
            { label: 'Doodle Cute Napkin Notes', reaction: 'Saving little doodles as pocket keepsakes ♥', happyGain: 35, prop: 'doodle' }
          ]
        }
      ]
    },
    museum: {
      id: 'museum',
      title: 'MUSEUM DATE',
      subtitle: 'Pixel galleries, starry halls & souvenir Polaroids',
      calendarTitle: 'Starry Pixel Museum Date',
      calendarIcon: '🖼',
      steps: [
        {
          prompt: 'Step 1: Pick which wing of the pixel museum to explore first!',
          choices: [
            { label: 'Starry Cosmos Hall', reaction: 'Walking hand in hand beneath glowing pixel nebulae ★', happyGain: 35, prop: 'cosmos' },
            { label: 'Retro Arcade History', reaction: 'Geeking out over classic cabinets together ♥', happyGain: 34, prop: 'arcade_art' },
            { label: 'Botanical Glass Wing', reaction: 'Every pixel blossom looks calmer beside you ♥', happyGain: 34, prop: 'botanical' }
          ]
        },
        {
          prompt: 'Step 2: Stop at a favorite exhibit together!',
          choices: [
            { label: 'Whisper Silly Art Captions', reaction: 'Trying not to burst out laughing in the quiet hall!', happyGain: 35, prop: 'laugh' },
            { label: 'Sketch Each Other\'s Portrait', reaction: '10/10 masterpiece... totally museum worthy ♥', happyGain: 35, prop: 'sketch' },
            { label: 'Read Old Love Letters', reaction: 'Stealing a glance that says everything without words ♥', happyGain: 34, prop: 'letters' }
          ]
        },
        {
          prompt: 'Step 3: Strike a pose by the marble arch!',
          choices: [
            { label: 'Take a Pixel Photo Together', reaction: '*CLICK!* Flash! Instant museum Polaroid keepsake ★', happyGain: 38, prop: 'photo' },
            { label: 'Sweet Forehead Kiss Snap', reaction: '*CLICK!* Frame of the year right there ♥', happyGain: 38, prop: 'photo' },
            { label: 'Silly Peace Sign Selfie', reaction: '*CLICK!* Pure chaotic joy captured forever ★', happyGain: 36, prop: 'photo' }
          ]
        }
      ]
    },
    picnic: {
      id: 'picnic',
      title: 'PICNIC DATE',
      subtitle: 'Checkered blanket, golden sunset & stargazing',
      calendarTitle: 'Sunset & Stargazing Picnic',
      calendarIcon: '🌙',
      steps: [
        {
          prompt: 'Step 1: Unpack the checkered pixel picnic basket!',
          choices: [
            { label: 'Strawberries & Iced Coffee', reaction: 'Fresh berries plus Kiddo\'s favorite sip ♥', happyGain: 35, prop: 'berries' },
            { label: 'Warm Tacos & Boba', reaction: 'Ultimate park feast unlocked!', happyGain: 34, prop: 'tacos' },
            { label: 'Cheese Board & Cookies', reaction: 'Cozy snack spread all across the blanket ♥', happyGain: 34, prop: 'cookies' }
          ]
        },
        {
          prompt: 'Step 2: Pick the soundtrack on the portable speaker!',
          choices: [
            { label: 'Chill Lo Fi Sunset Beats', reaction: 'Soft warm breeze and leaning shoulders together ♥', happyGain: 35, prop: 'lofi' },
            { label: '8 Bit Romantic Chiptunes', reaction: 'Our very own SNES sunset soundtrack ★', happyGain: 35, prop: 'chiptune' },
            { label: 'Slow Acoustic Love Songs', reaction: 'Humming along quietly side by side ♥', happyGain: 34, prop: 'acoustic' }
          ]
        },
        {
          prompt: 'Step 3: Night falls over the park. Look up together!',
          choices: [
            { label: 'Connect Pixel Constellations', reaction: 'Look! The stars drew a glowing heart in the sky ♥', happyGain: 36, prop: 'stargaze' },
            { label: 'Make a Shooting Star Wish', reaction: 'Both of us wished for the exact same thing ★', happyGain: 38, prop: 'stargaze' },
            { label: 'Cozy Blanket Hug Watch', reaction: 'Warmest night sky under a thousand pixel stars ♥', happyGain: 36, prop: 'stargaze' }
          ]
        }
      ]
    }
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
    { id: 'grateful', label: 'GRATEFUL', color: '#f8a5c2' }
  ]
};
