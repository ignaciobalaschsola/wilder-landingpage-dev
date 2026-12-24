// The storyboard for "See it in action", and the six photographs for Home › How it works, as data.
// One shot = what the photograph shows, a rough sketch (drawn by sketch.js), the app screen that sits on it
// (in colour, drawn by code, never by the video model), what moves, which tool makes it, and the prompts.
// Rough on purpose (Ignacio, 5 Dec 2026): it is for agreeing the story before any picture is paid for.
// Names: Max is the one we follow; Ana, Lea and Ben are his friends, the same three as on Home's sample
// phone ("You, Ana, Lea and Ben"). Max is a placeholder name.
window.WilderStoryboard = (() => {
  // Ines's line, 3 Dec 2026: retro is the energy of the photograph, the people and their things are now.
  const STYLE = "Realistic black-and-white photograph, 35mm film grain, hard side light, deep blacks, tight considered crop with empty space. The people are contemporary, in their mid-twenties, in contemporary vintage clothes, holding current smartphones. Candid, unposed. Not a fashion advertisement, not a stock photo, no period costume, no colour.";
  const MOTION = "Keep it black and white and photographic. Subtle, real motion only; the camera moves slowly; no morphing faces, no new people entering, no text appearing.";

  const story = [
    { id: "S0", act: "Opening", seconds: 6, tool: "code",
      title: "W · Wilder · A social network for travel · Trips, friends, ~~hassle~~",
      picture: "Unchanged: the W draws itself, the zoom into the W, the word Wilder, the line, the struck headline.",
      sketch: [["bg", 244, 236], ["note", 120, 96, "W  Wilder", 18]],
      app: null,
      motion: "Stays exactly as it is in code (opening/, intro.js). Not sent to any model.",
      prompt: null, fixes: ["Ines 3 Dec: W, Wilder and the line stay"] },

    { id: "S1", act: "Night", seconds: 5, tool: "runway",
      title: "00:40. Max can’t sleep.",
      picture: "Max lies on his bed in the dark, phone held above his face, its light the only light. Duvet, a charger cable, a glass of water. Seen from above.",
      sketch: [["bg", 70, 15], ["bed", 40, 100, 240], ["figure", 160, 104, 1.1, "lie", 230], ["phone", 128, 82, 1.1], ["light", 128, 90, 40, .5], ["cam", 270, 30, 230, 60]],
      app: { kind: "proposal", lines: ["Proposal", "You, Ana, Lea and Ben", "9–11 July · €300–400 each", "Interested?"] },
      motion: "Slow push-in from above. His thumb scrolls; the phone light flickers on his face. The proposal card slides up in the app overlay.",
      prompt: { still: "Overhead shot of a young man lying on his bed at night, lit only by the phone he holds above his face, rumpled white duvet, charger cable, glass of water on the floor. " + STYLE,
        motion: "Very slow push-in from directly above. His thumb scrolls twice, the screen light flickers softly on his face, he half-smiles. " + MOTION },
      fixes: ["TODO 1: follow one person, a guy in bed on his phone"] },

    { id: "S2", act: "Night", seconds: 3, tool: "runway",
      title: "His friends are free the same weekend.",
      picture: "Extreme close-up of his thumb above the screen, the glow on his knuckle.",
      sketch: [["bg", 60, 10], ["phone", 170, 95, 4.5], ["hand", 210, 120, 1.6], ["cam", 60, 150, 110, 120]],
      app: { kind: "swipe", lines: ["Interested", "→"] },
      motion: "Thumb swipes right; the card leaves to the right in colour (code). Macro, shallow focus.",
      prompt: { still: "Extreme macro close-up of a thumb over a glowing smartphone screen in a dark bedroom, shallow focus, the glow on the knuckle. " + STYLE,
        motion: "The thumb swipes right across the screen once, slowly. Focus breathes slightly. " + MOTION },
      fixes: ["TODO 8: no buttons; the story plays by scrolling"] },

    { id: "S3", act: "Night", seconds: 5, tool: "runway",
      title: "Ana, Lea and Ben say yes, each on their own.",
      picture: "Three frames side by side, the same minute: Ana on a night bus, Lea at a desk under a lamp, Ben in a kitchen with the fridge open. Each looks at a phone.",
      sketch: [["bg", 150, 40], ["figure", 53, 120, .9, "sit"], ["window", 15, 40, 76, 40, 120], ["phone", 62, 92, .8], ["figure", 160, 120, .9, "sit"], ["light", 150, 70, 30], ["phone", 170, 92, .8], ["figure", 266, 125, .9, "stand"], ["light", 290, 90, 30], ["phone", 276, 96, .8], ["panels", 3]],
      app: { kind: "threads", lines: ["Ana ✓", "Lea ✓", "Ben ✓"] },
      motion: "Three generated clips, each 4 s, played as a triptych. Over them, in code, the four coloured threads (blue, orange, teal, gold) run from Max to each of them: the four-rooms idea, now as photographs.",
      prompt: { still: "Three separate shots, same character style: (a) a young woman on a night bus, face lit by her phone, city lights streaked in the window; (b) a young woman at a desk under a single lamp, laptop closed, phone in hand; (c) a young man in a dark kitchen lit by the open fridge, reading his phone. " + STYLE,
        motion: "Each: the person reads, a small private smile, taps once. Camera still. " + MOTION },
      fixes: ["Four people everywhere (TODO 6)", "Keeps the four-rooms threads as code"] },

    { id: "S4", act: "When", seconds: 4, tool: "code",
      title: "Nobody asked “when works for everyone?”",
      picture: "No new photograph: S1 continues, slightly darker, and the phone screen comes forward.",
      sketch: [["bg", 60, 12], ["frame", 100, 20, 120, 140], ["phone", 160, 90, 5, true]],
      app: { kind: "calendar", lines: ["July 2027", "9 · 10 · 11 fit all four"] },
      motion: "In code: four calendars line up into one, 9–11 July lights up pink. This replaces the framed calendar board (rejected 3 Dec).",
      prompt: null, fixes: ["Ines 3 Dec: the calendar board is out", "TODO 8: no ‘Try a week’ buttons"] },

    { id: "S5", act: "The usual way", seconds: 4, tool: "runway",
      title: "The usual way: twenty tabs and one friend doing everything.",
      picture: "Contrast shot. A tired young woman at 2 a.m., laptop with a wall of tabs, a spreadsheet, sticky notes, three phones buzzing on the table.",
      sketch: [["bg", 150, 40], ["table", 40, 120, 240], ["laptop", 160, 120, 1.3], ["tabs", 128, 82, 24], ["figure", 160, 150, 1.2, "back", 30], ["paper", 70, 110, 22, 10, -10], ["paper", 240, 108, 22, 10, 8], ["phone", 90, 117, .6, false], ["phone", 230, 116, .6, false], ["note", 210, 40, "23 tabs", 10]],
      app: { kind: "tabs", lines: ["23 tabs", "Group chat: 148 unread"] },
      motion: "Slow lateral drift; she rubs her eyes; the counter of tabs ticks up in code.",
      prompt: { still: "Over-the-shoulder shot of a tired young woman at a kitchen table at 2 a.m., laptop screen crowded with browser tabs and a spreadsheet, sticky notes, two phones face up lighting up with messages. " + STYLE,
        motion: "Slow sideways drift. She rubs her eyes, a phone buzzes on the table. " + MOTION },
      fixes: ["TODO 1b: show the contrast, self-done vs agency-planned"] },

    { id: "S6", act: "Who plans it", seconds: 5, tool: "runway",
      title: "With Wilder, a travel agency plans it to a T.",
      picture: "A travel agent in a bright, modern office, headset on, pinning the last transfer time onto a printed day plan. Daylight, plants, a big screen with a map.",
      sketch: [["bg", 225, 120], ["window", 200, 15, 100, 80, 250], ["table", 30, 118, 200], ["figure", 110, 118, 1.2, "sit", 50], ["paper", 140, 108, 36, 10], ["paper", 182, 106, 30, 10, 6], ["laptop", 70, 118, 1], ["cam", 300, 160, 250, 130]],
      app: { kind: "brief", lines: ["Brief", "9–11 July · 4 travellers", "≤ €400 each · the sea, a hike", "Names hidden"] },
      motion: "The brief card (code) slides from Max’s phone side to this desk. Camera slowly dollies in; her pen ticks the transfer time.",
      prompt: { still: "A travel agent in her thirties in a bright, contemporary office, wireless headset, writing a pick-up time onto a printed day-by-day itinerary, laptop and a large monitor with a coastline map behind her, daylight from tall windows. " + STYLE,
        motion: "Slow dolly in. She writes '14:10' and ticks it, glances at the monitor. " + MOTION },
      fixes: ["TODO 1b: agency-booked = planned to a T"] },

    { id: "S7", act: "Who plans it", seconds: 4, tool: "higgsfield",
      title: "Two complete trips arrive, sealed.",
      picture: "Two sealed envelopes on the agency desk, then Max’s friends on a sofa looking at one phone together.",
      sketch: [["bg", 200, 90], ["sofa", 40, 110, 240], ["figure", 110, 128, 1, "sit"], ["figure", 150, 126, 1, "sit", 60], ["figure", 190, 128, 1, "sit"], ["figure", 228, 126, 1, "sit", 70], ["phone", 170, 96, .9], ["envelope", 50, 40, .9], ["envelope", 90, 46, .9]],
      app: { kind: "vote", lines: ["Offers", "Fjord & coast · €350", "Cabins & trails · €380", "Vote: 3 – 1"] },
      motion: "Higgsfield camera preset (slow dolly out) from the phone screen to the four on the sofa. Four small faces fill in on the vote in code.",
      prompt: { still: "Four friends in their twenties squeezed on a sofa, one holds a phone in the middle, the other three lean in laughing, a lamp behind them. " + STYLE,
        motion: "Dolly out from the phone screen to the four faces; one points at the screen. " + MOTION },
      fixes: ["Sealed offers; Wilder never picks"] },

    { id: "S8", act: "Go", seconds: 4, tool: "runway",
      title: "Each pays their own share. The agency is named first.",
      picture: "Four hands, four places: a tram, a café, a bed, a desk. Each thumb taps once.",
      sketch: [["bg", 170, 60], ["hand", 60, 120, 1], ["phone", 52, 96, .8], ["hand", 140, 120, 1], ["phone", 132, 96, .8], ["hand", 220, 120, 1], ["phone", 212, 96, .8], ["hand", 300, 120, 1], ["phone", 292, 96, .8], ["panels", 4]],
      app: { kind: "pay", lines: ["Organiser: [agency’s legal name]", "Your share €350", "✓ ✓ ✓ ✓"] },
      motion: "Four 2 s clips in a grid. Checkmarks fill one by one in code, in the four thread colours. The organiser name is placeholder text.",
      prompt: { still: "Four tight close-ups of a hand holding a phone, each somewhere else: a tram seat, a café table, a duvet, an office desk. " + STYLE,
        motion: "The thumb taps the screen once and the hand relaxes. " + MOTION },
      fixes: ["Organiser named before payment (commercial boundary)"] },

    { id: "S9", act: "Go", seconds: 4, tool: "runway",
      title: "Friday morning.",
      picture: "Max’s same bed from S1, now in morning sun, a half-packed duffel on it. His phone on the duvet shows the day plan.",
      sketch: [["bg", 240, 150], ["window", 20, 20, 70, 70, 255], ["bed", 40, 100, 240], ["bag", 170, 94, 1.4], ["phone", 230, 110, .8, false], ["figure", 280, 140, 1.2, "stand", 50], ["shadow", 120, 100, 60, 40, .25]],
      app: { kind: "plan", lines: ["Fri 9 July", "14:10 transfer from Bodø", "16:00 cabins, Reine", "Sat 08:30 guided hike"] },
      motion: "Same overhead frame as S1, day instead of night: a match cut. He drops a jumper into the bag.",
      prompt: { still: "Overhead shot of the same bedroom in bright morning sun, a half-packed duffel bag on the white duvet, a phone lying beside it, a young man's arm dropping a jumper into the bag. " + STYLE,
        motion: "Still camera. The jumper drops into the bag; sunlight shifts slightly. " + MOTION },
      fixes: ["Match cut night → morning: one person’s story"] },

    { id: "S10", act: "Go", seconds: 5, tool: "higgsfield",
      title: "Four doors. One trip.",
      picture: "The locked idea: four friends walk out of a door into hard sun, bags on shoulders. One looks back at the camera.",
      sketch: [["bg", 120, 40], ["wall", 0, 320, 90], ["door", 130, 40, 60, 110, 1], ["figure", 145, 150, 1.1, "walk", 30], ["figure", 165, 148, 1.1, "walk", 45], ["figure", 185, 150, 1.1, "walk", 30], ["figure", 160, 135, .9, "walk", 60], ["light", 160, 90, 50, .7], ["cam", 160, 170, 160, 120]],
      app: null,
      motion: "Higgsfield preset: dolly out as they step through. The four coloured threads (code) become the four friends.",
      prompt: { still: "From inside a dark hallway, four friends in their twenties walking out of an open front door into hard bright sunlight, backpacks and a duffel, one turns to look back at the camera, silhouettes against the light. " + STYLE,
        motion: "Slow dolly back as they walk out into the light; the one looking back smiles and turns away. " + MOTION },
      fixes: ["Ines 3 Dec: four people walking out of a door stays, as a photograph"] },

    { id: "S11", act: "The trip", seconds: 6, tool: "runway",
      title: "Nobody spent the week planning.",
      picture: "Halcy’s bar, in black and white: the four from above on warm rocks by the sea, hard sun, a game of cards on a towel. Full width.",
      sketch: [["bg", 235, 150], ["sea", 0, 150], ["rocks", 60, 205], ["paper", 120, 82, 80, 34], ["cards", 150, 92], ["figure", 112, 104, .8, "sit"], ["figure", 210, 104, .8, "sit", 60], ["figure", 140, 150, .8, "sit", 50], ["figure", 190, 150, .8, "sit"], ["shadow", 130, 120, 40, 10, .3], ["sun", 290, 20, 10]],
      app: null,
      motion: "Very slow descent from above; cards are laid down; water glints. The sentence sits on the picture.",
      prompt: { still: "Top-down photograph of four friends on sun-warmed rocks beside the sea, a striped towel with a card game, hard midday sun and strong shadows, water at the frame edge, lots of empty space. " + STYLE,
        motion: "Very slow descent from above. One lays down a card, another laughs, the water glints. " + MOTION },
      fixes: ["TODO 15: the Halcy bar for crop, light and what is left out"] },

    { id: "S12", act: "The trip", seconds: 4, tool: "runway",
      title: "The transfer was waiting.",
      picture: "A driver by a van holding a small sign with Max’s name; the four walk towards him from the ferry.",
      sketch: [["bg", 210, 110], ["floor", 130, 160], ["van", 220, 140, 1.2], ["figure", 180, 140, 1, "stand", 40], ["sign", 180, 104, "MAX"], ["figure", 70, 150, .9, "walk"], ["figure", 90, 152, .9, "walk", 60], ["figure", 110, 150, .9, "walk"], ["figure", 130, 152, .9, "walk", 50]],
      app: { kind: "plan", lines: ["14:10 transfer", "On time ✓"] },
      motion: "Handheld, gentle. The driver lifts the sign; Max waves.",
      prompt: { still: "A driver standing by a white minivan at a small ferry harbour holding a handwritten name sign, four young travellers with bags walking towards him, mountains behind. " + STYLE,
        motion: "Gentle handheld. The driver lifts the sign, one of the travellers waves. " + MOTION },
      fixes: ["TODO 1b: planned to a T, visibly"] },

    { id: "S13", act: "The trip", seconds: 4, tool: "runway",
      title: "Off the app, together.",
      picture: "Night, a long table outside a cabin, four phones face down in a pile, the four laughing.",
      sketch: [["bg", 90, 20], ["table", 40, 110, 240, 80], ["figure", 80, 110, 1, "sit", 170], ["figure", 130, 108, 1, "sit", 190], ["figure", 200, 110, 1, "sit", 170], ["figure", 250, 108, 1, "sit", 190], ["phone", 160, 104, .7, false], ["phone", 168, 102, .7, false], ["light", 160, 70, 40, .5]],
      app: { kind: "ledger", lines: ["Ledger", "Dinner €84 · Lea", "Fuel €40 · Ben", "All square ✓"] },
      motion: "Slow push-in on the pile of phones; candle flicker. The ledger appears once and fades: the app steps aside.",
      prompt: { still: "Night, four friends at a long wooden table outside a cabin, string lights, plates and glasses, their four phones in a face-down pile in the middle, everyone laughing. " + STYLE,
        motion: "Slow push-in towards the pile of phones; candle and string lights flicker; laughter. " + MOTION },
      fixes: ["Keeps the old ending line, now as a photograph"] },

    { id: "S14", act: "Ending", seconds: 5, tool: "code",
      title: "Get people out into the world on as many adventures as they can.",
      picture: "The photographs hung on strings (an idea Ines liked), now the real B/W prints from S1–S13. The mission line and the traveller survey.",
      sketch: [["bg", 244, 236], ["cam", 0, 30, 320, 30], ["paper", 30, 34, 40, 30, 4], ["paper", 90, 32, 40, 30, -3], ["paper", 150, 34, 40, 30, 2], ["paper", 210, 32, 40, 30, -4], ["paper", 270, 34, 40, 30, 3], ["note", 60, 130, "Our mission + Take the survey", 12]],
      app: null,
      motion: "Code: the strings sway with a spring; each print is a still from the clips above.",
      prompt: null, fixes: ["Ines 3 Dec: photographs of people, hung, stays"] },
  ];

  // How each scene is built (Ignacio, 5 Dec 2026): every photographed scene is one 30-second video that
  // starts and ends on the same frame, so it loops without a seam, and the people keep shifting a little in
  // their relaxed positions so it reads as real. Each frame in this storyboard is a single still labelled
  // with its layers: what video generation makes, what generated assets move over it, and what code draws.
  const LOOP = "30 s seamless loop: the first and last frame are the same still. People stay in their relaxed position but keep shifting slightly (breathing, a hand moving, a foot crossing, a head tilt), so it reads as real footage. Camera locked or a very slow drift that returns to its start.";
  const EXTRA = {
    S1: [["Video asset", "Phone-light flicker on his face, generated as a separate light pass and animated over the base."]],
    S2: [["Code", "The proposal card leaving to the right when the thumb swipes."]],
    S3: [["Video generation", "Three separate 30 s loops, one per friend, played side by side."], ["Code", "Ana ✓, Lea ✓, Ben ✓ ticking in one by one in their colours."]],
    S5: [["Video asset", "Phone buzz and screen glow on the table, animated over the base."], ["Code", "The tab counter ticking up."]],
    S6: [["Code", "The brief card sliding in from the left."]],
    S7: [["Video generation", "Higgsfield camera preset (slow dolly out) for the base loop; it must return to the first frame."], ["Code", "Four faces filling in on the vote."]],
    S8: [["Video generation", "Four separate 30 s loops in a grid."], ["Code", "Checkmarks filling in, one per friend."]],
    S9: [["Video asset", "Morning light shifting across the duvet."]],
    S10: [["Video generation", "Higgsfield preset (dolly out). The walk-out happens once mid-loop; the loop returns to the empty lit doorway."]],
    S11: [["Video asset", "Sun glints on the water, animated over the base."]],
    S13: [["Video asset", "Candle and string-light flicker as a separate light pass."]],
  };
  for (const shot of story) {
    if (shot.tool === "code") { shot.layers = [["Code", shot.motion]]; continue; }
    shot.seconds = 30;
    shot.layers = [["Video generation", (shot.tool === "higgsfield" ? "Higgsfield" : "Runway") + " image-to-video from the accepted still: 30 s, first frame = last frame, people shifting slightly."], ...(EXTRA[shot.id] || []), ...(shot.app ? [["Code", "The app card in colour, laid over the video (never generated)."]] : [])];
    if (shot.prompt) shot.prompt.motion += " Make it a seamless 30-second loop: end on exactly the opening frame. The people keep shifting slightly in their relaxed positions.";
  }

  // Home › How it works: one still each (animated later only if the still is accepted).
  const home = [
    ["H1", "A young woman on her bed at night, phone light on her face, marking days with her thumb.", "Overhead, young woman lying on her bed at night, phone above her face lighting it, thumb on the screen. "],
    ["H2", "Four friends on a sofa, one holds a phone up; the other three lean in, laughing.", "Four friends on a sofa, one holds a phone, three lean in laughing. "],
    ["H3", "Hands around a café table, four phones face up.", "Top-down, four pairs of hands around a small café table, four phones face up, coffee cups. "],
    ["H4", "A travel agent pinning the last transfer time on a printed day plan.", "Travel agent in a bright modern office writing a pick-up time on a printed itinerary. "],
    ["H5", "Close-up, one thumb tapping a phone to pay.", "Close-up of a thumb tapping a phone held over a café table. "],
    ["H6", "The four step out of a door into hard sun.", "From inside a dark hallway, four friends walk out of an open door into hard sunlight. "],
  ].map(([id, picture, p]) => ({ id, picture, prompt: p + STYLE }));

  return { STYLE, MOTION, LOOP, story, home };
})();
