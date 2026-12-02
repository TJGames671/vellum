export interface KnowledgeTopic {
  id: string;
  title: string;
  aliases: string[];
  coreIdea: string;
  howItWorks: string;
  everydayAnalogy: string;
  example: string;
  practicalTip: string;
}

export const KNOWLEDGE_TOPICS: KnowledgeTopic[] = [
  {
    id: 'sky-blue',
    title: 'Why the Sky Looks Blue',
    aliases: ['sky blue', 'sky is blue', 'rayleigh', 'scattering', 'sunset colors', 'sunlight scattering'],
    coreIdea:
      'Sunlight looks white, but it is actually made of all the colors of the rainbow mixed together, and Earth’s atmosphere scatters the shorter blue wavelengths far more than the longer red ones.',
    howItWorks:
      'When sunlight hits gas molecules like nitrogen and oxygen in the upper atmosphere, shorter waves (blue and violet) bounce around in every direction—a process called Rayleigh scattering. Our eyes pick up blue much more easily than violet, so looking anywhere away from the sun fills your vision with scattered blue light.',
    everydayAnalogy:
      'Imagine ocean waves hitting a pier: long, slow swells roll straight past the wooden posts, while short, choppy ripples bounce off in every direction. Blue light is like those choppy ripples bouncing across the whole sky.',
    example:
      'At sunrise or sunset, sunlight has to cut through much more atmosphere at a low angle. By the time it reaches your eyes, most of the blue light has already scattered away elsewhere, leaving warm oranges, pinks, and reds.',
    practicalTip:
      'This same scattering effect is why the sky looks paler near the horizon (more air and dust in the way) and deep cobalt overhead on crisp, dry days.',
  },
  {
    id: 'internet-dns-http',
    title: 'How the Internet & Websites Work',
    aliases: ['internet', 'dns', 'http', 'https', 'web browser', 'ip address', 'domain name', 'how websites work'],
    coreIdea:
      'Loading a website is basically a quick two-step conversation: your browser looks up a server’s numerical address via DNS, then requests the page over HTTP/HTTPS.',
    howItWorks:
      'First, DNS (the Domain Name System) translates a readable name like example.com into a numerical IP address. Next, your browser opens an encrypted connection (TLS) to that computer and sends an HTTP GET request. The server replies with status codes like 200 OK along with HTML, CSS, JavaScript, or JSON data, which your browser turns into pixels.',
    everydayAnalogy:
      'DNS works like the contacts app on your phone—you tap a friend’s name, and the phone dials their actual number. HTTP is the language you speak once they pick up.',
    example:
      'When you submit a form or send a chat message, your browser usually sends an HTTP POST request carrying a JSON payload, and the server streams back a response.',
    practicalTip:
      'If a site fails to load, checking whether it’s a DNS lookup failure or an HTTP 404/500 error immediately tells you if the problem is finding the server or something breaking inside it.',
  },
  {
    id: 'html-css-js',
    title: 'HTML, CSS, and JavaScript',
    aliases: ['html', 'css', 'javascript', 'frontend', 'webpage', 'dom', 'css flexbox', 'css grid'],
    coreIdea:
      'Every webpage is built from three distinct layers working together: HTML gives it structure, CSS controls how it looks, and JavaScript makes it interactive.',
    howItWorks:
      'HTML defines the actual content and meaning—headings, paragraphs, buttons, forms, and links. CSS attaches visual rules to those elements (colors, spacing, fonts, Grid/Flexbox layouts, dark mode). JavaScript listens for user actions like clicks or typing, talks to servers, and updates the page live without reloading.',
    everydayAnalogy:
      'Think of building a house: HTML is the framing and rooms, CSS is the paint, lighting, and furniture, and JavaScript is the electricity and plumbing that make switches and faucets actually do something.',
    example:
      'A `<button>` in HTML puts the button on screen, CSS gives it rounded corners and hover states, and JavaScript runs a function when someone clicks it.',
    practicalTip:
      'Keep layout and styling inside CSS instead of cluttering JavaScript with style tweaks—it makes responsive design and dark mode way cleaner to maintain.',
  },
  {
    id: 'python-lang',
    title: 'Python Programming',
    aliases: ['python', 'pip', 'pandas', 'fastapi', 'django', 'flask', 'pytorch'],
    coreIdea:
      'Python is a general-purpose programming language famous for reading almost like plain English while powering everything from quick automation scripts to AI research and web backends.',
    howItWorks:
      'Instead of curly braces and heavy boilerplate, Python uses clean indentation to group blocks of code. It ships with a huge standard library ("batteries included") and connects seamlessly to high-speed C/C++ libraries under the hood for data science and machine learning.',
    everydayAnalogy:
      'If C++ is like building a custom race car from raw metal parts, Python is like driving a well-equipped SUV that still lets you swap in a turbo engine whenever you need speed.',
    example:
      'You can read a text file, filter lines, and count words in five readable lines of Python, or spin up an API in ten lines with FastAPI.',
    practicalTip:
      'Use virtual environments (`python -m venv .venv`) for each project so package versions never clash between different scripts.',
  },
  {
    id: 'javascript-vs-python',
    title: 'JavaScript vs Python',
    aliases: ['javascript vs python', 'python vs javascript', 'typescript vs python'],
    coreIdea:
      'Both are beginner-friendly and versatile, but JavaScript owns the web browser (and full-stack web apps via Node.js), while Python dominates AI, data science, and automation.',
    howItWorks:
      'JavaScript runs natively inside every web browser and uses an asynchronous event loop that excels at handling lots of simultaneous web requests. Python prioritizes clean, readable syntax and has the richest ecosystem for math, data analysis, scripting, and machine learning.',
    everydayAnalogy:
      'Picking between them is a bit like choosing between a Swiss Army knife tailored for building storefronts (JavaScript) and a lab toolkit tailored for research and automation (Python).',
    example:
      'If you want an interactive website or React app, JavaScript/TypeScript is unavoidable. If you want to train a neural network or automate spreadsheet cleanup, Python is usually the smoother path.',
    practicalTip:
      'If you’re learning your first language today, pick based on what excites you to build first—seeing something visual quickly keeps momentum high.',
  },
  {
    id: 'react-ts',
    title: 'React & TypeScript',
    aliases: ['reactjs', 'react.js', 'what is react', 'how react works', 'explain react', 'typescript', 'tsx', 'jsx', 'react component', 'react hooks', 'usestate', 'useeffect', 'react props'],
    coreIdea:
      'React lets you build interfaces out of reusable, state-driven pieces called components, and TypeScript catches data-shape mistakes before your code even runs.',
    howItWorks:
      'Instead of manually hunting down DOM elements to update text or lists, you describe what the UI should look like for any given state (`useState`). Whenever state changes, React efficiently updates only the parts of the screen that differ. TypeScript layers static type checking on top so misspelled fields or wrong argument types show up immediately in your editor.',
    everydayAnalogy:
      'React is like a scoreboard that automatically flips its numbers whenever the score variable changes, instead of you walking up to repaint digits by hand.',
    example:
      'In a chat screen, messages live in a `messages` array; appending a new message automatically renders a new bubble without manual DOM insertion.',
    practicalTip:
      'Keep state as small and local as possible—derive totals or filtered lists during render instead of duplicating them in extra `useState` variables.',
  },
  {
    id: 'sql-nosql',
    title: 'SQL vs NoSQL Databases',
    aliases: ['sql', 'nosql', 'sql database', 'nosql database', 'postgres', 'postgresql', 'sqlite', 'firestore', 'mongodb'],
    coreIdea:
      'SQL databases store structured data in rigid, linked tables, while NoSQL databases store flexible, JSON-like documents that adapt easily as your app evolves.',
    howItWorks:
      'Relational databases (like PostgreSQL or SQLite) enforce schemas and excel at complex `JOIN` queries and strict transactions where data consistency is critical. Document databases (like Firestore or MongoDB) keep related data nested together in a single record, making reads fast and real-time syncing straightforward.',
    everydayAnalogy:
      'SQL is like a neatly cross-referenced spreadsheet workbook where every column has rules; NoSQL is like a filing cabinet of folders where each folder can hold slightly different notes.',
    example:
      'Banking ledgers or order-inventory systems lean toward SQL; chat threads, user profiles, and live collaborative state fit naturally into NoSQL.',
    practicalTip:
      'Don’t overthink it early on—pick SQL when relationships and complex queries matter most, and NoSQL when nested documents and live updates are the priority.',
  },
  {
    id: 'ai-transformers',
    title: 'How AI Language Models & Transformers Work',
    aliases: ['llm', 'llms', 'transformer', 'transformers', 'self-attention', 'neural network', 'neural networks', 'machine learning', 'large language model'],
    coreIdea:
      'Modern language models work by turning text into numeric tokens and learning patterns across massive amounts of writing so they can predict the most fitting continuation word by word.',
    howItWorks:
      'Text is first split into subword pieces called tokens and converted into high-dimensional vectors (embeddings). Inside a transformer, **self-attention** layers let each token look back at earlier tokens to figure out context—like what "it" refers to in a sentence—before feed-forward layers and a probability distribution pick the next token.',
    everydayAnalogy:
      'Self-attention works like reading a mystery novel with a highlighter: when you hit a clue on page 50, your brain lights up the matching detail from page 4 so the whole sentence clicks into place.',
    example:
      'If a prompt starts with "The trophy didn’t fit in the suitcase because it was too...", attention weighs "trophy" vs "suitcase" depending on whether the next word is "big" or "small".',
    practicalTip:
      'Clear context and specific examples in a prompt matter so much because the model relies directly on the words in front of it to steer attention.',
  },
  {
    id: 'git-vcs',
    title: 'Git & Version Control',
    aliases: ['git', 'github', 'version control', 'git commit', 'git branch'],
    coreIdea:
      'Git is a time machine for your code—it saves clean snapshots of your project so you can experiment freely, collaborate, and roll back any mistake without panic.',
    howItWorks:
      'Instead of saving `final_v2_REAL.zip`, Git tracks every change inside commits. Branches let you try a risky feature in isolation while keeping your main working version untouched, and merging brings those changes back together once they’re tested.',
    everydayAnalogy:
      'It’s like save slots in a video game: you drop a save before trying a tough boss fight, and if things go sideways, you load right back to safety.',
    example:
      'The daily loop is usually `git status` to see what changed, `git add .` to stage files, and `git commit -m "Describe the change"` to lock in a snapshot.',
    practicalTip:
      'Commit small, focused changes often rather than one giant end-of-week commit—debugging becomes dramatically easier when each step is isolated.',
  },
  {
    id: 'api-rest',
    title: 'What an API Is',
    aliases: ['api', 'apis', 'rest api', 'restful', 'api endpoint', 'json api', 'webhook'],
    coreIdea:
      'An API (Application Programming Interface) is an agreed-upon menu that lets two pieces of software talk to each other and exchange data cleanly.',
    howItWorks:
      'One program exposes specific endpoints (URLs) that accept structured inputs and return predictable JSON responses, hiding all the messy database or calculation details behind the scenes.',
    everydayAnalogy:
      'Think of a waiter at a restaurant: you (the client) read the menu and place an order with the waiter (the API), who takes it to the kitchen (the server) and brings your food back without you ever stepping near the stove.',
    example:
      'A weather app calls a forecast API with your city coordinates and receives back temperature, humidity, and rain odds as clean JSON.',
    practicalTip:
      'Always validate incoming inputs on the server side of an API—never trust that the client only sent clean data.',
  },
  {
    id: 'security-encryption',
    title: 'Encryption, HTTPS & Passwords',
    aliases: ['encryption', 'encrypt', 'https', 'password hashing', 'password security', 'hashing', 'authentication'],
    coreIdea:
      'Encryption scrambles data so only someone with the right key can read it, while password hashing turns secrets into irreversible fingerprints so even a leaked database stays safe.',
    howItWorks:
      'When you visit an `HTTPS` site, your browser and the server perform a quick handshake using public-key cryptography to agree on a private session key, encrypting every message in transit. For stored passwords, servers use slow one-way hashing algorithms (like Argon2 or bcrypt) plus random salts so the original password is never actually saved.',
    everydayAnalogy:
      'Encryption is like locking a letter inside a combination safe; hashing is like grinding a key into metal dust and only keeping a photo of the dust pattern to verify future keys.',
    example:
      'That padlock icon in your browser bar means anyone on the same public Wi-Fi sees scrambled noise instead of your logins or messages.',
    practicalTip:
      'Using a password manager with unique passphrases per site protects you far more than inventing one clever password with symbols.',
  },
  {
    id: 'gravity-black-holes',
    title: 'Gravity, Orbits & Black Holes',
    aliases: ['gravity', 'black hole', 'black holes', 'spacetime', 'general relativity', 'how orbits work'],
    coreIdea:
      'Gravity isn’t just an invisible tether pulling things down—according to Einstein, mass and energy actually curve the fabric of spacetime around them, and objects follow those curves.',
    howItWorks:
      'Planets and moons stay in orbit because they are moving sideways at just the right speed: as gravity pulls them inward, they keep "missing" the star or planet they’re falling toward. When a massive star collapses into an ultra-tiny space, spacetime bends so steeply that once something crosses the event horizon, not even light has enough speed to climb back out.',
    everydayAnalogy:
      'Picture placing a bowling ball in the middle of a stretched trampoline: it creates a deep dip, and rolling a marble sideways makes it curve around the bowling ball in an orbit.',
    example:
      'The International Space Station isn’t actually free of Earth’s gravity—gravity up there is still ~90% as strong as on the ground! Astronauts float because both they and the station are in continuous free-fall around Earth.',
    practicalTip:
      'Even GPS satellites have to correct their atomic clocks for tiny relativistic time shifts caused by weaker gravity higher above Earth.',
  },
  {
    id: 'photosynthesis',
    title: 'Photosynthesis',
    aliases: ['photosynthesis', 'chlorophyll', 'calvin cycle', 'how plants make food'],
    coreIdea:
      'Photosynthesis is how plants turn sunlight, water, and carbon dioxide into sugar for fuel—releasing the oxygen we breathe as a byproduct.',
    howItWorks:
      'Inside plant cells, green chlorophyll pigments inside chloroplasts absorb red and blue sunlight (reflecting green, which is why leaves look green). That solar energy splits water molecules (`H2O`), releases oxygen (`O2`) into the air, and powers the Calvin cycle to stitch carbon dioxide (`CO2`) into glucose.',
    everydayAnalogy:
      'Leaves act like tiny solar-powered bakeries: sunlight is the electricity, water and air are the raw ingredients, and glucose is the bread that keeps the plant growing.',
    example:
      'Nearly all the energy in the food you eat—from apples to beef—started as sunlight captured by photosynthesis.',
    practicalTip:
      'Houseplants droop when light is too low because they can’t run photosynthesis fast enough to maintain energy and water pressure.',
  },
  {
    id: 'dna-genetics',
    title: 'DNA & Genetics',
    aliases: ['dna', 'rna', 'genetics', 'genome', 'chromosome', 'protein synthesis'],
    coreIdea:
      'DNA is the biological instruction manual inside nearly every living cell, written using a four-letter chemical alphabet: A, T, C, and G.',
    howItWorks:
      'The famous double helix pairs `A` with `T` and `C` with `G`. Specific stretches of DNA—called genes—are copied into temporary RNA messages, which tiny cellular factories (ribosomes) read three letters at a time to assemble amino acids into proteins that build tissues and run metabolism.',
    everydayAnalogy:
      'DNA is the master reference cookbook kept safely in the kitchen office, RNA is a handwritten recipe card taken out to the prep counter, and proteins are the dishes that actually get cooked.',
    example:
      'Humans share roughly 99.9% of their DNA sequence with one another—that tiny 0.1% variation accounts for differences in eye color, height, and traits.',
    practicalTip:
      'Mutations aren’t always bad—most are neutral, some cause illness, and occasional helpful ones drive adaptation over generations.',
  },
  {
    id: 'electricity-circuits',
    title: 'Electricity: Voltage, Current & Resistance',
    aliases: ['electricity', 'voltage', 'electric current', 'electrical resistance', 'ohm', 'ohms', 'circuit', 'amperes', 'amperage', 'watts', 'how batteries work'],
    coreIdea:
      'Electricity behaves a lot like water moving through pipes: voltage is the push, current is the flow rate, and resistance is how narrow the pipe is.',
    howItWorks:
      'Voltage (volts, `V`) measures electrical pressure pushing electrons through a conductor. Current (amps, `I`) counts how much charge flows past a point each second, and resistance (ohms, `R`) slows that flow down. They obey Ohm’s Law: `V = I × R`, while power in watts equals `V × I`.',
    everydayAnalogy:
      'Think of a garden hose: water pressure at the tap is voltage, gallons per minute coming out is current, and pinching the hose with your thumb is resistance.',
    example:
      'A phone charger might deliver 5 volts at 3 amps (`5 × 3 = 15 watts`), whereas a fast USB-C laptop charger raises voltage to 20 volts to push 65–100 watts without melting thin wires.',
    practicalTip:
      'When electronics get warm, that’s electrical energy turning into heat as current pushes through resistance.',
  },
  {
    id: 'quantum-computing',
    title: 'Quantum Computing',
    aliases: ['quantum', 'qubit', 'qubits', 'superposition', 'entanglement'],
    coreIdea:
      'Regular computers process strict `0`s and `1`s one state at a time, while quantum computers use qubits that can occupy blends of `0` and `1` simultaneously to tackle specific hard math problems.',
    howItWorks:
      'Through **superposition**, a qubit exists as a wave-like probability mix until measured, and **entanglement** links multiple qubits so changing one instantly constrains the others. Clever quantum algorithms choreograph those probability waves so wrong answers cancel out and the right answer amplifies.',
    everydayAnalogy:
      'Searching a maze on a regular computer is like walking down one corridor at a time; a quantum algorithm acts more like ripples of water spreading through pathways and interfering so the exit lights up.',
    example:
      'Quantum computers won’t replace your laptop for browsing or games—they shine specifically at simulating molecules for new medicines, logistics optimization, and factoring giant numbers.',
    practicalTip:
      'Because qubits lose their fragile quantum state at the slightest vibration or heat, most quantum chips have to be cooled colder than outer space.',
  },
  {
    id: 'sleep-brain',
    title: 'Sleep, Memory & Why We Need Rest',
    aliases: ['why do we sleep', 'how sleep works', 'rem sleep', 'circadian rhythm', 'sleep cycle', 'insomnia'],
    coreIdea:
      'Sleep isn’t idle downtime—it’s when your brain sorts memories, clears metabolic waste, repairs tissue, and resets emotional balance.',
    howItWorks:
      'You cycle roughly every 90 minutes through light sleep, deep slow-wave sleep, and REM (dream) sleep. Deep sleep restores physical energy and flushes out cellular byproducts, while REM sleep replays daytime experiences, strengthening neural pathways and cooling down emotional stress.',
    everydayAnalogy:
      'Skipping sleep is like never closing apps or restarting a computer while expecting a busy store to restock its shelves with customers still walking the aisles.',
    example:
      'If you practice a piano riff or study vocabulary before sleeping, your brain literally rehearses those firing patterns overnight so you perform better the next morning.',
    practicalTip:
      'Keeping your wake-up time steady—even on weekends—anchors your circadian rhythm way more effectively than trying to force an early bedtime.',
  },
  {
    id: 'focus-procrastination',
    title: 'Focus, Learning & Beating Procrastination',
    aliases: ['procrastinate', 'procrastination', 'beat procrastination', 'active recall', 'stay focused', 'how to focus'],
    coreIdea:
      'Procrastination is rarely laziness—it’s usually our brain avoiding discomfort, ambiguity, or the fear of doing something imperfectly.',
    howItWorks:
      'When a task feels huge or vague ("write my essay" or "build the whole app"), your brain’s threat system nudges you toward quick dopamine hits like scrolling your phone. Shrinking the starting step until it feels effortless lowers the friction enough for momentum to take over.',
    everydayAnalogy:
      'Getting started is like pushing a stalled car: the first two feet take all the effort, and once the wheels start rolling, steering takes almost none.',
    example:
      'Instead of telling yourself "study biology for 3 hours," tell yourself "open the notebook and summarize one page for 5 minutes." Half the time, starting is the whole battle.',
    practicalTip:
      'For remembering what you study, **active recall** (closing the book and explaining the idea in your own words) beats re-reading highlights several times over.',
  },
  {
    id: 'cooking-flavor',
    title: 'Everyday Cooking & Flavor Balance',
    aliases: ['flavor balance', 'cooking basics', 'how to cook better', 'salt acid fat heat'],
    coreIdea:
      'Most restaurant food tastes great not because of secret ingredients, but because of five simple balances: salt, acid, fat, heat, and aromatics.',
    howItWorks:
      'Salt wakes up natural flavors instead of making food taste salty; fat (olive oil, butter) carries aromas across your tongue; high dry heat creates savory caramelization (the Maillard reaction); and a splash of acid (lemon juice, vinegar) at the end cuts heaviness and makes dull dishes pop.',
    everydayAnalogy:
      'Cooking without acid is like listening to music with the treble turned all the way down—everything feels flat until a squeeze of lemon brings the high notes back.',
    example:
      'If a soup or pasta sauce tastes "missing something" even though you already salted it, try a teaspoon of lemon juice or vinegar before reaching for more salt.',
    practicalTip:
      'Preheating your pan before adding oil—and drying meat or veggies with a paper towel—gives you crisp golden browning instead of gray steamed food.',
  },
  {
    id: 'coffee-caffeine',
    title: 'Coffee & How Caffeine Works',
    aliases: ['caffeine', 'how coffee works', 'adenosine', 'caffeine crash'],
    coreIdea:
      'Caffeine doesn’t actually create new energy—it temporarily blocks the brain receptors that tell you you’re getting sleepy.',
    howItWorks:
      'All day long, a molecule called **adenosine** builds up in your brain and docks into receptors that make you feel drowsy. Caffeine has a similar shape, so it parks in those receptors first without triggering the sleepy signal, keeping dopamine and alertness humming until it wears off.',
    everydayAnalogy:
      'Caffeine is like putting a wooden wedge under the brake pedal rather than pressing the gas—eventually the adenosine waiting outside rushes back in once the wedge slips.',
    example:
      'Waiting 60–90 minutes after waking up before your first cup lets natural morning cortisol clear lingering grogginess and avoids an early afternoon crash.',
    practicalTip:
      'Caffeine has a half-life of roughly 5–6 hours, so a 4 PM coffee leaves half of its dose still active at 10 PM even if you can fall asleep.',
  },
  {
    id: 'compound-interest',
    title: 'Saving, Investing & Compound Interest',
    aliases: ['compound interest', 'rule of 72', 'how compound interest works'],
    coreIdea:
      'Compound interest is simply growth earning growth on top of itself—small amounts stay modest at first, then snowball dramatically over decades.',
    howItWorks:
      'With simple interest, you only earn returns on your starting deposit. With compounding, each year’s gains stay invested and generate their own gains the following year, turning steady contributions into an exponential curve.',
    everydayAnalogy:
      'Think of rolling a snowball down a long hill: the first ten feet barely pick up snow, but once it gets wider, every single roll adds a thick new layer.',
    example:
      'At an average 8% annual return, money roughly doubles every 9 years (the "Rule of 72": divide 72 by the percentage rate).',
    practicalTip:
      'Starting earlier with smaller amounts almost always beats starting ten years later with twice as much money.',
  },
  {
    id: 'climate-greenhouse',
    title: 'Weather, Climate & the Greenhouse Effect',
    aliases: ['greenhouse effect', 'weather vs climate', 'why do we have seasons', 'axial tilt'],
    coreIdea:
      'Weather is what the sky is doing this afternoon; climate is the long-term pattern across decades—and the greenhouse effect acts like a blanket keeping Earth livable.',
    howItWorks:
      'Sunlight passes easily through Earth’s atmosphere to warm the ground. As the ground radiates heat back upward as infrared energy, gases like water vapor, carbon dioxide (`CO2`), and methane absorb some of it and bounce warmth back down. Without any greenhouse effect, Earth would be a frozen ball; adding extra carbon thickens the blanket.',
    everydayAnalogy:
      'Weather is your mood today, while climate is your personality—and greenhouse gases work like glass panes in a parked car letting sunlight in while trapping heat inside.',
    example:
      'Seasons happen not because Earth gets closer to the sun in July, but because Earth’s 23.5° axial tilt aims one hemisphere more directly at the sun for half the year.',
    practicalTip:
      'Clouds form when warm moist air rises, cools down, and condenses onto microscopic dust or salt specks floating in the sky.',
  },
  {
    id: 'writing-clear',
    title: 'Writing Clearly & Persuasive Emails',
    aliases: ['write clearly', 'better writing', 'improve writing', 'persuasive writing'],
    coreIdea:
      'Great writing isn’t about sounding fancy—it’s about removing friction so the reader grasps your main point on the first pass.',
    howItWorks:
      'Put your core request or conclusion near the top instead of burying it at the end, prefer active verbs over passive phrasing, and vary sentence length so paragraphs breathe naturally.',
    everydayAnalogy:
      'Good writing is like clean window glass: the reader notices the view right away rather than noticing the glass itself.',
    example:
      'Instead of "Due to the fact that we are experiencing delays, an extension is requested," try "Could we move the deadline to Friday? We hit a quick snag with testing."',
    practicalTip:
      'Reading a draft out loud for 30 seconds instantly reveals clunky sentences and repeated words your eyes skip over silently.',
  },
  {
    id: 'solar-system',
    title: 'Our Solar System & Planets',
    aliases: ['solar system', 'planets in our solar system', 'why is pluto a dwarf planet'],
    coreIdea:
      'Our solar system has eight planets orbiting the sun: four rocky inner worlds (Mercury, Venus, Earth, Mars) and four giant outer worlds (Jupiter, Saturn, Uranus, Neptune).',
    howItWorks:
      'Closer to the young sun, heat vaporized lighter gases, leaving rocky metallic planets behind; farther out past the frost line, ice and gas clumped into huge gas giants (Jupiter, Saturn) and ice giants (Uranus, Neptune).',
    everydayAnalogy:
      'If the sun were the size of a front door, Earth would be roughly the size of a nickel about two city blocks away.',
    example:
      'Venus is actually hotter than Mercury even though Mercury is closer to the sun, because Venus’s thick `CO2` atmosphere traps heat relentlessly.',
    practicalTip:
      'Pluto wasn’t erased—it was reclassified as a dwarf planet in 2006 after astronomers discovered many similar icy worlds out in the Kuiper Belt.',
  },
  {
    id: 'human-heart-body',
    title: 'How the Heart & Lungs Work Together',
    aliases: ['how the heart works', 'heart and lungs', 'how blood circulates', 'circulatory system'],
    coreIdea:
      'Your lungs pull oxygen from the air into your bloodstream, and your heart acts as a double pump sending that oxygen-rich blood to every cell in your body.',
    howItWorks:
      'The right side of the heart pushes used blood through the lungs to drop off carbon dioxide and pick up fresh oxygen; the stronger left side blasts that oxygenated blood out through arteries to muscles and organs, then veins carry it back to repeat the loop.',
    everydayAnalogy:
      'Think of your bloodstream as a continuous delivery train: the lungs are the loading dock for oxygen, the cells are the customers, and the heart is the engine keeping the whole loop moving roughly 100,000 beats a day.',
    example:
      'When you exercise, muscles burn fuel faster and produce more `CO2`, so your brain nudges both your breathing rate and heart rate up within seconds.',
    practicalTip:
      'Even brisk 20-minute walks improve how efficiently your heart pumps and how well cells use oxygen.',
  },
];

