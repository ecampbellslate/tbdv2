// js/content.js — All game data. Pure data, no logic.

const CHAR_COLORS = {
  lizzie:  '#4a90d9',
  paige:   '#9b59b6',
  patrick: '#5cb85c',
  jordan:  '#f5a623',
  lena:    '#17a2b8',
  marcus:  '#e84040',
  evan:    '#8B7355',
};

const GAME_CONTENT = {

  // ─────────────────────────────────────────────────────────────────
  // CHARACTERS
  // ─────────────────────────────────────────────────────────────────
  characters: {
    lizzie:  { name: 'Lizzie O\'Leary', role: 'Host',                  color: CHAR_COLORS.lizzie,  unlockedBy: ['d1_angle_whistle','d1_angle_policy','d1_angle_industry','d1_angle_human'] },
    paige:   { name: 'Paige Osburn',    role: 'Editor',                 color: CHAR_COLORS.paige,   unlockedBy: ['d1_angle_whistle','d1_angle_policy','d1_angle_industry','d1_angle_human'] },
    patrick: { name: 'Patrick Fort',    role: 'Co-Producer + Audio',    color: CHAR_COLORS.patrick, unlockedBy: ['d1_coffee_patrick','d2_patrick_audio'] },
    jordan:  { name: 'Jordan Chu',      role: 'Source (Axiom)',         color: CHAR_COLORS.jordan,  unlockedBy: ['d2_call_jordan'] },
    lena:    { name: 'Dr. Lena Okafor', role: 'Researcher',             color: CHAR_COLORS.lena,    unlockedBy: ['d2_book_okafor'] },
    marcus:  { name: 'Marcus Webb',     role: 'Vanta (Sponsor)',        color: CHAR_COLORS.marcus,  unlockedBy: ['d1_call_marcus','d2_marcus_call','d3_resist_marcus','d3_accommodate_marcus'] },
  },

  // ─────────────────────────────────────────────────────────────────
  // DAY DEFINITIONS
  // ─────────────────────────────────────────────────────────────────
  days: [
    null, // index 0 unused
    {
      id: 1, name: 'Monday', theme: 'Pitch Day', budget: 6,
      intro: 'The week starts in the pitch meeting. Four ideas on the whiteboard. One slot. Paige has already circled two of them. Lizzie is on her second coffee. You have opinions.',
      dayEndText: (s) => {
        if (s.storyAngle === 'whistleblower') return 'The angle is locked. Axiom AI. Jordan Chu. You\'re already thinking about what a source call sounds like. Paige sends you a Slack: "This one\'s going to be a week." She\'s not wrong.';
        if (s.storyAngle === 'policy') return 'Clean pitch, solid angle. The FTC regulation story has legs. Paige nods. Lizzie is already mentally writing the intro. This is a workable week.';
        if (s.storyAngle === 'industry') return 'The layoffs angle. It writes itself and it will get clicks. Paige is pleased. You feel fine about it.';
        return 'The grief bots angle. Lizzie loves it — you could hear it in her voice when you said it. This one has a real emotional pull if you can find the right person.';
      },
      mandatoryCondition: (s) => !!s.storyAngle,
      mandatoryHint: 'Choose a story angle before the pitch meeting ends.',
    },
    {
      id: 2, name: 'Tuesday', theme: 'Booking', budget: 7,
      intro: 'Guest booking day. The story is only as good as the person who tells it. Somewhere out there is the right voice for this episode. You have a phone and a limited tolerance for voicemail.',
      dayEndText: (s) => {
        if (s.sourceSecured && s.guestBooked) return 'Jordan is in. Dr. Okafor is on standby. You have a real guest and a real source. That\'s more than you usually have by Tuesday.';
        if (s.guestBooked) return 'You have a guest. The logistics are messier than you\'d like, but you have a voice for Thursday\'s tape.';
        return 'The guest is locked. Tomorrow you dig in on research.';
      },
      mandatoryCondition: (s) => s.guestBooked,
      mandatoryHint: 'You need to confirm at least one guest before the day ends.',
    },
    {
      id: 3, name: 'Wednesday', theme: 'Research + Prep', budget: 8,
      intro: 'Research day. You need to know more than the guest does before the tape rolls. That\'s the theory, anyway. In practice, it\'s you, a lot of browser tabs, and Lizzie\'s question sheet due by end of day.',
      dayEndText: (s) => {
        if (s.publishedLeakedDocs && s.hostBriefed) return 'Lizzie has her questions. And you have Jordan\'s documents. Whatever happens tomorrow, the tape will know things. Important things. Your notes are eight pages and smell like anxiety.';
        if (s.hostBriefed) return 'Lizzie has her questions. She added two of her own — one you\'d never have written, and one that\'s the same question you wrote, just better. Tomorrow is going to be good.';
        return 'Research is done. The question sheet is done. You know this story cold.';
      },
      mandatoryCondition: (s) => s.hostBriefed,
      mandatoryHint: 'Lizzie needs a question sheet before tomorrow\'s tape session.',
    },
    {
      id: 4, name: 'Thursday', theme: 'Tape Day', budget: 8,
      intro: 'Tape day. The mics are up. The prep is done or it isn\'t. Today you find out which.',
      dayEndText: (s) => {
        if (s.tapeWentWell) return 'The tape is good. You can feel it. There are two or three moments in there that are going to be something. Patrick gives you a look across the room that means "that was real."';
        return 'The tape is in. Not your best session, but there\'s material to work with. Paige says "we\'ll find it in the edit." You believe her, mostly.';
      },
      mandatoryCondition: (s) => s.actionsCompletedToday.includes('d4_tape_main') || s.actionsCompletedAllWeek.includes('d4_tape_main'),
      mandatoryHint: 'You have to record the episode before calling it a day.',
    },
    {
      id: 5, name: 'Friday', theme: 'Edit + Publish', budget: 8,
      intro: 'The last day. The raw tape goes in, and an episode comes out. Somewhere in those files is the show. Your job today is to find it.',
      dayEndText: (s) => '— Episode published. —',
      mandatoryCondition: (s) => s.showPublished,
      mandatoryHint: 'Publish the episode to end the week.',
    },
  ],

  // ─────────────────────────────────────────────────────────────────
  // ACTIONS
  // ─────────────────────────────────────────────────────────────────
  actions: {

    // ── DAY 1: PITCH ────────────────────────────────────────────────

    d1_angle_whistle: {
      id: 'd1_angle_whistle', day: 1, cost: 1,
      label: 'Pitch: Axiom AI Whistleblower',
      flavor: 'Jordan Chu has internal documents. You\'ve been sitting on this for a week.',
      category: 'angle',
      statDeltas: { episodeQuality: 6, sourceTrust: 5, stress: 12 },
      flagsSet: { storyAngle: 'whistleblower' },
      prerequisites: [],
      available: (s) => !s.storyAngle,
      scene: {
        character: 'paige', charColor: CHAR_COLORS.paige,
        dialogue: 'A whistleblower at Axiom AI? Evan — if Jordan Chu is for real, this isn\'t just a TBD story. That\'s a story story.',
        narrator: 'The room shifts. Lizzie sets down her coffee. You can already feel the week getting more complicated. Paige adds it to the whiteboard. Then she puts a star next to it.'
      }
    },

    d1_angle_policy: {
      id: 'd1_angle_policy', day: 1, cost: 1,
      label: 'Pitch: FTC vs. Big AI',
      flavor: 'The FTC is drafting new rules. Every tech outlet is covering it. You\'d cover it better.',
      category: 'angle',
      statDeltas: { episodeQuality: 5, hostPrep: 5 },
      flagsSet: { storyAngle: 'policy' },
      prerequisites: [],
      available: (s) => !s.storyAngle,
      scene: {
        character: 'paige', charColor: CHAR_COLORS.paige,
        dialogue: 'FTC angle. Clean, timely, we can get a good wonk on the phone. Lizzie knows this space.',
        narrator: 'Lizzie nods. She has three policy sources on speed dial. This will be a solid, workmanlike episode. Maybe that\'s exactly what this week needs.'
      }
    },

    d1_angle_industry: {
      id: 'd1_angle_industry', day: 1, cost: 1,
      label: 'Pitch: Big Tech Layoff Wave',
      flavor: '8,000 jobs cut in one quarter. The numbers are staggering. The human stories are out there.',
      category: 'angle',
      statDeltas: { episodeQuality: 4, sponsorSat: 8 },
      flagsSet: { storyAngle: 'industry' },
      prerequisites: [],
      available: (s) => !s.storyAngle,
      scene: {
        character: 'lizzie', charColor: CHAR_COLORS.lizzie,
        dialogue: 'The layoffs. Yeah. I mean — everyone\'s doing the layoffs. But we can do it better if we find the right person.',
        narrator: 'Paige is already thinking about sponsors. Marcus Webb will be pleased. You make a note to call him. You wonder whether that\'s a good sign or a bad one.'
      }
    },

    d1_angle_human: {
      id: 'd1_angle_human', day: 1, cost: 1,
      label: 'Pitch: AI Grief Bots',
      flavor: 'Companies are selling chatbots trained on the writing of the dead. It\'s either beautiful or deeply wrong.',
      category: 'angle',
      statDeltas: { episodeQuality: 5, audienceTrust: 8, stress: 5 },
      flagsSet: { storyAngle: 'human_interest' },
      prerequisites: [],
      available: (s) => !s.storyAngle,
      scene: {
        character: 'lizzie', charColor: CHAR_COLORS.lizzie,
        dialogue: 'Oh, this one. Yeah. This one I want to do. I already know what the first question is.',
        narrator: 'When Lizzie says that, you know you\'ve got it. She leans forward. You see her start writing in her notebook. The week feels clear.'
      }
    },

    d1_coffee_patrick: {
      id: 'd1_coffee_patrick', day: 1, cost: 1,
      label: 'Coffee with Patrick',
      flavor: 'He\'s been in the building since 7am. He knows things.',
      category: 'general',
      statDeltas: { stress: -10, episodeQuality: 3 },
      flagsSet: {},
      prerequisites: [],
      available: (s) => true,
      scene: {
        character: 'patrick', charColor: CHAR_COLORS.patrick,
        dialogue: 'The grief bots angle is interesting but good luck with clearances. The whistleblower thing — if Jordan is willing to talk — that\'s the one, right? That\'s the thing everyone will remember.',
        narrator: 'Patrick is always two steps ahead on the angles. He goes back to whatever he was doing. You finish your coffee and think about whether you already knew what he just said.'
      }
    },

    d1_listener_mail: {
      id: 'd1_listener_mail', day: 1, cost: 1,
      label: 'Read the Listener Mail',
      flavor: '200 emails. Most are kind. Some are unhinged. A few are useful.',
      category: 'quality',
      statDeltas: { audienceTrust: 5, episodeQuality: 4 },
      flagsSet: {},
      prerequisites: [],
      available: (s) => true,
      scene: {
        character: 'evan', charColor: CHAR_COLORS.evan,
        dialogue: 'Three listeners wrote in about the AI regulation episode from last spring. One of them included a seven-page document. You skim it. It\'s actually useful.',
        narrator: 'You save the document. You write three things down in your notes that you didn\'t know before you opened the inbox. That doesn\'t always happen.'
      }
    },

    d1_brief_lizzie: {
      id: 'd1_brief_lizzie', day: 1, cost: 2,
      label: 'Pull Lizzie into the Pitch Early',
      flavor: 'Her instincts are better than yours, usually. Let her weigh in before you lock anything.',
      category: 'host',
      statDeltas: { hostPrep: 12, stress: 5 },
      flagsSet: {},
      prerequisites: [],
      available: (s) => !!s.storyAngle,
      scene: {
        character: 'lizzie', charColor: CHAR_COLORS.lizzie,
        dialogue: 'I have three questions I can\'t answer from what you\'ve told me. That\'s not a criticism — that\'s what the episode is. Can we talk through where the risks are?',
        narrator: 'She asks sharp questions. You don\'t have all the answers yet. That\'s fine — she\'s giving you the map. You take notes and feel, for a moment, like you actually know what you\'re doing.'
      }
    },

    d1_call_marcus: {
      id: 'd1_call_marcus', day: 1, cost: 1,
      label: 'Check in with Marcus (Vanta)',
      flavor: 'He\'ll want to know what\'s coming. He always does.',
      category: 'sponsor',
      statDeltas: { sponsorSat: 6, stress: 4 },
      flagsSet: {},
      prerequisites: [],
      available: (s) => true,
      scene: {
        character: 'marcus', charColor: CHAR_COLORS.marcus,
        dialogue: 'Thanks for the heads up. We love staying in the loop. So — what\'s the angle this week? Just so our team can do some, uh, context-setting.',
        narrator: 'You tell him enough. Not everything. He seems pleased. You hang up and add Marcus to your mental list of things to manage this week. It\'s a list that keeps getting longer.'
      }
    },

    d1_pull_clips: {
      id: 'd1_pull_clips', day: 1, cost: 2,
      label: 'Pull Archive Clips',
      flavor: 'There\'s a three-year-old TBD episode that might be eerily relevant. You want to listen.',
      category: 'quality',
      statDeltas: { episodeQuality: 9, hostPrep: 5 },
      flagsSet: {},
      prerequisites: [],
      available: (s) => !!s.storyAngle,
      scene: {
        character: 'evan', charColor: CHAR_COLORS.evan,
        dialogue: 'Episode 214. Lizzie interviewed a researcher about predictive AI systems. That researcher is now at Axiom. And she wrote something two weeks ago you almost missed.',
        narrator: 'You send Paige a link. She replies with a single exclamation point. You\'ve found the thread that ties the archive to the now. This is what the job is when it\'s going well.'
      }
    },

    d1_leave_on_time: {
      id: 'd1_leave_on_time', day: 1, cost: 1,
      label: 'Leave at a Reasonable Hour',
      flavor: 'The week is just starting. The depletion can wait.',
      category: 'stress-relief',
      statDeltas: { stress: -15 },
      flagsSet: {},
      prerequisites: [],
      available: (s) => !!s.storyAngle,
      scene: {
        character: 'evan', charColor: CHAR_COLORS.evan,
        dialogue: 'You close the laptop. You take the train. You make dinner. You think about work, but you don\'t open the laptop.',
        narrator: 'By the time you get back tomorrow, the story will still be there. That\'s the thing about stories — they wait.'
      }
    },

    // ── DAY 2: BOOKING ───────────────────────────────────────────────

    d2_call_jordan: {
      id: 'd2_call_jordan', day: 2, cost: 2,
      label: 'Cold-Call Jordan Chu',
      flavor: 'She reached out six weeks ago and then went quiet. You still have the number.',
      category: 'source',
      statDeltas: { sourceTrust: 18, stress: 12 },
      flagsSet: { sourceSecured: true },
      prerequisites: [],
      available: (s) => s.storyAngle === 'whistleblower',
      scene: {
        character: 'jordan', charColor: CHAR_COLORS.jordan,
        dialogue: 'How did you get this number? ...Okay. Okay. But I need to know my name stays out of it. I need to know the documents stay internal. Can you promise me that?',
        narrator: 'She picks up on the third ring. Her voice is measuring every word. You promise confidentiality. You mean it. She says "maybe." With Jordan Chu, that\'s as close to yes as you get on day one.'
      }
    },

    d2_followup_jordan: {
      id: 'd2_followup_jordan', day: 2, cost: 1,
      label: 'Follow Up with Jordan',
      flavor: 'A careful note. Every word matters.',
      category: 'source',
      statDeltas: { sourceTrust: 10, stress: 5 },
      flagsSet: { guestBooked: true },
      prerequisites: ['d2_call_jordan'],
      available: (s) => s.actionsCompletedToday.includes('d2_call_jordan') || s.actionsCompletedAllWeek.includes('d2_call_jordan'),
      scene: {
        character: 'jordan', charColor: CHAR_COLORS.jordan,
        dialogue: 'Okay. Thursday. Remote. But I get to hear the questions in advance. Deal?',
        narrator: 'You write the email three times before sending it. She replies in eleven minutes. One word: "deal." You sit with it for a moment. Then you add Jordan Chu to the production sheet.'
      }
    },

    d2_book_okafor: {
      id: 'd2_book_okafor', day: 2, cost: 1,
      label: 'Book Dr. Lena Okafor',
      flavor: 'Georgetown professor. AI policy. Has done the show before. Never disappoints.',
      category: 'quality',
      statDeltas: { episodeQuality: 8, hostPrep: 6 },
      flagsSet: { guestBooked: true },
      prerequisites: [],
      available: (s) => true,
      scene: {
        character: 'lena', charColor: CHAR_COLORS.lena,
        dialogue: 'Of course. I\'ve been watching this story. I have some thoughts on the regulatory framing that might be useful — things I haven\'t published yet.',
        narrator: 'Her assistant calls back in twenty minutes. She\'s done this before. She\'s warm and prepared and you immediately feel better about the week. Some people make your job easier just by existing.'
      }
    },

    d2_guest_brief: {
      id: 'd2_guest_brief', day: 2, cost: 2,
      label: 'Send Guest a Detailed Brief',
      flavor: 'Two pages on the angle, the tone, and how Lizzie works. Guests who get a brief are better guests.',
      category: 'host',
      statDeltas: { hostPrep: 14, sourceTrust: 8 },
      flagsSet: {},
      prerequisites: [],
      available: (s) => s.guestBooked,
      scene: {
        character: 'evan', charColor: CHAR_COLORS.evan,
        dialogue: 'You write it like a letter. You tell them what the episode is trying to do. You tell them how Lizzie asks questions. You tell them what you need from them.',
        narrator: 'The guest emails back: "This is the most thoughtful brief I\'ve ever received from a podcast." You save the email somewhere you\'ll be able to find it on a bad week.'
      }
    },

    d2_patrick_audio: {
      id: 'd2_patrick_audio', day: 2, cost: 1,
      label: 'Sync with Patrick on Audio Setup',
      flavor: 'He\'s already thinking about mics. That\'s Patrick.',
      category: 'quality',
      statDeltas: { episodeQuality: 5, stress: -5 },
      flagsSet: {},
      prerequisites: [],
      available: (s) => true,
      scene: {
        character: 'patrick', charColor: CHAR_COLORS.patrick,
        dialogue: 'If it\'s remote we\'re going to need to walk them through Zencastr. If they\'re local I can get the 87a on them. What are we thinking?',
        narrator: 'Patrick already has a plan. He always has a plan. He just wants you to confirm which one to execute. You confirm. He nods. This is how the two of you have always worked.'
      }
    },

    d2_legal_clearance: {
      id: 'd2_legal_clearance', day: 2, cost: 2,
      label: 'Run the Source by Legal',
      flavor: 'A whistleblower with documents means a call to the Slate legal team. Better now than Thursday.',
      category: 'quality',
      statDeltas: { stress: 10 },
      flagsSet: { legalCleared: true },
      prerequisites: [],
      available: (s) => s.sourceSecured,
      scene: {
        character: 'evan', charColor: CHAR_COLORS.evan,
        dialogue: 'Legal comes back with four questions and one concern. The concern is about how the documents were obtained. You write a memo. The memo takes ninety minutes.',
        narrator: 'No red flags. For now. They want to see the documents before anything goes live. You send a note to Jordan. She does not respond immediately. You add it to the list of things to worry about.'
      }
    },

    d2_marcus_call: {
      id: 'd2_marcus_call', day: 2, cost: 1,
      label: 'Take the Call from Marcus',
      flavor: 'He called Paige. Now he wants you.',
      category: 'sponsor',
      statDeltas: { sponsorSat: 5, stress: 10 },
      flagsSet: {},
      prerequisites: [],
      available: (s) => s.storyAngle === 'whistleblower',
      scene: {
        character: 'marcus', charColor: CHAR_COLORS.marcus,
        dialogue: 'Look, I just want to flag that some of our brand safety criteria could be in tension with certain kinds of AI-critical framing. I\'m sure you understand. Just — let\'s stay in communication.',
        narrator: 'You listen. You say "thanks for flagging." You hang up. Paige Slacks you a minute later: "Marcus called me too." You type back one word: "Yeah."'
      }
    },

    d2_paige_budget_talk: {
      id: 'd2_paige_budget_talk', day: 2, cost: 1,
      label: 'Talk to Paige About the Revenue Target',
      flavor: 'She didn\'t bring it up in the pitch. She\'s going to bring it up now.',
      category: 'general',
      statDeltas: { stress: 8 },
      flagsSet: {},
      prerequisites: [],
      available: (s) => s.storyAngle === 'whistleblower',
      scene: {
        character: 'paige', charColor: CHAR_COLORS.paige,
        dialogue: 'I\'m not asking you to kill it. I\'m asking you to think about whether we can do both. Lizzie\'s story and Vanta staying happy. It\'s not always a binary.',
        narrator: 'You hear her. She\'s not wrong that the budget matters. You tell her you\'ll think about it. On the walk back to your desk you think about it, and you already know what you think.'
      }
    },

    d2_leave_early: {
      id: 'd2_leave_early', day: 2, cost: 1,
      label: 'Head Out Before 7',
      flavor: 'The guest is booked. There\'s nothing else you can do tonight.',
      category: 'stress-relief',
      statDeltas: { stress: -12 },
      flagsSet: {},
      prerequisites: [],
      available: (s) => s.guestBooked,
      scene: {
        character: 'evan', charColor: CHAR_COLORS.evan,
        dialogue: 'Patrick is still at his desk when you leave. He waves without looking up. That\'s your cue.',
        narrator: 'Some nights you leave and the work lets you go. Tonight is one of those nights. You don\'t check email until the morning. It\'s a small kind of discipline.'
      }
    },

    // ── DAY 3: RESEARCH ──────────────────────────────────────────────

    d3_deep_research: {
      id: 'd3_deep_research', day: 3, cost: 3,
      label: 'Four-Hour Research Block',
      flavor: 'Phone off, headphones on, every tab open at once. This is what the job is.',
      category: 'quality',
      statDeltas: { episodeQuality: 16, hostPrep: 8, stress: 12 },
      flagsSet: {},
      prerequisites: [],
      available: (s) => true,
      scene: {
        character: 'evan', charColor: CHAR_COLORS.evan,
        dialogue: 'You surface at 2pm with eleven pages of notes, a cold coffee, and three leads you didn\'t have this morning.',
        narrator: 'The research is good. Better than good — it changes the shape of the questions. You feel the episode taking form in your head like something geological, layer by layer.'
      }
    },

    d3_quick_research: {
      id: 'd3_quick_research', day: 3, cost: 1,
      label: '90-Minute Research Sprint',
      flavor: 'Not ideal, but you\'ve done more with less.',
      category: 'quality',
      statDeltas: { episodeQuality: 6, stress: 5 },
      flagsSet: {},
      prerequisites: [],
      available: (s) => true,
      scene: {
        character: 'evan', charColor: CHAR_COLORS.evan,
        dialogue: 'You hit the key sources. You know the shape of the story. It\'s a thinner brief than you\'d like, but Paige won\'t be able to tell on the final product.',
        narrator: 'Maybe. Lizzie will be able to tell. Lizzie can always tell. You make a note to write tighter questions to compensate.'
      }
    },

    d3_write_questions: {
      id: 'd3_write_questions', day: 3, cost: 2,
      label: "Write Lizzie's Question Sheet",
      flavor: 'You\'ll write forty. She\'ll use twelve. The unused twenty-eight still matter.',
      category: 'host',
      statDeltas: { hostPrep: 16, episodeQuality: 8 },
      flagsSet: { hostBriefed: true },
      prerequisites: [],
      available: (s) => s.actionsCompletedToday.includes('d3_deep_research') || s.actionsCompletedToday.includes('d3_quick_research') || s.actionsCompletedAllWeek.includes('d3_deep_research') || s.actionsCompletedAllWeek.includes('d3_quick_research'),
      scene: {
        character: 'lizzie', charColor: CHAR_COLORS.lizzie,
        dialogue: 'This is good. This one, I\'m moving to the top. This one — I want to hold this until the end, it\'s the question with nowhere to hide. And this one I\'m cutting. It answers itself.',
        narrator: 'She marks up your sheet in three colors. You feel a small, private sting at the cuts and then realize the three she starred are the three you\'d have starred too. Trust the process.'
      }
    },

    d3_jordan_preinterview: {
      id: 'd3_jordan_preinterview', day: 3, cost: 2,
      label: 'Pre-Interview Call with Jordan',
      flavor: 'She\'ll be more forthcoming by phone than she was on the first call. These things take warming up.',
      category: 'source',
      statDeltas: { sourceTrust: 14, episodeQuality: 9, stress: 10 },
      flagsSet: {},
      prerequisites: [],
      available: (s) => s.sourceSecured,
      scene: {
        character: 'jordan', charColor: CHAR_COLORS.jordan,
        dialogue: 'They knew about the model errors six months before the public launch. There\'s a presentation. I have the slides. They document everything because they thought it made them look thorough. It doesn\'t.',
        narrator: 'You take notes as fast as you can. She talks for forty minutes. At the end she says "I\'ve never told anyone this amount before." You believe her. The weight of what you\'re now holding is not small.'
      }
    },

    d3_jordan_docs: {
      id: 'd3_jordan_docs', day: 3, cost: 3,
      label: "Review Jordan's Leaked Documents",
      flavor: '48 pages. She sends them encrypted. You open them and your afternoon disappears.',
      category: 'source',
      statDeltas: { episodeQuality: 22, sourceTrust: 6, stress: 16 },
      flagsSet: { publishedLeakedDocs: true },
      prerequisites: [],
      available: (s) => s.actionsCompletedToday.includes('d3_jordan_preinterview') || s.actionsCompletedAllWeek.includes('d3_jordan_preinterview'),
      scene: {
        character: 'jordan', charColor: CHAR_COLORS.jordan,
        dialogue: 'The highlighted sections are the ones legal hasn\'t seen. Page 31 is the one that matters. They called it a "known limitation." They shipped it anyway.',
        narrator: 'Your hands are doing the thing where they move faster than your brain. You forward one page to Paige with no message. She calls you three minutes later. She doesn\'t say anything for a second. Then: "Yeah."'
      }
    },

    d3_resist_marcus: {
      id: 'd3_resist_marcus', day: 3, cost: 1,
      label: 'Push Back on Marcus\'s Note',
      flavor: 'He sent three paragraphs about "editorial alignment." You\'re going to respond to it.',
      category: 'sponsor',
      statDeltas: { sponsorSat: -14, audienceTrust: 9, episodeQuality: 5, stress: 10 },
      flagsSet: { resistedSponsor: true },
      prerequisites: [],
      available: (s) => s.storyAngle === 'whistleblower' && !s.actionsCompletedToday.includes('d3_accommodate_marcus'),
      scene: {
        character: 'evan', charColor: CHAR_COLORS.evan,
        dialogue: 'Thanks for the feedback, Marcus. We\'ll keep editorial decisions in-house.',
        narrator: 'You send the email. It takes eleven seconds to write. Three minutes later, Paige Slacks you: "We should talk." You send back a thumbs up. You don\'t talk until tomorrow.'
      }
    },

    d3_accommodate_marcus: {
      id: 'd3_accommodate_marcus', day: 3, cost: 1,
      label: 'Soften the Angle for Marcus',
      flavor: 'He wants less Axiom, more "industry context." Paige thinks it\'s worth considering.',
      category: 'sponsor',
      statDeltas: { sponsorSat: 16, episodeQuality: -10, audienceTrust: -6 },
      flagsSet: {},
      prerequisites: [],
      available: (s) => s.storyAngle === 'whistleblower' && !s.actionsCompletedToday.includes('d3_resist_marcus'),
      scene: {
        character: 'evan', charColor: CHAR_COLORS.evan,
        dialogue: 'I hear you on the framing. We can look at making the Axiom piece more of a case study within a broader industry narrative.',
        narrator: 'The words feel like nothing on your tongue. You hit send. Marcus replies with two thumbs up emojis. You close your laptop and go get another coffee. You stand in the kitchen for longer than you need to.'
      }
    },

    d3_check_okafor: {
      id: 'd3_check_okafor', day: 3, cost: 1,
      label: 'Check in with Dr. Okafor',
      flavor: 'She\'s been reading the brief. She might have something to add.',
      category: 'quality',
      statDeltas: { hostPrep: 8, episodeQuality: 6 },
      flagsSet: {},
      prerequisites: [],
      available: (s) => s.actionsCompletedAllWeek.includes('d2_book_okafor'),
      scene: {
        character: 'lena', charColor: CHAR_COLORS.lena,
        dialogue: 'I pulled three papers that might be useful background. Also — I\'ve been in conversation with a researcher at Axiom who is not happy. Not the same person, but adjacent.',
        narrator: 'She sends you a document. You add two things to Lizzie\'s question sheet. Dr. Okafor always has something useful. That\'s why you booked her.'
      }
    },

    d3_leave_early: {
      id: 'd3_leave_early', day: 3, cost: 1,
      label: 'Wrap at 5pm',
      flavor: 'Tomorrow is tape day. You need to be good tomorrow.',
      category: 'stress-relief',
      statDeltas: { stress: -13 },
      flagsSet: {},
      prerequisites: [],
      available: (s) => s.hostBriefed,
      scene: {
        character: 'evan', charColor: CHAR_COLORS.evan,
        dialogue: 'You put your notebook in your bag. You think about what you\'d change if you had more time. Not much. That\'s a good sign.',
        narrator: 'You\'re home before it\'s dark. You don\'t think about work. You think about tape day, but that\'s different. That\'s the job.'
      }
    },

    // ── DAY 4: TAPE ──────────────────────────────────────────────────

    d4_morning_prep: {
      id: 'd4_morning_prep', day: 4, cost: 1,
      label: 'Morning Production Check',
      flavor: 'Run through the question sheet. Check the setup. Drink something.',
      category: 'general',
      statDeltas: { hostPrep: 6, stress: -6 },
      flagsSet: {},
      prerequisites: [],
      available: (s) => true,
      scene: {
        character: 'patrick', charColor: CHAR_COLORS.patrick,
        dialogue: 'Levels are good. I checked both channels. If it\'s remote, they\'ll have the guide email. If they ignore the guide email, we\'ll fix it in the gain.',
        narrator: 'Patrick already has a coffee waiting. He\'s run through the check twice. This is what it looks like when a production works the way it should. You take a breath. You\'re ready.'
      }
    },

    d4_lizzie_pre_tape: {
      id: 'd4_lizzie_pre_tape', day: 4, cost: 1,
      label: 'Pre-Tape Check-In with Lizzie',
      flavor: 'Five minutes before she goes in. She likes this part.',
      category: 'host',
      statDeltas: { hostPrep: 11, stress: -5 },
      flagsSet: {},
      prerequisites: [],
      available: (s) => s.hostBriefed,
      scene: {
        character: 'lizzie', charColor: CHAR_COLORS.lizzie,
        dialogue: 'I want to start with the timeline question and leave the documents question for the second half when they\'re warmer. Trust me on that one.',
        narrator: 'She\'s right. You adjust the order on your sheet. She adjusts something in her notes. For a few minutes you\'re both just two people doing the thing very carefully. It\'s a good feeling.'
      }
    },

    d4_tape_main: {
      id: 'd4_tape_main', day: 4, cost: 2, isMandatory: true,
      label: '[ RECORD ] Main Interview',
      flavor: 'The tape rolls. This is it.',
      category: 'quality',
      statDeltas: { episodeQuality: 12, stress: 10 },
      flagsSet: { tapeWentWell: true },
      prerequisites: [],
      available: (s) => s.guestBooked,
      scene: {
        character: 'lizzie', charColor: CHAR_COLORS.lizzie,
        dialogue: 'Tell me about the moment you decided this couldn\'t stay internal.',
        narrator: 'The tape rolls. You watch through the glass as Lizzie leans in. The guest is talking. Patrick gives you a look. A good look. You write down a timestamp. Then another. Then you stop writing and just listen.'
      }
    },

    d4_second_take: {
      id: 'd4_second_take', day: 4, cost: 2,
      label: 'Go for a Second Take',
      flavor: 'The first pass had everything except the answer to one key question. You want it.',
      category: 'quality',
      statDeltas: { episodeQuality: 11, stress: 10 },
      flagsSet: {},
      prerequisites: [],
      available: (s) => s.actionsCompletedToday.includes('d4_tape_main'),
      scene: {
        character: 'lizzie', charColor: CHAR_COLORS.lizzie,
        dialogue: 'Sorry — I need to come back to one thing. I want to make sure we get this right.',
        narrator: 'The guest agrees. The second take runs twelve minutes. The answer Lizzie pulls out in minute nine is the one you\'ll put in the edit. Patrick calls it clean. You call it the episode.'
      }
    },

    d4_lizzie_solo: {
      id: 'd4_lizzie_solo', day: 4, cost: 1,
      label: 'Tape Lizzie Solo Notes',
      flavor: 'Her voice in solo mode is different. Better, sometimes. More direct.',
      category: 'quality',
      statDeltas: { episodeQuality: 8, hostPrep: 5 },
      flagsSet: {},
      prerequisites: [],
      available: (s) => s.actionsCompletedToday.includes('d4_tape_main'),
      scene: {
        character: 'lizzie', charColor: CHAR_COLORS.lizzie,
        dialogue: 'What I keep thinking about is: who does this actually affect? Not the companies. The people who used it.',
        narrator: 'She records three minutes. You\'ll use ninety seconds of it. It\'ll be the framing of the whole episode. Sometimes the best thing in an episode is the host thinking out loud.'
      }
    },

    d4_debrief_paige: {
      id: 'd4_debrief_paige', day: 4, cost: 1,
      label: 'Debrief with Paige',
      flavor: 'She was listening. She always is.',
      category: 'quality',
      statDeltas: { episodeQuality: 6, stress: -8 },
      flagsSet: {},
      prerequisites: [],
      available: (s) => s.actionsCompletedToday.includes('d4_tape_main'),
      scene: {
        character: 'paige', charColor: CHAR_COLORS.paige,
        dialogue: 'The moment at 23:40 is the one. Build to it. Everything before is setup, everything after is landing. Don\'t let the edit lose that shape.',
        narrator: 'She identified the same moment you did. And she already knows how to cut around it. You\'ve worked together long enough that the debrief takes eight minutes and covers everything.'
      }
    },

    d4_patrick_audio: {
      id: 'd4_patrick_audio', day: 4, cost: 1,
      label: 'Audio Review with Patrick',
      flavor: 'He caught something in the second track. You want to know what.',
      category: 'quality',
      statDeltas: { episodeQuality: 7 },
      flagsSet: {},
      prerequisites: [],
      available: (s) => s.actionsCompletedToday.includes('d4_tape_main'),
      scene: {
        character: 'patrick', charColor: CHAR_COLORS.patrick,
        dialogue: 'There\'s a section around the nineteen-minute mark where their connection dipped. I can pull it up. We either re-record that sixty seconds tomorrow or I EQ it. Both are doable.',
        narrator: 'You listen to the section. It\'s manageable. Patrick has already sketched three options. You pick the cleanest one. He starts work. This is what it means to produce with someone you trust.'
      }
    },

    d4_jordan_checkin: {
      id: 'd4_jordan_checkin', day: 4, cost: 1,
      label: 'Check In with Jordan After Tape',
      flavor: 'She listened remotely. She\'s either relieved or terrified. Maybe both.',
      category: 'source',
      statDeltas: { sourceTrust: 9, stress: 5 },
      flagsSet: {},
      prerequisites: [],
      available: (s) => s.sourceSecured && s.actionsCompletedToday.includes('d4_tape_main'),
      scene: {
        character: 'jordan', charColor: CHAR_COLORS.jordan,
        dialogue: 'She asked the right questions. I didn\'t think — I thought it would feel different. I thought I\'d feel more scared. I feel like somebody finally knows.',
        narrator: 'Her voice is quieter than it was on Tuesday. The adrenaline has leveled off into something more like resolution. You tell her the story is solid. You mean it.'
      }
    },

    d4_legal_review: {
      id: 'd4_legal_review', day: 4, cost: 2,
      label: 'Send Tape Excerpt to Legal',
      flavor: 'The documents are in the tape. Legal needs to hear it before Friday.',
      category: 'quality',
      statDeltas: { stress: 13 },
      flagsSet: {},
      prerequisites: [],
      available: (s) => s.publishedLeakedDocs && s.actionsCompletedToday.includes('d4_tape_main'),
      scene: {
        character: 'evan', charColor: CHAR_COLORS.evan,
        dialogue: 'Legal comes back with concerns about three lines and a demand to see the original documents. You send a memo to Paige. Paige calls the Slate legal team directly.',
        narrator: 'There will be a decision to make on Friday. You can feel it sitting at the edge of the week like a deadline with teeth. You write it down so you don\'t forget: it\'s there waiting for you.'
      }
    },

    d4_resist_paige: {
      id: 'd4_resist_paige', day: 4, cost: 1,
      label: 'Hold Your Position with Paige',
      flavor: 'She brings up Marcus again. You tell her where you stand.',
      category: 'sponsor',
      statDeltas: { sponsorSat: -10, audienceTrust: 8, stress: 9 },
      flagsSet: { resistedSponsor: true },
      prerequisites: [],
      available: (s) => s.storyAngle === 'whistleblower' && !s.actionsCompletedToday.includes('d4_yield_paige'),
      scene: {
        character: 'paige', charColor: CHAR_COLORS.paige,
        dialogue: 'I hear you. I just need you to understand what it costs. Not philosophically — actually, numerically.',
        narrator: 'You hear the number. It\'s not nothing. You tell her the story is what it is. She nods. She doesn\'t argue. But she doesn\'t look happy either, and you\'ll remember that look for a while.'
      }
    },

    d4_yield_paige: {
      id: 'd4_yield_paige', day: 4, cost: 1,
      label: 'Give Paige What She Needs',
      flavor: 'She has targets. The show needs sponsors. You can find a middle ground.',
      category: 'sponsor',
      statDeltas: { sponsorSat: 12, episodeQuality: -6, stress: -5 },
      flagsSet: {},
      prerequisites: [],
      available: (s) => s.storyAngle === 'whistleblower' && !s.actionsCompletedToday.includes('d4_resist_paige'),
      scene: {
        character: 'paige', charColor: CHAR_COLORS.paige,
        dialogue: 'I\'m not asking you to gut it. Just — soften the opening. Make it less of a direct line to Axiom in the first three minutes.',
        narrator: 'You say okay. It\'s a small concession. You tell yourself it\'s a small concession. Paige looks relieved. She calls Marcus. You go back to your desk and stare at your timeline for longer than you need to.'
      }
    },

    d4_team_drinks: {
      id: 'd4_team_drinks', day: 4, cost: 1,
      label: 'End-of-Tape-Day Drinks',
      flavor: 'The tape is done. This is a tradition for a reason.',
      category: 'stress-relief',
      statDeltas: { stress: -16, audienceTrust: 4 },
      flagsSet: {},
      prerequisites: [],
      available: (s) => s.actionsCompletedToday.includes('d4_tape_main'),
      scene: {
        character: 'patrick', charColor: CHAR_COLORS.patrick,
        dialogue: 'I\'m going to say something I don\'t say often: I think this one is really good. Like, actually good.',
        narrator: 'Patrick says this maybe twice a year. You drink the rest of your beer and don\'t say anything. You don\'t need to. The week has one day left and you both know the hard part is over.'
      }
    },

    // ── DAY 5: PUBLISH ───────────────────────────────────────────────

    d5_rough_cut: {
      id: 'd5_rough_cut', day: 5, cost: 2,
      label: 'Assemble the Rough Cut',
      flavor: 'Lay the tape in sequence. See what you have.',
      category: 'quality',
      statDeltas: { episodeQuality: 8, stress: 10 },
      flagsSet: {},
      prerequisites: [],
      available: (s) => s.tapeWentWell,
      scene: {
        character: 'evan', charColor: CHAR_COLORS.evan,
        dialogue: 'First cut runs 47 minutes. You\'re going to have to cut 19 of them. That\'s fine. 47 is too long. 28 is the shape.',
        narrator: 'You know where the cuts are. You\'ve always known where the cuts are. The rough cut is the map. The fine edit is where the episode actually lives.'
      }
    },

    d5_fine_edit: {
      id: 'd5_fine_edit', day: 5, cost: 2,
      label: 'Fine Edit with Paige',
      flavor: 'Four hours. You\'ll hate three decisions and love the rest.',
      category: 'quality',
      statDeltas: { episodeQuality: 16, hostPrep: 5, stress: 12 },
      flagsSet: { mixPolished: true },
      prerequisites: [],
      available: (s) => s.actionsCompletedToday.includes('d5_rough_cut') || s.actionsCompletedAllWeek.includes('d5_rough_cut'),
      scene: {
        character: 'paige', charColor: CHAR_COLORS.paige,
        dialogue: 'Cut the section at 14 minutes. I know it\'s good but it kills the pace. Take the listener\'s hand at minute 20 — they need to know where they\'re going. That\'s the edit.',
        narrator: 'You work. Paige works. You disagree twice and she\'s right both times. At the end it\'s 28 minutes and it sounds like a real episode. You sit back. Patrick leans in and listens to the last five minutes without being asked.'
      }
    },

    d5_show_notes: {
      id: 'd5_show_notes', day: 5, cost: 2,
      label: 'Write the Show Notes',
      flavor: 'Good show notes find new listeners. Most podcasts skip this.',
      category: 'general',
      statDeltas: { audienceTrust: 13, episodeQuality: 5 },
      flagsSet: { showNotesPublished: true },
      prerequisites: [],
      available: (s) => s.actionsCompletedToday.includes('d5_rough_cut') || s.actionsCompletedAllWeek.includes('d5_rough_cut'),
      scene: {
        character: 'evan', charColor: CHAR_COLORS.evan,
        dialogue: 'You write them like the episode deserves to be found. Not a list of timestamps. An argument for why a stranger should listen.',
        narrator: 'Four hundred words. You include the context someone would need if they came to this cold. You add the documents link with a note about what it is. You think about the person who\'ll read this on a Tuesday and decide to hit play.'
      }
    },

    d5_legal_cuts: {
      id: 'd5_legal_cuts', day: 5, cost: 1,
      label: "Accept Legal's Cuts",
      flavor: 'They want two lines removed. You can live with two lines.',
      category: 'quality',
      statDeltas: { stress: 10, episodeQuality: -9 },
      flagsSet: { publishedLeakedDocs: false },
      prerequisites: [],
      available: (s) => s.actionsCompletedAllWeek.includes('d4_legal_review') && !s.actionsCompletedToday.includes('d5_fight_legal'),
      scene: {
        character: 'evan', charColor: CHAR_COLORS.evan,
        dialogue: 'You remove the lines. The story still holds. Mostly.',
        narrator: 'The cuts hurt less than you expected and more than you\'ll admit. You send the revised file. Legal says good. Jordan doesn\'t know yet. You\'ll call her after publication.'
      }
    },

    d5_fight_legal: {
      id: 'd5_fight_legal', day: 5, cost: 2,
      label: "Push Back on Legal",
      flavor: 'You have Paige\'s partial support and a very clear argument.',
      category: 'quality',
      statDeltas: { stress: 20, episodeQuality: 6, sourceTrust: 10 },
      flagsSet: { resistedSponsor: true },
      prerequisites: [],
      available: (s) => s.actionsCompletedAllWeek.includes('d4_legal_review') && !s.actionsCompletedToday.includes('d5_legal_cuts'),
      scene: {
        character: 'paige', charColor: CHAR_COLORS.paige,
        dialogue: 'I\'m backing Evan on this one. The documents are a matter of public interest. We keep the first line. The second line we\'ll modify. Not remove — modify.',
        narrator: 'Legal holds on one thing, concedes on another. The episode goes out with the key line intact. It costs you two hours and one future awkward meeting with the legal team. You decide it\'s worth it.'
      }
    },

    d5_social_clips: {
      id: 'd5_social_clips', day: 5, cost: 1,
      label: 'Pull Clips for Social',
      flavor: 'The three-second moment that makes someone stop scrolling.',
      category: 'general',
      statDeltas: { audienceTrust: 10 },
      flagsSet: {},
      prerequisites: [],
      available: (s) => s.actionsCompletedToday.includes('d5_rough_cut') || s.actionsCompletedToday.includes('d5_fine_edit') || s.actionsCompletedAllWeek.includes('d5_rough_cut'),
      scene: {
        character: 'evan', charColor: CHAR_COLORS.evan,
        dialogue: 'There\'s a moment at 22:14 where the guest says "they knew" and then just — stops. That\'s the clip.',
        narrator: 'Patrick edits the vertical version in eleven minutes. Lizzie approves it instantly. The clip goes up twenty minutes before the episode. By the time the episode drops, 4,000 people have already heard the three-second version of the story.'
      }
    },

    d5_lizzie_approval: {
      id: 'd5_lizzie_approval', day: 5, cost: 1,
      label: 'Send Lizzie the Final Cut',
      flavor: 'She\'ll reply in minutes. She always does on publish day.',
      category: 'host',
      statDeltas: { hostPrep: 5, episodeQuality: 5 },
      flagsSet: {},
      prerequisites: [],
      available: (s) => s.actionsCompletedToday.includes('d5_fine_edit'),
      scene: {
        character: 'lizzie', charColor: CHAR_COLORS.lizzie,
        dialogue: 'This is good. This is really good. The section at 20 minutes — that\'s the one. Thank you.',
        narrator: 'Seven words. "This is good. This is really good." You screenshot it. Not for anyone else — just for yourself, for the weeks when it doesn\'t feel like it.'
      }
    },

    d5_publish: {
      id: 'd5_publish', day: 5, cost: 1, isMandatory: true,
      label: '[ PUBLISH ]',
      flavor: 'The episode goes live. The week ends.',
      category: 'quality',
      statDeltas: { audienceTrust: 8 },
      flagsSet: { showPublished: true },
      prerequisites: [],
      available: (s) => s.actionsCompletedToday.includes('d5_rough_cut') || s.actionsCompletedToday.includes('d5_fine_edit'),
      scene: {
        character: 'evan', charColor: CHAR_COLORS.evan,
        dialogue: 'You hit publish. You refresh the page. The tile is live in the feed. There it is.',
        narrator: 'Patrick nods. Paige texts: "It\'s up." Lizzie retweets it. You look at the episode tile in the feed — your name small, the show\'s name large, the title you wrote this morning when everything was still possible.'
      }
    },

  }, // end actions

  // ─────────────────────────────────────────────────────────────────
  // ENDINGS
  // ─────────────────────────────────────────────────────────────────
  endings: [
    {
      id: 'truth_costs',
      title: 'The Truth Costs Something',
      condition: (s) => s.sourceSecured && s.publishedLeakedDocs && s.legalCleared && s.audienceTrust >= 65,
      narrative: 'The episode goes up at 6am. By 9am, three journalists have called Jordan directly. By noon, Axiom AI is trending. Marcus sends Paige a formal letter withdrawing from the sponsorship. Paige calls you. She doesn\'t sound happy, exactly. But she doesn\'t sound unhappy either. "This is the episode people will write about," she says. "Not the show. The episode." You call Jordan. She picks up immediately. She says: "Thank you." You say: "You did this." She says: "We did."',
      quotes: [
        { char: 'Jordan Chu', text: 'I didn\'t know if anyone would actually run it. I didn\'t know if it would matter.' },
        { char: 'Lizzie O\'Leary', text: 'This is what we\'re here for. I wish I could say that more often.' },
        { char: 'Paige Osburn', text: 'Marcus is out. The waiting list for that slot is already full. For the record.' },
      ]
    },
    {
      id: 'integrity_anyway',
      title: 'Integrity Anyway',
      condition: (s) => s.resistedSponsor && s.episodeQuality >= 65 && s.audienceTrust >= 55,
      narrative: 'You held the line. The episode is honest — not the version Marcus wanted, not the softened thing Paige floated on Wednesday. The real one. 67,000 listens in the first 48 hours. Marcus calls Paige and Paige forwards you the call log without comment. The listeners notice when a story is told straight. Not all of them, not loudly. But enough. Enough that it matters.',
      quotes: [
        { char: 'Paige Osburn', text: 'I still think we took a revenue hit we didn\'t have to take. But the response... okay. I hear it.' },
        { char: 'Patrick Fort', text: 'Nobody\'s going to say it out loud but this is the one people are going to cite.' },
        { char: 'Lizzie O\'Leary', text: 'I just want to do more of these.' },
      ]
    },
    {
      id: 'burnout_spiral',
      title: 'Out of Office (Indefinitely)',
      condition: (s) => s.stress >= 85,
      narrative: 'The episode goes up. It\'s good. You know it\'s good. But you\'re sitting at your desk with your hands in your lap and you don\'t feel anything except the particular numbness that arrives when you\'ve been at maximum capacity for too many days in a row. Paige says "great work." Patrick waves. Lizzie tweets it. You look at the screen for ten minutes. Then you open a blank document and type: "Next week I am going to leave by 6pm every day." You save it. You\'ve written this document before. This time you mean it.',
      quotes: [
        { char: 'Patrick Fort', text: 'Hey. Good work. Go home.' },
        { char: 'Paige Osburn', text: 'Take the weekend. Genuinely.' },
        { char: 'Lizzie O\'Leary', text: 'You okay? You look a little... checked out. Which is fine. You earned checked out.' },
      ]
    },
    {
      id: 'breakout_episode',
      title: 'The One They\'ll Remember',
      condition: (s) => s.episodeQuality >= 80 && s.audienceTrust >= 70 && s.mixPolished,
      narrative: '100,000 listens in four days. The Ringer writes it up. Two different podcasts invite Lizzie on to talk about it. Paige gets a note from the Slate publisher. You\'re in the middle of a production meeting the following Monday when you realize: this is what you went into this job to do. Not every week, obviously. But once. At least once. This was the once.',
      quotes: [
        { char: 'Lizzie O\'Leary', text: 'I keep thinking about what made it work. I think it was the question at minute twenty. Everything after that just fell open.' },
        { char: 'Paige Osburn', text: 'Pull up the analytics. Actually pull them up. I want you to see this.' },
        { char: 'Marcus Webb', text: '...Genuinely impressed with how it came together. We\'d love to discuss Q3. — M.' },
      ]
    },
    {
      id: 'editorial_capture',
      title: 'Brought to You By Vanta',
      condition: (s) => s.sponsorSat >= 80 && s.episodeQuality < 65,
      narrative: 'Marcus tweets a link from the official Vanta account with the caption: "Proud to support journalism that matters." The episode is fine. It\'s well-produced, it\'s competent, it\'s safe. The Axiom stuff is in there — lightly, in the second act, framed as "one example." 41,000 listens. Paige hits her quarterly target. Marcus already has next quarter\'s talking points ready. You write next week\'s pitch. You don\'t think about Wednesday for a while. Then you do.',
      quotes: [
        { char: 'Marcus Webb', text: 'Really appreciate how this came together. The team here loved it. Great framing.' },
        { char: 'Paige Osburn', text: 'We hit the number. That matters. I\'m not going to pretend it doesn\'t matter.' },
        { char: 'Patrick Fort', text: 'It\'s a good episode. You know what it is.' },
      ]
    },
    {
      id: 'solid_week',
      title: 'Good Work, Nobody Noticed',
      condition: () => true, // fallback
      narrative: 'The episode is up. 45,000 listens in the first week. Two listener emails that are just: "Thank you for covering this." Paige says "nice job" in the Slack channel and moves on to next week. Patrick has already moved on to next week. Lizzie is already on the phone about next week. The world does not stop for a decent podcast episode. You make a list for next week. The list has seven items. You cross one off immediately because it was already done.',
      quotes: [
        { char: 'Paige Osburn', text: 'Solid week. This is what we do. Next week let\'s talk about the climate angle.' },
        { char: 'Patrick Fort', text: 'I thought the thing at minute twenty-two was the best thing we\'ve done in a while, for what it\'s worth.' },
        { char: 'Lizzie O\'Leary', text: 'Good episode. I liked it. On to the next.' },
      ]
    },
  ],

  // ─────────────────────────────────────────────────────────────────
  // TICKER LINES (per day)
  // ─────────────────────────────────────────────────────────────────
  tickers: {
    title: [
      'WHAT NEXT: TBD — A SLATE PODCAST  ///  TECHNOLOGY. SOCIETY. DEADLINES.  ///',
    ],
    1: [
      'MONDAY: THE MOST DANGEROUS DAY IN PODCAST PRODUCTION  ///  FOUR STORY IDEAS  ///  ONE TIMESLOT  ///  LIZZIE O\'LEARY: REPORTEDLY ON HER SECOND COFFEE  ///  PAIGE OSBURN: HAS ALREADY CIRCLED TWO  ///  PITCH MEETING: IN PROGRESS  ///',
    ],
    2: [
      'TUESDAY: GUEST BOOKING UNDERWAY  ///  SOURCES: NOTORIOUSLY HARD TO REACH, IMPOSSIBLE TO UN-BOOK  ///  JORDAN CHU: STATUS UNKNOWN  ///  VANTA: "EXCITED TO BE A PART OF THIS CONVERSATION"  ///  DR. LENA OKAFOR: CURRENTLY ACCESSIBLE  ///  TIMELINE: TAPE IS THURSDAY  ///',
    ],
    3: [
      'WEDNESDAY: RESEARCH DAY  ///  QUESTION SHEET DUE BY EOD  ///  SPONSOR NOTE RECEIVED: "EDITORIAL ALIGNMENT"  ///  TABS OPEN: TOO MANY  ///  PAIGE OSBURN: ON A CALL WITH SOMEONE YOU DON\'T RECOGNIZE  ///  LIZZIE O\'LEARY: NEEDS THAT QUESTION SHEET  ///',
    ],
    4: [
      'THURSDAY: TAPE DAY  ///  MICS ARE HOT: PLEASE DO NOT MUTTER ABOUT MARCUS  ///  LIZZIE O\'LEARY: IN THE BUILDING, COFFEE ACQUIRED  ///  PATRICK FORT: ALREADY RAN LEVELS TWICE  ///  THE TAPE WILL TELL YOU WHAT THE EPISODE IS  ///',
    ],
    5: [
      'FRIDAY: EDIT AND PUBLISH  ///  THE BUTTON AT THE END OF THE TUNNEL  ///  ROUGH CUT: PENDING  ///  LEGAL: STANDING BY  ///  MARCUS WEBB: WATCHING  ///  SHOW NOTES: SOMEONE HAS TO WRITE THEM  ///  DOWNLOADS: INCOMING  ///',
    ],
  },

  // ─────────────────────────────────────────────────────────────────
  // STAT DEFINITIONS (for display)
  // ─────────────────────────────────────────────────────────────────
  statDefs: [
    { key: 'episodeQuality', label: 'QUALITY',     sticky: 'blue',   short: 'EQ' },
    { key: 'hostPrep',       label: 'HOST PREP',   sticky: 'green',  short: 'HP' },
    { key: 'sourceTrust',    label: 'SOURCE',      sticky: 'yellow', short: 'ST' },
    { key: 'audienceTrust',  label: 'AUDIENCE',    sticky: 'purple', short: 'AT' },
    { key: 'sponsorSat',     label: 'SPONSOR SAT', sticky: 'orange', short: 'SS' },
    { key: 'stress',         label: 'STRESS',      sticky: 'red',    short: 'SX' },
  ],

};
