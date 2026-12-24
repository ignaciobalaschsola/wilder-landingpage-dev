// Sample trip ideas and groups for the interactive phone.
window.wilderTripCatalog = {
  places: {
    are: {
      place: "Åre", country: "Sweden", activity: "Skiing",
      description: "A few days on skis, with a warm cabin to come back to.",
      itinerary: [
        ["Pick up the skis", "Collect the rentals and take an easy lap to find your ski legs."],
        ["First tracks", "Meet at the lift early, then regroup over hot chocolate."],
        ["Cabin supper", "Peel off the ski boots and take turns flipping pancakes."]
      ],
      choices: ["A cabin by the slopes", "A lodge in the village"]
    },
    byron: {
      place: "Byron Bay", country: "Australia", activity: "Surfing",
      description: "Morning surf lessons and long, sandy walks back into town.",
      itinerary: [
        ["Meet the surf coach", "Pick up a soft-top board and practise standing up on the sand."],
        ["Catch a wave", "Head out with the coach and cheer each other into the whitewater."],
        ["Walk to the lighthouse", "Trade boards for trainers and watch the sets roll in from above."]
      ],
      memory: "Lea finally stood up just as the wave ended. We cheered anyway.",
      choices: ["One lesson and a free morning", "Two mornings with a coach"]
    },
    annapurna: {
      place: "Annapurna foothills", country: "Nepal", activity: "Hiking",
      description: "A teahouse walk below the high peaks, with plenty of time for the stone steps.",
      itinerary: [
        ["Start in Pokhara", "Meet the guide over tea and go through the route together."],
        ["Walk between villages", "Follow stone paths past terraces and stop for dal bhat at lunch."],
        ["A morning with the peaks", "Pull on a fleece for sunrise before walking down to the next village."]
      ],
      choices: ["An extra night on the trail", "A final night by the lake"]
    },
    "costa-brava": {
      place: "Costa Brava", country: "Spain", activity: "Beach",
      description: "A small seaside base, a coastal footpath and a different cove each day.",
      itinerary: [
        ["Find the waterfront", "Drop the bags and pick a beach within walking distance."],
        ["Follow the coast", "Pack a picnic and follow the Camí de Ronda to the next cove."],
        ["Lunch by the sea", "Take the shady table and share one last long lunch before heading home."]
      ],
      choices: ["Stay in Calella de Palafrugell", "Stay in Llafranc"]
    },
    beirut: {
      place: "Beirut", country: "Lebanon", activity: "Nightlife",
      description: "A weekend of live music, late dinners and mornings by the sea.",
      itinerary: [
        ["Dinner in Mar Mikhaël", "Share a table of mezze before heading out to hear a band."],
        ["Slow morning on the Corniche", "Grab warm man’oushe and walk by the water."],
        ["One more set", "Meet back in the evening and catch a DJ together."]
      ],
      choices: ["A live band on Friday", "A DJ set on Saturday"]
    },
    ibiza: {
      place: "Ibiza", country: "Spain", activity: "Nightlife",
      description: "A few nights out, a shared apartment and a beach day in between.",
      itinerary: [
        ["Old town at dusk", "Walk the lanes of Dalt Vila and pick a terrace for dinner."],
        ["A night on the dance floor", "Agree on a meeting spot before the first set starts."],
        ["A slow beach day", "Sleep in, pick up sandwiches and find a quiet patch of sand."]
      ],
      memory: "The group photo we kept was from the bus home, all sandy shoes and sleepy grins.",
      choices: ["An apartment near Ibiza Town", "A beach base at Platja d’en Bossa"]
    },
    lofoten: {
      place: "Lofoten", country: "Norway", activity: "Coastal walks",
      description: "Harbour cabins, short walks and a picnic with a view of the fjord.",
      itinerary: [
        ["Settle into the cabin", "Unpack by the harbour and take a walk along the jetties."],
        ["Walk the shoreline", "Follow the coast with a guide, stopping for lunch out of the wind."],
        ["Coffee on the steps", "Take your mugs outside while the fishing boats head out."]
      ],
      choices: ["Stay beside the harbour", "Stay closer to the trails"]
    }
  },
  trips: [
    {
      id: "are-ski", place: "are", title: "First tracks in Åre", dates: "18–21 Feb 2027",
      people: ["Ana", "Lea", "Marc"], section: "planning", stage: "Vote",
      conversation: [["Lea", "Can we pick a cabin close enough to walk to the lift?"], ["Marc", "Yes please. I’ll put the coffee on before first tracks."]],
      question: "Which ski base should we pick?",
      choices: ["Slopeside cabin · 4,200 SEK each", "Village lodge · 3,800 SEK each"]
    },
    {
      id: "byron-surf", place: "byron", title: "Surf mornings in Byron", dates: "12–16 Mar 2027",
      people: ["Lea", "Joan"], section: "planning", stage: "Brief",
      conversation: [["Lea", "I’d love a lesson on the first morning."], ["Joan", "Me too. Let’s leave the next one free to try it ourselves."]],
      question: "How much time do we want with a surf coach?"
    },
    {
      id: "annapurna-hike", place: "annapurna", title: "Walk the Himalayas", dates: "3–10 Apr 2027",
      people: ["Ana", "Sara", "Ebbe"], section: "planning", stage: "Brief",
      conversation: [["Sara", "Shall we keep an extra day for the ridge?"], ["Ebbe", "I’m in. I’ll bring the binoculars."]],
      question: "Where should we spend the extra night?"
    },
    {
      id: "ibiza-nights", place: "ibiza", title: "Ibiza after dark", dates: "16–20 Sep 2027",
      people: ["Marc", "Tilda"], section: "planning", stage: "Vote",
      conversation: [["Tilda", "I’d vote for the little apartment in town."], ["Marc", "Same here. We could walk back after the last set."]],
      question: "Where do we want to stay?"
    },
    {
      id: "beirut-when", place: "beirut", title: "Dates for Beirut", dates: "Dates to decide",
      people: ["Nour", "Sara"], section: "planning", stage: "Who & when",
      question: "Which dates should we suggest?",
      choices: ["11–14 June", "Keep the dates open"]
    },
    {
      id: "costa-questions", place: "costa-brava", title: "Questions for the coves", dates: "19–23 Aug 2027",
      people: ["Laia", "Tilda"], section: "planning", stage: "Questions",
      question: "What should we ask the agencies?",
      choices: ["A flat we can walk from", "A house above the cove"]
    },
    {
      id: "annapurna-offers", place: "annapurna", title: "Offers for the walk", dates: "3–10 Apr 2027",
      people: ["Ana", "Ebbe"], section: "planning", stage: "Offers",
      question: "Which offer should we open first?",
      choices: ["Teahouse walk · 6,400 SEK each", "Lodge and a guide · 7,100 SEK each"]
    },
    {
      id: "ibiza-pay", place: "ibiza", title: "Your share for Ibiza", dates: "16–20 Sep 2027",
      people: ["Marc", "Tilda"], section: "planning", stage: "Pay",
      question: "Ready to pay your share?",
      choices: ["Pay my share now", "I’ll pay this week"]
    },
    {
      id: "beirut-weekend", place: "beirut", title: "Beirut after hours", dates: "11–14 Jun 2027",
      people: ["Nour", "Marc", "Sara"], section: "invites"
    },
    {
      id: "costa-coves", place: "costa-brava", title: "Cove to cove", dates: "19–23 Aug 2027",
      people: ["Laia", "Tilda"], section: "invites"
    },
    {
      id: "costa-beach", place: "costa-brava", title: "A few days by the sea", dates: "28–31 May 2027",
      people: ["Sara", "Lea"], section: "booked",
      conversation: [["Sara", "Meet by the harbour after breakfast?"], ["Lea", "I’ll be there with sandwiches for the walk."]]
    },
    {
      id: "lofoten-coast", place: "lofoten", title: "The harbour cabins", dates: "5–8 Aug 2027",
      people: ["Ana", "Lea"], section: "booked",
      conversation: [["Ana", "Coffee on the cabin steps before our walk?"], ["Lea", "I’ll bring the flask."]]
    },
    {
      id: "ibiza-summer", place: "ibiza", title: "Our Ibiza summer", dates: "20–23 Aug 2026",
      people: ["Marc", "Ana", "Joan"], section: "past"
    },
    {
      id: "byron-first-wave", place: "byron", title: "Our first surf lesson", dates: "6–9 Mar 2026",
      people: ["Lea", "Sara"], section: "past"
    }
  ]
};