export const COUNTRY_CAPITALS: Record<string, string> = {
  usa: 'Washington, D.C.',
  'united states': 'Washington, D.C.',
  america: 'Washington, D.C.',
  uk: 'London',
  'united kingdom': 'London',
  england: 'London',
  france: 'Paris',
  germany: 'Berlin',
  italy: 'Rome',
  spain: 'Madrid',
  portugal: 'Lisbon',
  japan: 'Tokyo',
  china: 'Beijing',
  india: 'New Delhi',
  korea: 'Seoul',
  'south korea': 'Seoul',
  vietnam: 'Hanoi',
  thailand: 'Bangkok',
  indonesia: 'Jakarta',
  philippines: 'Manila',
  malaysia: 'Kuala Lumpur',
  singapore: 'Singapore',
  taiwan: 'Taipei',
  australia: 'Canberra',
  canada: 'Ottawa',
  mexico: 'Mexico City',
  brazil: 'Brasília',
  argentina: 'Buenos Aires',
  colombia: 'Bogotá',
  chile: 'Santiago',
  peru: 'Lima',
  egypt: 'Cairo',
  nigeria: 'Abuja',
  kenya: 'Nairobi',
  morocco: 'Rabat',
  'south africa': 'Pretoria (executive), Cape Town (legislative), and Bloemfontein (judicial)',
  russia: 'Moscow',
  turkey: 'Ankara',
  greece: 'Athens',
  sweden: 'Stockholm',
  norway: 'Oslo',
  denmark: 'Copenhagen',
  finland: 'Helsinki',
  netherlands: 'Amsterdam',
  belgium: 'Brussels',
  austria: 'Vienna',
  switzerland: 'Bern',
  poland: 'Warsaw',
  ukraine: 'Kyiv',
  ireland: 'Dublin',
  iceland: 'Reykjavik',
  'new zealand': 'Wellington',
  'saudi arabia': 'Riyadh',
  uae: 'Abu Dhabi',
  israel: 'Jerusalem',
  pakistan: 'Islamabad',
  bangladesh: 'Dhaka',
  nepal: 'Kathmandu',
};

