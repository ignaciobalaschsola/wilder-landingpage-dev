// Each row is an authored sample, with an illustrative starting price in SEK per person.
// Columns: stable ID, illustration, place, title, punchline, activity, days, price.
// The punchline is the collapsed caption. Keep it within ten words and two phone lines.
(() => {
  const regions = {
    harbour: "Norway", trail: "Norway", midnight: "Norway",
    are: "Sweden", byron: "Australia", annapurna: "Nepal",
    "costa-brava": "Spain", beirut: "Lebanon", ibiza: "Spain",
    kyoto: "Japan", medina: "Morocco", cyclades: "Greece"
  };
  const islandArt = new Set(["harbour", "trail", "midnight"]);
  const films = {
    harbour: "harbour", trail: "trail", midnight: "midnight",
    "beirut-manoushe": "culture/beirut-breakfast",
    "costa-tomato-bread": "culture/catalan-tomato",
    "kyoto-matcha": "culture/kyoto-matcha",
    "are-park-flip": "sports/are-flip",
    "byron-point-ride": "sports/byron-surf"
  };
  const extraScenes = new Set(["kyoto", "medina", "cyclades"]);
  const cutaways = {
    are: "are-2", "are-1": "are-2", "are-2": "are-1",
    byron: "byron-1", "byron-1": "byron-2", "byron-2": "byron-1",
    annapurna: "annapurna-2", "annapurna-1": "annapurna-2", "annapurna-2": "annapurna-1",
    "costa-brava": "costa-brava-1", "costa-brava-1": "costa-brava-2", "costa-brava-2": "costa-brava-1",
    beirut: "beirut-1", "beirut-1": "beirut-2", "beirut-2": "beirut-1",
    ibiza: "ibiza-2", "ibiza-1": "ibiza-2", "ibiza-2": "ibiza-1"
  };
  const localGuides = {
    "are-park-flip": {
      framing: "center",
      tip: "Watch the freestyle skiers at the jumps in Åre’s Bräcke snow park.",
      source: "https://www.skistar.com/en/ski-destinations/are/winter-in-are/snow-park/"
    },
    "byron-point-ride": {
      framing: "center",
      tip: "Watch from The Pass as experienced surfers ride Byron’s long, peeling right-hand wave.",
      source: "https://www.visitnsw.com/uk/articles/best-surf-spots-in-nsw"
    },
    "beirut-manoushe": {
      framing: "center bottom",
      tip: "Stop at a neighbourhood bakery for za’atar flatbread and a cold orange Bonjus.",
      source: "https://ich.unesco.org/en/RL/al-man-ouche-an-emblematic-culinary-practice-in-lebanon-02000"
    },
    "costa-tomato-bread": {
      framing: "center bottom",
      tip: "For pa amb tomàquet, rub ripe tomato onto toasted bread, then drizzle it with olive oil.",
      source: "https://www.meet.barcelona/en/visit-and-love-it/food-and-drink/catalan-cooking"
    },
    "kyoto-matcha": {
      framing: "center 48%",
      tip: "Sit down for tea in Kyoto and watch the host work a bamboo whisk through the matcha.",
      source: "https://www.japan.travel/en/experiences-in-japan/1451/"
    },
    "harbour": {
      tip: "Stay in a rorbu by the water. Fishermen once rowed right up to these Lofoten cabins.",
      source: "https://www.svinoya.no/en/rorbu-in-lofoten/"
    },
    "are-fika": {
      tip: "Pause for fika after skiing. Coffee, a cinnamon bun with pearl sugar, and time for a chat.",
      source: "https://visitsweden.com/what-to-do/food-drink/swedish-kitchen/all-about-swedish-fika/"
    },
    "annapurna-village-kitchen": {
      tip: "Try folding momo with a cook, then taste the steamed dumplings with tomato dipping sauce.",
      source: "https://trade.ntb.gov.np/wp-content/uploads/2018/05/Experience_Nepal_Globalizing_Nepalese_Heritage_Cuisine_Recipe_Book.pdf#page=27"
    },
    "cape-byron-walk": {
      tip: "Follow the Walgun Cape Byron track through rainforest and along the cliffs to the lighthouse.",
      source: "https://www.nationalparks.nsw.gov.au/things-to-do/walking-tracks/walgun-cape-byron-walking-track"
    },
    "sifnos-cooking": {
      tip: "Try revithada on Sunday in Sifnos. The chickpeas cook overnight in a covered clay pot.",
      source: "https://sifnos.gr/en/gastronomy/"
    },
    "medina-tea-pour": {
      tip: "Take a tea break in Fez. A Moroccan pot brings green tea, fresh mint and sugar together.",
      source: "https://visitmorocco.com/en/blog/time-moroccan-tea"
    }
  };
  const rows = [
    ["beirut-manoushe", "beirut-1", "Beirut", "Hot man’ouché, cold Bonjus", "Squeezed my Bonjus. My shirt got the first sip.", "Baking", 2, 2300],
    ["byron-point-ride", "byron", "The Pass, Byron Bay", "The long way down a wave", "Lea rode the wave. I hugged the board.", "Surf watching", 3, 3200],
    ["costa-tomato-bread", "costa-brava-2", "Costa Brava", "Pass the tomato", "One slice to demonstrate. Three for quality control.", "Food & wine", 2, 2700],
    ["are-park-flip", "are-1", "Åre", "Åre has a flip side", "Lea backflipped. I filmed six seconds of my left glove.", "Freestyle skiing", 4, 4200],
    ["kyoto-matcha", "kyoto", "Kyoto", "Whisk your own matcha", "Great foam. Some even landed in the bowl.", "Food & wine", 3, 3700],
    ["annapurna-bridges", "annapurna-1", "Annapurna foothills", "Cross the suspension bridge", "My step counter thinks I danced. That was the bridge.", "Hiking", 5, 4900],
    ["ibiza-stone-steps", "ibiza-1", "Dalt Vila", "Tapas, then the old town", "“Walk it off,” said the mate still at the bar.", "City walks", 2, 2700],
    ["harbour", "harbour", "Lofoten", "Sleep in an old fishing cabin", "The gull outside our window has no snooze button.", "Cabin stays", 3, 3900],
    ["medina-tea-pour", "medina", "Fez", "Pour mint tea from a height", "He poured from elbow height. I missed point-blank.", "Tea tasting", 3, 3100],
    ["naxos-cheese-board", "cyclades", "Naxos", "How mature is the cheese?", "Months to age that cheese. Four seconds to finish it.", "Food tastings", 3, 3250],

    ["beirut-mezze", "beirut-1", "Beirut", "Mezze for four. Table for eight.", "We needed a second table. For the plates.", "Food & wine", 3, 2900],
    ["kyoto-lanterns", "kyoto", "Higashiyama", "One lantern, 46 photos", "Forty photos. In case the lantern needs a headshot.", "City walks", 3, 4100],
    ["costa-snorkel", "costa-brava-1", "Costa Brava", "Snorkel a quiet cove", "Fins on too soon. Penguin-walked half the beach.", "Beach days", 3, 3100],
    ["marrakech-spices", "medina", "Marrakech", "Buy spices for supper", "Taking bets on which unlabelled bag is cinnamon.", "Food & wine", 3, 3300],
    ["are-ski-boots", "are-1", "Åre", "The ski boot catwalk", "Ski boots. A whole village walking like penguins.", "Skiing", 3, 3800],
    ["ibiza-open-air", "ibiza-2", "Ibiza", "Dance under the stars", "“Meet by the tall guy.” He danced away.", "Nightlife", 3, 4400],
    ["paros-fishing-boats", "cyclades", "Paros", "Wake up by the fishing boats", "They’d landed breakfast. I’d found one sock.", "Island stays", 4, 3900],
    ["annapurna-teahouses", "annapurna-2", "Ghandruk", "Tea on a mountain terrace", "Mountain view. One sip of tea. Fogged glasses.", "Village stays", 4, 4200],
    ["trail", "trail", "Lofoten", "Hike the fjord ridges", "I stop for views. My calves have other reasons.", "Hiking", 4, 4500],
    ["beirut-last-falafel", "beirut-1", "Beirut", "Who gets the last falafel?", "Four polite people. One falafel. Nobody has blinked.", "Street food", 2, 2500],

    ["are-first-tracks", "are-1", "Åre", "Who made those ski tracks?", "Ana carved the turns. I made the snow angel.", "Skiing", 4, 4200],
    ["calella-waterfront", "costa-brava-2", "Calella de Palafrugell", "Pyjamas above the harbour", "They’ve caught dinner. I’m still in pyjamas.", "Coastal stays", 3, 3500],
    ["are-fika", "are-2", "Åre", "One cinnamon bun, four forks", "One bun, four forks. We ordered three more.", "Cabin stays", 3, 3400],
    ["byron-first-wave", "byron-1", "Byron Bay", "My two-second surf career", "Stood up. Waved. Immediately became a snorkeller.", "Surfing", 3, 3200],
    ["kyoto-paper-cranes", "kyoto", "Kyoto", "My first origami crane", "My paper crane’s lying down. Long flight.", "Paper craft", 3, 3650],
    ["marrakech-tiles", "medina", "Marrakech", "Follow the zellij tiles", "My camera roll looks like I’m renovating a bathroom.", "Art & craft", 3, 3400],
    ["beirut-corniche", "beirut-2", "Raouché", "Walk the Corniche at sunset", "You want my photo? Oh. The rocks behind me.", "Coastal walks", 2, 2400],
    ["naxos-meze", "cyclades", "Naxos", "Share meze by the harbour", "Three forks collided over the last fried potato.", "Food & wine", 3, 3200],
    ["cape-byron-walk", "byron-2", "Cape Byron", "Beat the alarm to Cape Byron", "Sun’s up. My phone’s still in bedtime mode.", "Coastal walks", 3, 2800],
    ["cyclades-postcards", "cyclades", "Paros", "Postcards from the harbour", "Wish you were here. You know our postcode.", "Island stays", 2, 2450],
    ["midnight", "midnight", "Lofoten", "Dinner before dark? In Lofoten?", "Dinner at sunset? It’s midnight. Order pizza.", "Summer nights", 2, 2600],
    ["duved-turns", "are-1", "Duved", "Practise ski turns in Duved", "My left turns are excellent. Getting back is tricky.", "Skiing", 3, 3500],

    ["marrakech-bread", "medina", "Marrakech", "Collect bread from the oven", "It was a whole loaf when we left.", "Baking", 2, 2300],
    ["byron-longboards", "byron", "The Pass", "Longboard at The Pass", "My board caught three waves. I caught half.", "Surfing", 4, 4100],
    ["sifnos-pottery", "cyclades", "Sifnos", "Throw a clay cup", "My mug wobbles. It’s a rocking mug.", "Art & craft", 4, 4100],
    ["byron-wetsuits", "byron-1", "Byron Bay", "How to exit a wetsuit", "Wetsuit on? Ten minutes. Wetsuit off? Two friends.", "Surfing", 3, 3200],
    ["kyoto-market", "kyoto", "Central Kyoto", "Graze through Nishiki Market", "We saved room for lunch. Seven stalls ago.", "Markets", 2, 2800],
    ["beirut-live-set", "beirut", "Mar Mikhaël", "Just one more song", "Texted “leaving now” in three different keys.", "Live music", 3, 3300],
    ["costa-coastal-path", "costa-brava", "Llafranc", "Boots optional at lunch", "Found a cove. Our hiking boots got the afternoon off.", "Hiking", 4, 3700],
    ["annapurna-gurung", "annapurna", "Ghandruk", "Walk Ghandruk’s stone lanes", "Goat took the steps two at a time. Show-off.", "Village stays", 4, 4300],
    ["costa-umbrella", "costa-brava", "Llafranc", "Beach umbrella negotiations", "Dad moved the parasol. So did the sun.", "Beach days", 3, 2950],
    ["ibiza-balearic", "ibiza", "Ibiza Town", "According to my watch, a run", "Two hours dancing. My watch logged a run.", "Nightlife", 3, 3900],

    ["kyoto-woodblock", "kyoto", "Kyoto", "Make a woodblock print", "Carved my initials. Lovely print, in a mirror.", "Art & craft", 3, 4200],
    ["ibiza-harbour", "ibiza-1", "La Marina", "Stroll around the marina", "Named our future yacht. Still saving for the rope.", "City walks", 2, 2500],
    ["annapurna-group-photo", "annapurna-1", "Annapurna foothills", "The uphill group photo", "Ten-second photo timer? Uphill, I need a business day.", "Photography", 5, 4600],
    ["are-bjork", "are", "Åre Björnen", "Ski the forest runs", "I apologised to three trees on the way down.", "Skiing", 4, 4600],
    ["byron-picnic", "byron-2", "Wategos Beach", "Picnic at Wategos Beach", "Crunchy sandwich. Brought some beach home in it.", "Beach days", 2, 2200],
    ["naxos-old-town", "cyclades", "Naxos Town", "Explore the Kastro lanes", "Same alley. Same cat. It looks disappointed.", "City walks", 3, 3600],
    ["ibiza-headcount", "ibiza-2", "Ibiza Town", "Dance-floor headcount", "Found Marc teaching a stranger our worst dance move.", "Nightlife", 3, 3650],
    ["annapurna-sunrise", "annapurna", "Ghorepani", "Sunrise at Poon Hill", "Opened my flask at the summit. Suddenly, best friends.", "Hiking", 5, 5300],
    ["lofoten-sketch", "harbour", "Henningsvær", "Sketch the fishermen’s cabins", "My sketch leans left. So does this bench.", "Art & craft", 3, 3800],
    ["costa-boats", "costa-brava-2", "Port de la Selva", "Still life, with fishing boats", "Perfect reflection. Then my mate skipped a stone.", "Photography", 3, 3400],

    ["marrakech-riads", "medina", "Marrakech", "Stay in a courtyard riad", "Checked in quietly. My suitcase told everyone.", "City stays", 3, 3600],
    ["costa-cap-roig", "costa-brava", "Calella de Palafrugell", "Botany according to Dad", "Dad knows three plants. Cactus, tree, “Mum’s got one.”", "Gardens", 3, 3100],
    ["fez-potters", "medina", "Fez", "Watch the potter’s wheel", "Watched one potter. Now I’m pricing kilns.", "Art & craft", 3, 3500],
    ["beirut-fairouz", "beirut", "Hamra, Beirut", "One more Fairouz record", "One turntable. Two armfuls of Fairouz.", "Music", 3, 2800],
    ["kyoto-pickles", "kyoto", "Kyoto", "Pickle your own veg", "One spa day and the cucumber’s a pickle.", "Cooking", 2, 2900],
    ["lofoten-cabin-pancakes", "harbour", "Lofoten", "Cabin pancake physics", "One pancake flip. The floor got breakfast.", "Cabin cooking", 3, 3650],
    ["annapurna-dal-bhat", "annapurna-2", "Annapurna foothills", "Cook dal bhat", "My job was tasting the lentils. I worked overtime.", "Cooking", 4, 4400],
    ["lofoten-kayak", "harbour", "Svolvær", "Paddle in sync", "“Paddle left!” We found three different lefts.", "Kayaking", 3, 4700],
    ["byron-wax", "byron-1", "Byron Bay", "Wax on, surfer off", "Lovely grip on that board. Missed it entirely.", "Beginner surf", 2, 2500],
    ["ibiza-wall-walk", "ibiza-1", "Dalt Vila", "Walk the old walls", "Those walls stopped invaders. Also Marc in slides.", "History", 3, 3100],

    ["paros-swim", "cyclades", "Parikia", "One last swim in Paros", "“It’s warm!” says the bloke holding four towels.", "Beach days", 2, 2600],
    ["ibiza-beach-books", "ibiza", "Ibiza", "The beach book club", "Three chapters in. Same three as last summer.", "Beach days", 3, 3200],
    ["are-cross-country", "are", "Åre Björnen", "Try cross-country skiing", "My skis stayed on track. My elbows went freestyle.", "Cross-country skiing", 3, 3700],
    ["sifnos-cooking", "cyclades", "Sifnos", "Sunday lunch starts Saturday", "Sunday’s chickpeas check in Saturday night.", "Food & wine", 3, 3300],
    ["byron-rainforest", "byron-2", "Cape Byron", "Walk through the rainforest", "Heard a rare bird. Zipped my jacket. Heard it again.", "Nature walks", 3, 2950],
    ["kyoto-stationery", "kyoto", "Kyoto", "The stationery shop detour", "Bought a notebook to list my other notebooks.", "Shopping", 2, 2800],
    ["lofoten-ramberg", "midnight", "Ramberg", "Hit the Arctic beach", "Bikini bottoms. Two thermal tops. Beach day.", "Beach days", 3, 3900],
    ["costa-market", "costa-brava-2", "Palamós", "Pick a fish for dinner", "Made eye contact with dinner. Ordered prawns.", "Food & wine", 3, 3500],
    ["beirut-raouche", "beirut-2", "Raouché", "Pigeon Rocks in pencil", "Two sea stacks. My sketch has two potatoes.", "Art & craft", 2, 2400],
    ["are-cabin-supper", "are-2", "Duved", "Cook a cabin supper", "Seven cooks. One frying pan. I’ll set the table.", "Food & wine", 4, 4800],

    ["byron-towels", "byron", "Byron Bay", "Did anyone pack a towel?", "Four speakers. No towels. Play something dry.", "Beach days", 3, 3000],
    ["kyoto-gion", "kyoto", "Gion", "Photograph the willow-lined canal", "Lovely willow. Shame about Marc’s selfie stick.", "Photography", 3, 3800],
    ["fez-medina", "medina", "Fez", "Walk the medina with a guide", "My shortcut got us back to the guide.", "History", 3, 3200],
    ["ibiza-soundcheck", "ibiza-2", "Ibiza", "I know this song", "We sang along at soundcheck. “One, two.”", "Live music", 3, 4800],
    ["annapurna-terraces", "annapurna", "Landruk", "Hike the terraced hills", "Lovely view. I’ve grown attached to this step.", "Hiking", 5, 4650],
    ["beirut-backgammon", "beirut-1", "Beirut", "Backgammon at the café", "Picked my backgammon colour. My last good move.", "Café stops", 2, 2250],
    ["are-snowshoe", "are", "Åre", "Snowshoe among the birches", "Nice snowshoes. Which foot gets the tennis ball?", "Winter walks", 3, 3800],
    ["beirut-supper", "beirut-1", "Gemmayzeh", "Share a Friday dinner", "Too full. Just browsing desserts for the table.", "Food & wine", 3, 3200],
    ["kyoto-sweets", "kyoto", "Kyoto", "Wagashi in bloom", "Her sweet looks like a blossom. Mine’s technically a plant.", "Cooking", 3, 3950],
    ["costa-begur", "costa-brava-1", "Begur", "Snorkel beneath the cliffs", "“Look, a fish!” In snorkel language, “blorp.”", "Snorkelling", 3, 3300],

    ["are-sauna-benches", "are-2", "Duved", "The après-ski sauna", "Tried the top sauna bench. Moved downstairs.", "Winter stays", 3, 3950],
    ["ibiza-bougainvillea", "ibiza-1", "Ibiza Town", "Sketch the flower-lined lanes", "Pink flowers. Twenty pencils. No pink.", "Art & craft", 3, 3000],
    ["byron-surf-photo", "byron", "Byron Bay", "Photograph your mate surfing", "Filmed his whole wave. Beautiful focus on that gull.", "Photography", 3, 3500],
    ["lofoten-fish", "harbour", "Kabelvåg", "Make harbour fish soup", "Soup serves four. We’re two with bigger bowls.", "Cooking", 3, 4100],
    ["annapurna-bridge-photo", "annapurna-1", "Annapurna foothills", "Hold the camera steady-ish", "One bridge photo. The bridge appears four times.", "Photography", 5, 5100],
    ["marrakech-dyes", "medina", "Marrakech", "Browse the dyers’ souk", "Bought the perfect yarn. Better learn to knit.", "Art & craft", 3, 3400],
    ["paros-harbour-hop", "cyclades", "Paros & Antiparos", "The short ferry to Antiparos", "Found four ferry seats together. Time to get off.", "Island hopping", 4, 4400],
    ["ibiza-records", "ibiza-2", "Ibiza Town", "Sunset on vinyl", "Beach playlist’s on vinyl. Anyone pack a turntable?", "Music", 3, 3250],
    ["annapurna-ghandruk", "annapurna-2", "Ghandruk", "Room with a mountain view", "Can name every peak. Still hunting the light switch.", "Slow travel", 5, 4800],
    ["lofoten-cabin-bunks", "harbour", "Henningsvær", "The cabin bed draft", "Top bunk’s free. Suddenly everyone’s back hurts.", "Cabin stays", 3, 3900],

    ["naxos-cooking", "cyclades", "Naxos", "Cook an island lunch", "Everyone brought something. I returned a spotless plate.", "Cooking", 4, 4000],
    ["byron-julian-rocks", "byron-2", "Byron Bay", "Snorkel at Julian Rocks", "Fish looked me in the goggles. Swam off. Fair.", "Snorkelling", 3, 4300],
    ["costa-sails", "costa-brava-2", "L’Escala", "Who let me steer?", "They let me steer. The GPS drew a pretzel.", "Sailing", 3, 4100],
    ["kyoto-ramen", "kyoto", "Kyoto", "Ramen versus white shirt", "White shirt. One slurp. Ramen limited edition.", "Food & wine", 2, 2800],
    ["byron-beach-cricket", "byron-1", "Belongil Beach", "Beach cricket team selection", "Our wicketkeeper’s a backpack. Never misses practice.", "Beach games", 3, 2900],
    ["lofoten-sunlight", "midnight", "Gimsøya", "Golden hour, still going", "“One last photo,” she said. Per mountain.", "Photography", 3, 4200],
    ["beirut-slow-morning", "beirut-2", "Beirut", "Stroll the seafront with coffee", "Coffee to go. Four sips later, we found seats.", "Slow travel", 2, 2150],
    ["fez-weaving", "medina", "Fez", "An afternoon at the loom", "She wove a rug. I’m still threading the loom.", "Art & craft", 3, 3650],
    ["are-friends", "are-1", "Åre", "Our favourite run? Lunch.", "Black run, green run. Same queue for chips.", "Group skiing", 4, 4600],
    ["medina-rug-shopping", "medina", "Marrakech", "The rug won’t fit", "Rug won’t fit my suitcase. Could I wear it?", "Markets", 3, 3350],

    ["costa-tossa", "costa-brava", "Tossa de Mar", "The scenic “shortcut”", "Took the scenic shortcut. Hello again, hotel.", "History", 3, 3200],
    ["marrakech-tagine", "medina", "Marrakech", "Who’s watching the tagine?", "Four adults staring at a lid. Dinner theatre.", "Cooking", 3, 3400],
    ["are-waffles", "are-2", "Åre", "Skis follow the waffle smell", "Smelled waffles. Skied a new personal best.", "Cross-country skiing", 3, 3600],
    ["byron-dusk", "byron-1", "Belongil Beach", "Tell us about that wave", "That wave gets taller every time Ben tells it.", "Beach days", 3, 3050],
    ["naxos-garlic", "cyclades", "Naxos", "Tzatziki from scratch", "One garlic clove? Uncle measures in bulbs.", "Cooking", 3, 3300],
    ["ibiza-sunset", "ibiza", "Sant Antoni", "Sunset with a DJ", "They clapped for the sunset. Tough act to follow.", "Nightlife", 3, 3600],
    ["kyoto-ceramics", "kyoto", "Higashiyama", "Just browsing the pottery", "I’ll wear both jumpers. The bowl gets my bag.", "Art & craft", 3, 3900],
    ["annapurna-ridges", "annapurna", "Dhampus", "Ridge walk with snacks", "Guess who packed biscuits. We’re all behind her.", "Hiking", 4, 3900],
    ["beirut-fattoush", "beirut-1", "Beirut", "Make fattoush for six", "Crispy pita for six. The chef ate half.", "Cooking", 3, 3000],
    ["annapurna-pack-light", "annapurna-2", "Landruk", "Travelling with one backpack", "Balcony laundry. My socks got the best view.", "Teahouse stays", 4, 4350],

    ["lofoten-gallery", "harbour", "Henningsvær", "From pier to art gallery", "“Lovely sculpture.” “We tie boats to that.”", "Art & craft", 3, 3900],
    ["syros-waterfront", "cyclades", "Syros", "Dessert in Ermoupoli", "Asked for one little scoop. Got a snowman.", "Island stays", 3, 3400],
    ["byron-surf-breaks", "byron", "Byron Bay", "Learn to read the waves", "Learning to read waves. Chapter one hit me.", "Surfing", 4, 4400],
    ["beirut-neighbourhoods", "beirut", "Mar Mikhaël", "Mar Mikhaël photo walk", "Mum wanted photos of us. Hope she likes balconies.", "Photography", 2, 2600],
    ["kyoto-picnic", "kyoto", "Kyoto", "Picnic under the cherry trees", "We packed rice. The cherry tree added petals.", "Spring picnics", 3, 3650],
    ["paros-sea-kayak", "cyclades", "Paros", "Share a sea kayak", "Our kayak zigzags. We’re both captain.", "Kayaking", 4, 4600],
    ["fez-courtyards", "medina", "Fez", "Knock before you sketch", "Tiny door. Courtyard took three photos to fit.", "Architecture", 3, 3250],
    ["costa-empuries", "costa-brava", "Empúries", "Ruins and a beach towel", "Ancient ruins. Dad’s trunks look about the same age.", "History", 3, 3350],
    ["annapurna-sketchbook", "annapurna-2", "Annapurna foothills", "Sketch at the teahouse", "Tea ring on my sketch. It’s a moonrise now.", "Art & craft", 5, 4750],
    ["ibiza-coffee-meet", "ibiza-1", "Ibiza Town", "Coffee after a night out", "Coffee at ten. Nobody actually said a.m.", "Café stops", 3, 3250],

    ["are-village", "are-2", "Åre", "A village day off skis", "A day off skis. My shins want that in writing.", "Slow travel", 3, 3300],
    ["kyoto-machiya", "kyoto", "Kyoto", "Sleep in a wooden machiya", "Midnight snack. The floorboards told Mum.", "City stays", 4, 5600],
    ["ibiza-ferry", "ibiza-1", "Ibiza Town", "Top deck to Formentera", "Packed a comb. Ferry wind had other plans.", "Island hopping", 4, 4500],
    ["lofoten-ridge-photo", "trail", "Vestvågøy", "Photograph the ridgeline", "Perfect light. Perfect ridge. Lens cap.", "Photography", 4, 4350],
    ["beirut-dabke-class", "beirut", "Beirut", "My first dabke lesson", "Dabke line went left. Brief solo career.", "Dancing", 3, 3400],
    ["kyoto-philosophers-path", "kyoto", "Northern Higashiyama", "Walk the Philosopher’s Path", "Dawn philosophy. When does the café open?", "Nature walks", 3, 3600],
    ["annapurna-village-kitchen", "annapurna-2", "Landruk", "Fold your first momo", "My dumpling looked like a purse. Leaked its savings.", "Cooking", 4, 4300],
    ["are-ski-week", "are-1", "Duved", "Six days on skis", "By Thursday we recognised each other by the falls.", "Skiing", 6, 7100],
    ["beirut-kaak", "beirut-2", "Beirut", "Grab ka’ak by the sea", "Bread with a handle. Ate the handle. Now what?", "Street food", 2, 2350],
    ["lofoten-pier-lunch", "harbour", "Svolvær", "Lunch on the pier", "Table for two. The gull booked separately.", "Coastal stays", 3, 3600],

    ["paros-village", "cyclades", "Naoussa", "Morning coffee in Naoussa", "Sunny chair? The café cat takes reservations.", "Village stays", 3, 3500],
    ["marrakech-hammam", "medina", "Marrakech", "Market day, then a hammam", "That scrub took off a holiday from 2014.", "Slow travel", 3, 3700],
    ["byron-whales", "byron-2", "Cape Byron", "Winter whale watch", "Whale watching. One sneeze. “DID YOU SEE THAT?”", "Wildlife", 3, 3300],
    ["costa-anchovies", "costa-brava-2", "L’Escala", "Anchovies by the port", "“I hate anchovies.” There goes my last one.", "Local food", 2, 2450],
    ["are-goggle-tan", "are-1", "Åre Björnen", "The souvenir goggle tan", "Goggles off. My tan kept a copy.", "Skiing", 4, 4250],
    ["lofoten-slow-ferry", "harbour", "Reinefjorden", "Slow ferry through the fjord", "Best side of the ferry? Changed sides eleven times.", "Fjord stays", 3, 4100],
    ["ibiza-dance", "ibiza-2", "Ibiza", "Dance-floor reunion", "Still know the moves. My knees filed an appeal.", "Nightlife", 4, 5250],
    ["costa-kayak", "costa-brava-1", "Tamariu", "Paddle to the next cove", "My right arm did the paddling. Lovely circle.", "Kayaking", 3, 3600],
    ["kyoto-calligraphy", "kyoto", "Kyoto", "Try brush calligraphy", "One confident brushstroke. On my sleeve.", "Art & craft", 3, 3700],
    ["costa-beach-rackets", "costa-brava", "Tamariu", "The beach tennis rally", "Beach tennis. One serve, then a short hike.", "Beach games", 3, 3050],

    ["byron-tide-pools", "byron-2", "Wategos Beach", "Go rock-pool spotting", "Watched a very patient crab. It was a pebble.", "Nature walks", 2, 2250],
    ["fez-supper", "medina", "Fez", "Split a pastilla", "Missing pastilla? Follow the icing sugar.", "Local food", 3, 3300],
    ["ibiza-eivissa", "ibiza-1", "Dalt Vila", "Shoot dusk from Dalt Vila", "Perfect skyline. Four blurs racing the timer.", "Photography", 2, 2600],
    ["lofoten-coast-camp", "midnight", "Vestvågøy", "Picnic under the midnight sun", "Midnight picnic. Late dinner or early lunch?", "Summer nights", 3, 3500],
    ["cyclades-ropes", "cyclades", "Parikia", "Learn the ropes on deck", "Three sailing knots. My earphones know them all.", "Sailing", 4, 4050],
    ["are-ski-train", "are", "Åre", "Take the ski train", "First downhill run? My helmet down the train aisle.", "Skiing", 4, 4350],
    ["naxos-sunset", "cyclades", "Naxos Town", "Sunset photos at the port", "Kept the sunset with the gull. It’s in all 38.", "Photography", 2, 2750],
    ["annapurna-multi-village", "annapurna-1", "Annapurna foothills", "Three villages, one backpack", "Day three. Who packed two hardbacks? Ah. Me.", "Trekking", 6, 5900],
    ["beirut-terrace-jazz", "beirut", "Beirut", "Rooftop jazz in Beirut", "A car horn joined the jazz solo. In key.", "Live music", 3, 3200],
    ["annapurna-switchback", "annapurna", "Ghandruk", "Just around the bend", "“Just around the bend.” Lovely. Which bend?", "Trekking", 5, 4600]
  ];

  window.wilderReelCatalog = rows.map(([id, illustration, place, title, joke, category, days, price]) => {
    const art = illustration.replace(/-[12]$/, "");
    const secondScene = cutaways[illustration];
    let poster = "img/trips/" + art + ".svg";
    if (islandArt.has(art)) poster = "img/preview-scenes/story-" + art + ".svg";
    else if (art !== illustration || extraScenes.has(art)) poster = "img/reels/scenes/" + illustration + ".svg";
    const guide = localGuides[id];
    const film = films[id];
    const clipVersion = islandArt.has(film) ? "?v=289e5fd36" : "";
    const clip = film ? "img/reels/" + film + ".mp4" + clipVersion : null;
    if (film) poster = "img/reels/" + film + ".svg";
    return {id, title, joke, guide, place, country: regions[art], days, price, category, art, poster,
      cutaway: !clip && secondScene ? "img/reels/scenes/" + secondScene + ".svg" : null,
      clip};
  });
})();
