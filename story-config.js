/* ==========================================================================
   STORY-CONFIG.JS — Central Config for Characters, 4-Act Storyline, Dates & Hub
   ==========================================================================
   Edit any dialogue lines, dates, names, or ideas here without touching engine code!
   ========================================================================== */

window.STORY_CONFIG = {
  // 0. KEY RELATIONSHIP DATES & TAGLINE
  ANNIVERSARY_DATE: '2024-11-07',
  VENOM_MOVIE_DATE: 'November 7, 2024',
  FIRST_YEAR_LABEL: 'End of First Year · University Campus',
  COUPLE_TAGLINE: 'PLAYER 1 & PLAYER 2 · CO-OP STORYLINE',

  // 1. DUAL PROTAGONISTS ("HIM" & "HER")
  CHARACTERS: {
    him: {
      id: 'him',
      label: 'HIM',
      displayName: 'KAI',
      role: 'TEAM PRESIDENT',
      title: 'THE TEAM PRESIDENT',
      style: 'SHOTOKAN HUG-STYLE',
      bio: 'Team president at the end of Year 1. Organized, dependable, and completely caught off-guard by a single summer text.',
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
        projectileColor: '#38E8FF',
        projectileCore: '#FF4D79'
      },
      palette: {
        skin: '#f5c29b',
        skinShade: '#d4956a',
        hair: '#241c18',
        headband: '#E62E45',
        outfit: '#FFF6E5',
        outfitShade: '#b8c4e0',
        shirt: '#3B8BEB',
        shirtShade: '#1d4ed8',
        pants: '#1e1b4b',
        belt: '#202642',
        gloves: '#E62E45',
        accent: '#38E8FF'
      }
    },
    her: {
      id: 'her',
      label: 'HER',
      displayName: 'ARIA',
      role: 'TEAM MEMBER',
      title: 'THE SPARK STRIKER',
      style: 'LIGHTNING ACROBATICS',
      bio: 'First-year team member who turned one playful "Hi bestie" text into late-night laughs, Venom movie nights, and the bravest feelings.',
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
        projectileColor: '#FF4D79',
        projectileCore: '#FFD13B'
      },
      palette: {
        skin: '#fad0b4',
        skinShade: '#dc9f7d',
        hair: '#3d1e14',
        headband: '#FFD13B',
        outfit: '#1d4ed8',
        outfitShade: '#13318c',
        shirt: '#FF4D79',
        shirtShade: '#b8254f',
        pants: '#251a47',
        belt: '#FFD13B',
        gloves: '#FF4D79',
        accent: '#FF4D79'
      }
    }
  },

  // 2. CHRONOLOGICAL 4-ACT STORYLINE ADVENTURE (WALKABLE + INTERACTIVE)
  STORY_ACTS: [
    {
      id: 'act-1',
      actNumber: 1,
      title: 'ACT I: THE TEAM DYNAMIC',
      dateStamp: 'END OF FIRST YEAR',
      location: 'UNIVERSITY CAMPUS COURTYARD',
      theme: 'campus',
      trophyId: 'act-mem-1',
      trophyTitle: 'CAMPUS BEGINNINGS',
      objective: {
        him: 'Walk around campus, check the Team Board, and talk to HER near the Campus Fountain.',
        her: 'Explore the university courtyard and walk over to HIM, the Team President.'
      },
      introBanner: {
        him: 'End of First Year. You are the Team President wrapping up club duties on campus.',
        her: 'End of First Year. You are a Team Member heading across the university quad.'
      },
      hotspots: [
        {
          id: 'board',
          label: 'TEAM NOTICE BOARD',
          x: 155,
          y: 162,
          radius: 44,
          dialogue: {
            him: [
              { speaker: 'narrator', text: 'UNIVERSITY TEAM ROSTER — END OF YEAR 1. PRESIDENT: KAI · TEAM MEMBER: ARIA.' },
              { speaker: 'him', expr: 'happy', text: 'Busy semester leading the team... though a certain first-year member always brought the best energy.' }
            ],
            her: [
              { speaker: 'narrator', text: 'UNIVERSITY TEAM ROSTER — END OF YEAR 1. PRESIDENT: KAI · TEAM MEMBER: ARIA.' },
              { speaker: 'her', expr: 'happy', text: 'Our Team President kept everything running smoothly—always patient, always focused.' }
            ]
          }
        },
        {
          id: 'teammate',
          label: 'CAMPUS BENCHMATE',
          x: 295,
          y: 268,
          radius: 44,
          dialogue: {
            him: [
              { speaker: 'npc', name: 'TEAMMATE', text: 'Hey Prez! Everyone\'s heading out for summer break soon. Don\'t forget to actually relax!' }
            ],
            her: [
              { speaker: 'npc', name: 'TEAMMATE', text: 'The Team President is still over by the quad organizing next term\'s notes—classic him!' }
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
            { speaker: 'her', expr: 'happy', text: 'Hey President! Wrapping up the last end-of-year checklist without taking a break again?' },
            { speaker: 'him', expr: 'normal', text: 'Someone has to keep the team in order! Great work this first year, seriously—you made every meeting way better.' },
            { speaker: 'her', expr: 'happy', text: 'Coming from the Team President, I\'ll take that as an S-rank review! See you around over summer?' },
            { speaker: 'him', expr: 'normal', text: 'First year is officially a wrap. Little did I know what my phone had waiting for me this summer...' }
          ],
          her: [
            { speaker: 'him', expr: 'normal', text: 'Hey! Thanks for helping out with the end-of-year wrap-up—you\'ve been an awesome team member.' },
            { speaker: 'her', expr: 'happy', text: 'Anytime, Mr. Team President! You made our whole first year feel like we actually belonged.' },
            { speaker: 'him', expr: 'happy', text: 'Have a great summer break. Don\'t be a stranger before next semester starts!' },
            { speaker: 'her', expr: 'blush', text: 'End of first year... Why do I already feel like I\'m going to miss bugging the Team President?' }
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
        him: 'Walk to the glowing Phone Notification spot by the Summer Pier to check your message!',
        her: 'Walk to the Summer Pier bench to send a daring little text to the Team President.'
      },
      introBanner: {
        him: 'Summer Break. A warm afternoon breeze—and your phone suddenly buzzes.',
        her: 'Summer Break. It\'s been too quiet without team meetings. Time to text him!'
      },
      hotspots: [
        {
          id: 'icecream',
          label: 'SUMMER GELATO STAND',
          x: 150,
          y: 204,
          radius: 44,
          dialogue: {
            him: [
              { speaker: 'him', expr: 'normal', text: 'Summer heat is real. Wonder how everyone from the campus team is doing...' }
            ],
            her: [
              { speaker: 'her', expr: 'happy', text: 'Okay, I\'ve been staring at his chat window for ten minutes. Should I just send something casual?' }
            ]
          }
        }
      ],
      mainTrigger: {
        id: 'summer-spark',
        label: 'CHECK PHONE EVENT',
        x: 470,
        y: 215,
        radius: 54,
        cutsceneType: 'hi_bestie_montage',
        dialoguePre: {
          him: [
            { speaker: 'narrator', text: 'DING! NEW MESSAGE RECEIVED FROM HER...' },
            { speaker: 'her', expr: 'texting', bubble: 'Hi bestie', text: '"Hi bestie"' },
            { speaker: 'him', expr: 'confused', bubble: 'What do you mean bestie?', text: '"What do you mean bestie?"' },
            { speaker: 'him', expr: 'confused', text: 'Wait—we barely even texted like that during the semester... since when am I "bestie"?!' },
            { speaker: 'her', expr: 'happy', text: 'Haha, just rolling with it! Wait—do you actually want to talk or are you still in President mode?' }
          ],
          her: [
            { speaker: 'narrator', text: 'YOU TYPE OUT THE BOLDEST ICEBREAKER YOU CAN THINK OF...' },
            { speaker: 'her', expr: 'texting', bubble: 'Hi bestie', text: '"Hi bestie"' },
            { speaker: 'him', expr: 'confused', bubble: 'What do you mean bestie?', text: '"What do you mean bestie?"' },
            { speaker: 'her', expr: 'happy', text: 'He looks so genuinely confused—I can practically hear it through the screen!' },
            { speaker: 'him', expr: 'normal', text: 'Okay fine, "bestie". Tell me everything you\'ve been up to this summer.' }
          ]
        },
        montage: [
          { day: 'DAY 1', tag: '2 WEEKS OF DAILY TEXTING', himText: 'Still calling me bestie huh?', herText: '100% locked in now!!' },
          { day: 'DAY 5', tag: 'LATE NIGHT CHATS', himText: 'Wait it\'s 2 AM already?!', herText: 'Time flies when u talk fast!' },
          { day: 'DAY 10', tag: 'EVERY SINGLE DAY', himText: 'Good morning! Coffee yet?', herText: 'Always checking in first ♥' },
          { day: 'DAY 14', tag: 'BACK TO UNIVERSITY', himText: 'First day back—saved u a seat!', herText: 'Ultra-close best friends unlocked!' }
        ],
        dialoguePost: {
          him: [
            { speaker: 'narrator', text: 'TWO WEEKS LATER — BACK AT UNIVERSITY CAMPUS.' },
            { speaker: 'him', expr: 'happy', text: 'Somehow that weird "Hi bestie" text turned into texting every single day. Now we\'re inseparable.' }
          ],
          her: [
            { speaker: 'narrator', text: 'TWO WEEKS LATER — BACK AT UNIVERSITY CAMPUS.' },
            { speaker: 'her', expr: 'happy', text: 'Two straight weeks of non-stop texting... and walking back onto campus, nobody knows me like he does.' }
          ]
        }
      }
    },
    {
      id: 'act-3',
      actNumber: 3,
      title: 'ACT III: THE VENOM MOVIE NIGHT',
      dateStamp: 'NOVEMBER 7, 2024',
      location: 'STARLIGHT CINEMA & WALK HOME',
      theme: 'cinema',
      trophyId: 'act-mem-3',
      trophyTitle: 'NOVEMBER 7 · VENOM NIGHT',
      objective: {
        him: 'Talk to HER outside the cinema, then walk right along the moonlit path home!',
        her: 'Chat about Venom outside the cinema, then follow the sidewalk home.'
      },
      introBanner: {
        him: 'November 7, 2024 — Fresh out of the theater after watching Venom!',
        her: 'November 7, 2024 — Stepping out into the cool night air after the movie.'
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
              { speaker: 'narrator', text: 'NOW SHOWING (NOV 7, 2024): MARVEL\'S "VENOM" STARRING TOM HARDY.' },
              { speaker: 'him', expr: 'happy', text: 'Tom Hardy arguing with a symbiote for two hours is peak cinema. She laughed at every single scene.' }
            ],
            her: [
              { speaker: 'narrator', text: 'NOW SHOWING (NOV 7, 2024): MARVEL\'S "VENOM" STARRING TOM HARDY.' },
              { speaker: 'her', expr: 'happy', text: 'Tom Hardy was hilarious, honestly—though I think I spent half the movie noticing how happy I felt sitting next to him.' }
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
            { speaker: 'him', expr: 'happy', text: 'Okay, be honest—what did you think of Marvel\'s Venom? Tom Hardy totally carried that whole chaos!' },
            { speaker: 'her', expr: 'happy', text: 'Tom Hardy as Eddie Brock is unbeatable! "We are Venom" had me cracking up—and you sharing the popcorn didn\'t hurt.' },
            { speaker: 'him', expr: 'happy', text: 'Best movie night of the year. Let\'s walk home along the streetlights—head right down the block!' }
          ],
          her: [
            { speaker: 'her', expr: 'happy', text: 'Tom Hardy really went all-in for Venom—I didn\'t expect to laugh that much!' },
            { speaker: 'him', expr: 'happy', text: 'Right?! Honestly, hanging out with you makes even a chaotic symbiote movie feel like the best night ever.' },
            { speaker: 'her', expr: 'blush', text: 'Come on, let\'s take the slow walk home under the streetlights...' }
          ]
        }
      },
      walkHomeTrigger: {
        id: 'walk-home-monologue',
        label: 'WALK HOME PATH',
        x: 556,
        y: 230,
        radius: 50,
        dialogue: {
          him: [
            { speaker: 'narrator', text: 'WALKING HOME SIDE-BY-SIDE UNDER THE STREETLIGHTS — NOVEMBER 7, 2024.' },
            { speaker: 'him', expr: 'normal', text: 'She went quiet for a heartbeat, looking down at the sidewalk beside me...' },
            { speaker: 'her-thought', expr: 'blush', text: '[HER INNER MONOLOGUE]: "Wait... look at how safe and happy I feel right here next to him. This isn\'t just being besties anymore..."' },
            { speaker: 'her-thought', expr: 'blush', text: '[HER INNER MONOLOGUE]: "I\'ve fallen for him—deeply. And whatever happens, I refuse to ever lose him."' }
          ],
          her: [
            { speaker: 'narrator', text: 'WALKING HOME SIDE-BY-SIDE UNDER THE STREETLIGHTS — NOVEMBER 7, 2024.' },
            { speaker: 'her-thought', expr: 'blush', text: '[INNER MONOLOGUE]: "Listen to him still joking about Tom Hardy and Venom... why is my heart beating so fast?"' },
            { speaker: 'her-thought', expr: 'blush', text: '[INNER MONOLOGUE]: "Somewhere between Team President, \'Hi bestie\', and tonight... I realized I have real, deep feelings for him."' },
            { speaker: 'her-thought', expr: 'determined', text: '[INNER MONOLOGUE]: "I don\'t care how scary it is to admit. I refuse to lose him."' }
          ]
        }
      }
    },
    {
      id: 'act-4',
      actNumber: 4,
      title: 'ACT IV: THE CONFESSION',
      dateStamp: 'THE DECISIVE MOMENT',
      location: 'MOONLIT CAMPUS OVERLOOK',
      theme: 'overlook',
      trophyId: 'act-mem-4',
      trophyTitle: 'TRUE CO-OP CONFESSION',
      objective: {
        him: 'Walk across the Moonlit Overlook to the glowing ♥ spot where HER is waiting.',
        her: 'Walk up to the glowing ♥ spot at the overlook to share what\'s in your heart.'
      },
      introBanner: {
        him: 'The quiet overlook above the city lights. She asked to meet you right here.',
        her: 'This is it—the spot overlooking the city. Time to finally tell him everything.'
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
              { speaker: 'him', expr: 'normal', text: 'From end-of-year club duties, to "Hi bestie", to Venom on Nov 7... every memory led right here.' }
            ],
            her: [
              { speaker: 'her', expr: 'blush', text: 'Deep breath. No more hiding behind "bestie". Tonight I tell him the truth.' }
            ]
          }
        }
      ],
      mainTrigger: {
        id: 'confession-spot',
        label: '♥ CONFESS',
        x: 505,
        y: 205,
        radius: 56,
        isFinale: true,
        dialogue: {
          him: [
            { speaker: 'her', expr: 'blush', text: 'Hey... thanks for meeting me up here. I\'ve been carrying something since our Venom movie night.' },
            { speaker: 'her', expr: 'blush', text: 'When I texted "Hi bestie" that summer, I just wanted an excuse to talk to you. Now you\'re my favorite person in the whole world.' },
            { speaker: 'her', expr: 'determined', text: 'I love you—more than just friends. And I don\'t want to ever lose what we have.' },
            { speaker: 'him', expr: 'blush', text: 'You have no idea how long I waited to hear that. From the moment you kept me smiling back in Year 1... I fell for you too.' },
            { speaker: 'narrator', text: '★ CONFESSION COMPLETE — PLAYER 1 & PLAYER 2 ARE OFFICIALLY IN TRUE CO-OP MODE! ★' }
          ],
          her: [
            { speaker: 'her', expr: 'blush', text: 'Wait before you say anything—let me get this out while I\'m brave enough.' },
            { speaker: 'her', expr: 'blush', text: 'From looking up to you as Team President, to sending "Hi bestie", to walking home after Venom on November 7... my feelings grew way past friendship.' },
            { speaker: 'her', expr: 'determined', text: 'I really, deeply love you. And I refuse to lose you.' },
            { speaker: 'him', expr: 'blush', text: 'Aria... you could never lose me. I\'ve been crazy about you since that confused summer text—actually, probably way before that.' },
            { speaker: 'narrator', text: '★ CONFESSION COMPLETE — PLAYER 1 & PLAYER 2 ARE OFFICIALLY IN TRUE CO-OP MODE! ★' }
          ]
        }
      }
    }
  ],

  // 3. BONUS ARCADE SPAR STAGES (SF2 MINI-GAME MEMORY CARDS)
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
        him: '"Wait... is that the cute teammate from across the campus quad?"',
        her: '"Did the Team President seriously just smile at me?"'
      },
      preDialogue: {
        him: [
          { speaker: 'him', text: 'First year wrapping up—time for a friendly arcade warm-up!' },
          { speaker: 'her', text: 'Careful, Prez! Don\'t underestimate your favorite team member!' }
        ],
        her: [
          { speaker: 'her', text: 'Let\'s see if the Team President can keep up in the arena!' },
          { speaker: 'him', text: 'Challenge accepted! Show me what you\'ve got!' }
        ]
      },
      postDialogue: {
        him: [
          { speaker: 'her', text: 'Okay, okay—you earned that win, Mr. President!' }
        ],
        her: [
          { speaker: 'him', text: 'Whoa—completely outplayed! Rematch over coffee?' }
        ]
      },
      memoryCard: {
        id: 'mem-1',
        stageLabel: 'SPAR STAGE 1 CLEAR',
        title: 'THE FIRST SPARK',
        dateTag: 'ACT I · THE TEAM DYNAMIC',
        description: 'End of first year on campus—Team President & Team Member teaming up for good.',
        quote: '"From the very first round, you were my favorite teammate."'
      }
    },
    {
      id: 'stage-2',
      number: 2,
      title: 'HI BESTIE & VENOM',
      location: 'STARLIGHT ARCADE PIER',
      theme: 'pier',
      aiAggression: 0.56,
      roundsToWin: 2,
      isPeaceStage: false,
      vsQuote: {
        him: '"What do you mean bestie?! Prepare for a Heart Hadouken!"',
        her: '"Winner picks the Tom Hardy movie snacks!"'
      },
      preDialogue: {
        him: [
          { speaker: 'him', text: 'Still remembering that "Hi bestie" text—let\'s settle it!' },
          { speaker: 'her', text: 'Watch out for my Cupid Hadouken, bestie!' }
        ],
        her: [
          { speaker: 'her', text: 'Winner gets extra popcorn for Venom night!' },
          { speaker: 'him', text: 'Oh it\'s ON!' }
        ]
      },
      postDialogue: {
        him: [
          { speaker: 'her', text: 'Alright, you win popcorn duty on November 7!' }
        ],
        her: [
          { speaker: 'him', text: 'Double butter popcorn for you—deal!' }
        ]
      },
      memoryCard: {
        id: 'mem-2',
        stageLabel: 'SPAR STAGE 2 CLEAR',
        title: 'BESTIE TO EVERYTHING',
        dateTag: 'ACTS II & III · BESTIE & VENOM',
        description: 'Two weeks of non-stop summer texting and laughing through Marvel\'s Venom on Nov 7, 2024.',
        quote: '"Every ordinary day turned into a secret bonus level with you."'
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
        her: '"No pride allowed—let\'s fight it out with hugs!"'
      },
      preDialogue: {
        him: [
          { speaker: 'him', text: 'Even the strongest co-op partners need a peace-offering stage.' },
          { speaker: 'her', text: 'Show me a Heart Hadouken and a sincere hug!' }
        ],
        her: [
          { speaker: 'her', text: 'Us vs. The Problem—never against each other!' },
          { speaker: 'him', text: 'Always on your team!' }
        ]
      },
      postDialogue: {
        him: [
          { speaker: 'her', text: 'Peace offering accepted! Come here, you big dork.' }
        ],
        her: [
          { speaker: 'him', text: 'Apology accepted with a 100-Hit Hug Combo!' }
        ]
      },
      memoryCard: {
        id: 'mem-3',
        stageLabel: 'SPAR FINALE CLEAR',
        title: 'THE PEACE TREATY',
        dateTag: 'TRUE CO-OP PEACE',
        description: 'Because loving each other means choosing kindness, forgiving fast, and hitting Continue together.',
        quote: '"Us against the world—Always Player 1 & Player 2."'
      }
    }
  ],

  // 4. PIXEL MOOD ICONS FOR DAILY UPDATE BOARD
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

  // 5. RANDOM DATE IDEAS POOL
  DEFAULT_DATE_IDEAS: [
    { id: 'd1', category: 'Cozy', title: 'Sunset Blanket Fort & Hot Cocoa', desc: 'Build a pillow-and-fairy-lights fort and watch our favorite comfort movie.' },
    { id: 'd2', category: 'Cozy', title: 'Rainy Cafe Reading & Pastry Date', desc: 'Share two warm drinks, sit by the window, and swap book/music picks.' },
    { id: 'd3', category: 'Cozy', title: 'Golden Hour Stargazing Picnic', desc: 'Pack snacks, bring a speaker with chill lo-fi, and spot constellations.' },
    { id: 'd4', category: 'Cozy', title: 'Candlelit Vinyl / Playlist Night', desc: 'Turn off bright lights, make a 10-song playlist for each other, and slow dance.' },
    { id: 'd5', category: 'Foodie', title: 'Midnight Ramen & Boba Run', desc: 'Hunt down the coziest late-night noodle spot and rate every topping.' },
    { id: 'd6', category: 'Foodie', title: 'DIY Homemade Pizza Battle', desc: 'Each person crafts a custom personal pizza—taste-test and crown a champion.' },
    { id: 'd7', category: 'Foodie', title: 'Street Taco & Ice Cream Crawl', desc: 'Pick 3 local spots in one evening and share one dish at every stop.' },
    { id: 'd8', category: 'Foodie', title: 'Sunday Pancake & Coffee Lab', desc: 'Flip pixel-shaped pancakes and invent ridiculous signature iced lattes.' },
    { id: 'd9', category: 'Adventure', title: 'Venom / Marvel Movie Night Rewatch', desc: 'Recreate Nov 7, 2024 with Tom Hardy movies, oversized popcorn, and a slow walk.' },
    { id: 'd10', category: 'Adventure', title: 'Retro Arcade Token Showdown', desc: 'Hit a local arcade, play co-op beat-em-ups, and win a prize for each other.' },
    { id: 'd11', category: 'Adventure', title: 'Mystery Neighborhood Photo Walk', desc: 'Take candid photos of each other in a part of town we never explore.' },
    { id: 'd12', category: 'Adventure', title: 'Sunrise Lookout & Bakery Mission', desc: 'Wake up early once, catch the sunrise, and reward ourselves with fresh croissants.' },
    { id: 'd13', category: 'Stay-In', title: '2-Player Co-Op Game Marathon', desc: 'Pick a classic couch co-op game with snacks on deck—no rage-quitting allowed!' },
    { id: 'd14', category: 'Stay-In', title: 'Spa Masks & Back-Rub Championship', desc: 'Sheet masks, soothing music, and 15-minute shoulder massages each.' },
    { id: 'd15', category: 'Stay-In', title: 'Blind Taste-Test Snack Challenge', desc: 'Buy 6 weird snacks/sodas, blindfold each other, and guess the flavors.' },
    { id: 'd16', category: 'Stay-In', title: 'PowerPoint Night: Silly Presentations', desc: 'Make a 5-slide deck on a hilarious topic ("Why u are cute", "Our dream house").' }
  ]
};