export const QUICK_FACTS: Array<{ pattern: RegExp; answers: string[] }> = [
  {
    pattern: /\b(speed of light|how fast is light)\b/i,
    answers: [
      'Light travels through a vacuum at roughly **299,792 kilometers per second** (about 186,282 miles per second). At that pace, a beam of light could circle Earth over seven times in a single second.',
    ],
  },
  {
    pattern: /\b(tallest mountain|highest mountain|mount everest)\b/i,
    answers: [
      '**Mount Everest** is the highest peak above sea level at **8,848.86 meters** (29,031.7 feet), sitting on the border of Nepal and China. (Measured from its underwater base on the ocean floor, though, Hawaii’s Mauna Kea is actually taller!)',
    ],
  },
  {
    pattern: /\b(largest ocean|biggest ocean|oceans on earth|how many oceans)\b/i,
    answers: [
      'Earth’s ocean is commonly divided into five named basins: the **Pacific** (by far the largest, covering nearly a third of the planet), **Atlantic**, **Indian**, **Southern**, and **Arctic**.',
    ],
  },
  {
    pattern: /\b(how many continents|list.*continents|biggest continent)\b/i,
    answers: [
      'Most geography models count **seven continents**: Asia (the largest by both area and population), Africa, North America, South America, Antarctica, Europe, and Australia/Oceania.',
    ],
  },
  {
    pattern: /\b(hottest planet|closest planet|biggest planet|largest planet|how many planets)\b/i,
    answers: [
      'There are **8 planets** in our solar system. **Mercury** is closest to the sun, **Venus** is the hottest because of its runaway greenhouse atmosphere, and **Jupiter** is the largest—more massive than all the other planets combined.',
    ],
  },
  {
    pattern: /\b(boiling point|water boil|freezing point|water freeze)\b/i,
    answers: [
      'At standard sea-level pressure, pure water freezes at **0°C (32°F)** and boils at **100°C (212°F)**. Up in the mountains where air pressure is lower, water actually boils at a slightly lower temperature.',
    ],
  },
  {
    pattern: /\b(meaning of life|42)\b/i,
    answers: [
      'Douglas Adams joked it’s **42**, though in practice it usually comes down to staying curious, building things you care about, and sharing good moments with people you like.',
    ],
  },
];
