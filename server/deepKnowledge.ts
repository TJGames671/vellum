import type { KnowledgeTopic } from './knowledgeBase.ts';

export const DEEP_KNOWLEDGE_TOPICS: KnowledgeTopic[] = [
  {
    id: 'machine-learning-gradient-descent',
    title: 'Machine Learning, Training & Gradient Descent',
    aliases: ['machine learning', 'supervised learning', 'unsupervised learning', 'gradient descent', 'overfitting', 'underfitting', 'training data', 'loss function', 'backpropagation'],
    coreIdea:
      'Instead of hand-writing explicit if/else rules, machine learning lets a program adjust millions of numerical weights automatically until its predictions match real examples—usually by rolling downhill along a **loss function** via **gradient descent**.',
    howItWorks:
      'In **supervised learning**, you feed labeled examples (like emails tagged spam or not spam), measure how wrong the model’s guess is (**loss**), and use **backpropagation** + **gradient descent** to nudge every weight slightly in the direction that shrinks the error. In **unsupervised learning**, the model discovers hidden clusters or structure on its own. If it memorizes training quirks instead of general patterns, that’s **overfitting**.',
    everydayAnalogy:
      'Imagine standing blindfolded on a foggy hillside trying to reach the lowest valley floor: at every step, you feel which direction slopes downward beneath your feet and take a measured step that way (**gradient descent**).',
    example:
      'A spam filter trained on 100,000 emails learns weighted combinations of clues—sketchy links, urgent phrasing, sender reputation—while testing against unseen emails ensures it didn’t just memorize old messages.',
    practicalTip:
      'Always hold back a separate **validation/test set** the model never trains on; high training accuracy paired with poor test accuracy is the classic red flag for overfitting.',
  },
  {
    id: 'docker-containers-cloud',
    title: 'Docker, Containers & Cloud Computing',
    aliases: ['docker', 'containers', 'containerization', 'kubernetes', 'virtual machine', 'cloud computing', 'microservices', 'serverless'],
    coreIdea:
      'Containers (like Docker) package an app together with its exact runtime, libraries, and config into a lightweight portable box so it runs identically on your laptop and on any cloud server.',
    howItWorks:
      'Unlike full Virtual Machines—which emulate an entire separate guest operating system—containers share the host machine’s Linux kernel while isolating processes, filesystems, and network ports using namespaces and cgroups. Tools like Kubernetes automate starting, scaling, and restarting hundreds of containers across cloud servers.',
    everydayAnalogy:
      'Virtual machines are like building a separate standalone house for every appliance; containers are like standardized shipping containers—same dimensions, lock cleanly onto any ship, train, or truck without repacking what’s inside.',
    example:
      'When you define a `Dockerfile` with Node 20 and your dependencies, teammates on macOS, Windows, and Linux servers get the exact same environment—ending "well, it worked on my machine."',
    practicalTip:
      'Keep Docker images slim by using `.dockerignore` (skip `node_modules` and `.git`) and multi-stage builds so production containers stay fast and secure.',
  },
  {
    id: 'operating-systems-concurrency',
    title: 'Operating Systems, Processes, Threads & Concurrency',
    aliases: ['operating system', 'processes vs threads', 'multithreading', 'concurrency', 'deadlock', 'race condition', 'kernel', 'async vs parallel'],
    coreIdea:
      'An operating system’s kernel acts as the traffic controller between hardware and apps—slicing CPU time across **processes** (isolated programs) and **threads** (lighter workers sharing memory inside one program).',
    howItWorks:
      'Each **process** gets its own protected memory space so a crash in your browser tab doesn’t take down your music player. Inside a process, multiple **threads** share memory to run tasks concurrently. **Concurrency** means juggling multiple tasks cleanly (even on one core via rapid switching or async I/O), whereas **parallelism** means literally running instructions simultaneously across multiple CPU cores.',
    everydayAnalogy:
      'One chef chopping onions while pasta boils is **concurrency** (overlapping waiting time); hiring three chefs to chop three dishes at the exact same instant is **parallelism**.',
    example:
      'Two threads incrementing the same bank balance simultaneously without a lock can read the same old value and overwrite each other—a classic **race condition**; if two threads wait forever on locks held by each other, that’s a **deadlock**.',
    practicalTip:
      'For network-heavy code (APIs, databases), non-blocking async I/O scales dramatically cleaner than spawning thousands of OS threads.',
  },
  {
    id: 'compilers-interpreters',
    title: 'Compilers vs Interpreters & How Code Executes',
    aliases: ['compiler vs interpreter', 'compiler', 'interpreter', 'bytecode', 'jit compilation', 'assembly language', 'machine code'],
    coreIdea:
      'CPUs only understand raw binary **machine code**, so human-friendly languages either translate the whole program ahead of time (**compilers** like C/Rust) or read and execute it step by step at runtime (**interpreters** like classic Python/Bash).',
    howItWorks:
      'A **compiler** parses your source code into an Abstract Syntax Tree, checks types, optimizes loops and memory, and outputs native CPU instructions before anyone runs the app. Many modern runtimes (Java JVM, V8 JavaScript, C#) blend both worlds using **JIT (Just-In-Time) compilation**: starting fast via bytecode interpretation, then compiling hot loops into native machine code on the fly.',
    everydayAnalogy:
      'Compiling is like translating an entire novel into Spanish before publishing it—upfront work, super fast to read afterward. Interpreting is like a live translator whispering sentence by sentence during a speech.',
    example:
      'Rust catches memory and type errors at compile time and ships a fast native binary, whereas Python lets you test individual lines interactively in a REPL without a separate build step.',
    practicalTip:
      'Understanding compilation pipelines helps demystify error messages: syntax errors fail during parsing, type errors fail during semantic analysis, and runtime exceptions happen only when executing.',
  },
  {
    id: 'graphql-websockets',
    title: 'GraphQL, WebSockets & Real-Time APIs',
    aliases: ['graphql', 'websockets', 'websocket', 'server sent events', 'sse', 'real time api', 'grpc', 'rest vs graphql'],
    coreIdea:
      'While traditional REST APIs work like request-and-reply postcards, **GraphQL** lets the client ask for the exact shape of nested data in one trip, and **WebSockets** / **SSE** keep a live pipe open so servers can push updates instantly.',
    howItWorks:
      'In REST, loading a user, their posts, and comments might take three endpoints (or return huge unwanted fields). GraphQL uses one typed schema endpoint where clients specify exact fields. For live chat, stock tickers, or multiplayer cursors, polling wastes bandwidth; **WebSockets** upgrade HTTP to a two-way persistent connection, while **Server-Sent Events (SSE)** stream one-way updates cleanly over standard HTTP.',
    everydayAnalogy:
      'REST is ordering fixed combo meals off a menu; GraphQL is building a custom bowl with only the ingredients you want; WebSockets are staying on a live phone call instead of hanging up and redialing every two seconds.',
    example:
      'AI chat interfaces commonly stream tokens over SSE (`text/event-stream`), while collaborative whiteboards and multiplayer games rely on bidirectional WebSockets.',
    practicalTip:
      'Reach for SSE whenever only the server needs to push live updates (notifications, feeds, streaming text)—it reconnects automatically and plays nicely with standard HTTP proxies.',
  },
  {
    id: 'cybersecurity-threats',
    title: 'Cybersecurity Essentials (Phishing, MFA, Injection & Zero Trust)',
    aliases: ['cybersecurity', 'phishing', 'multi factor authentication', 'mfa', 'sql injection', 'xss', 'cross site scripting', 'zero trust', 'ransomware'],
    coreIdea:
      'Most real-world security breaches exploit human trust or unvalidated user input rather than Hollywood-style math cracking—defending well means layering **MFA**, strict **input sanitization**, and **least-privilege** access.',
    howItWorks:
      '**Phishing** tricks people into handing over credentials on lookalike sites; **MFA** (especially passkeys/hardware keys) stops stolen passwords from working alone. On the code side, **SQL injection** happens when raw user text is glued into database queries, and **XSS** runs malicious scripts injected into webpages. **Zero Trust** assumes no network is automatically safe and verifies every request.',
    everydayAnalogy:
      'Password-only login is like a front door with one latch; MFA adds a separate deadbolt that only your phone or physical key can turn, while parameterized queries ensure visitors can’t rewrite your filing clerk’s instructions.',
    example:
      'Using parameterized SQL (`WHERE email = $1`) instead of string concatenation makes classic SQL injection impossible because user text is treated strictly as data, never executable SQL.',
    practicalTip:
      'Enabling hardware-backed passkeys or app-based MFA on your primary email and password manager protects 90% of your digital life in ten minutes.',
  },
  {
    id: 'robotics-control-loops',
    title: 'Robotics, Sensors & PID Control Loops',
    aliases: ['robotics', 'pid controller', 'control loop', 'feedback loop', 'sensors and actuators', 'autonomous robot', 'kalman filter'],
    coreIdea:
      'Robots stay balanced, steer smoothly, and grip fragile objects without crushing them using **closed-loop feedback**: continuously sensing reality, comparing it against a target, and adjusting motors smoothly (**PID control**).',
    howItWorks:
      'A **PID controller** blends three corrections every millisecond: **Proportional** (push harder the farther off-target you are), **Integral** (fix stubborn lingering drift over time), and **Derivative** (pump the brakes as you approach the target so you don’t overshoot). Sensor fusion (like Kalman filters) combines noisy GPS, gyroscopes, and cameras into a steady estimate.',
    everydayAnalogy:
      'Cruise control or steering a car into a lane is pure PID control: you glance at the lane line, nudge the wheel proportional to how far off-center you are, and ease off smoothly so you don’t swerve across the road.',
    example:
      'A quadcopter drone checks its gyroscopes hundreds of times per second and tweaks four motor speeds via PID loops—without that constant feedback, it would flip upside down in half a second.',
    practicalTip:
      'In both robotics and software systems (like autoscaling), adding a little damping (the D term) prevents wild oscillation when reacting to sudden spikes.',
  },
  {
    id: 'blockchain-consensus',
    title: 'Blockchains, Cryptographic Ledgers & Consensus',
    aliases: ['blockchain', 'bitcoin', 'ethereum', 'proof of work', 'proof of stake', 'smart contract', 'cryptocurrency', 'decentralized ledger'],
    coreIdea:
      'A blockchain is a shared, append-only ledger where every new batch ("block") of transactions is linked cryptographically to the previous one, letting strangers agree on history without a central bank.',
    howItWorks:
      'Each block carries a cryptographic hash of the previous block—changing one old number breaks every hash after it, making tampering immediately obvious. Because anyone can propose blocks, networks rely on consensus rules like **Proof of Work** (solving costly hash puzzles) or **Proof of Stake** (locking collateral that gets slashed for cheating) so rewriting history is economically impractical.',
    everydayAnalogy:
      'Imagine a public glass notebook in a town square where thousands of people keep identical copies, and every page starts by writing a tamper-evident fingerprint of the page before it.',
    example:
      'If Alice tries to spend the same digital coin twice, the network’s consensus nodes compare transaction histories and reject the conflicting second transaction.',
    practicalTip:
      'Blockchains shine when multiple mutually distrusting parties need shared tamper-proof state; for normal apps with one trusted operator, a standard database is vastly faster and cheaper.',
  },
  {
    id: 'calculus-derivatives-integrals',
    title: 'Calculus Intuitively (Derivatives & Integrals)',
    aliases: ['calculus', 'derivative', 'integral', 'differentiation', 'integration', 'limits calculus', 'rate of change'],
    coreIdea:
      'Calculus is the mathematics of continuous change built on two mirror-image ideas: **derivatives** zoom in to find the exact speed/slope right now, and **integrals** add up countless tiny slices to find the accumulated total.',
    howItWorks:
      'If you track distance over time, the **derivative** tells you your instantaneous speedometer reading at any split second (rate of change). Going backwards, if you only record your speed second by second, the **integral** sums the area under that speed curve to recover total distance traveled. The Fundamental Theorem of Calculus proves those two operations undo each other.',
    everydayAnalogy:
      'A speedometer is a **derivative** (how fast your position is changing right this instant); an odometer is an **integral** (adding up every tiny bit of distance covered over the whole trip).',
    example:
      'Engineers use derivatives to find the exact angle or price that maximizes efficiency/profit (where the slope hits zero), and integrals to calculate rocket fuel burned or the volume of curved structures.',
    practicalTip:
      'Whenever you hear "rate of change" or "slope," think derivative; whenever you hear "accumulated total" or "area under the curve," think integral.',
  },
  {
    id: 'linear-algebra-vectors',
    title: 'Linear Algebra (Vectors, Matrices & Transformations)',
    aliases: ['linear algebra', 'vectors', 'matrices', 'matrix multiplication', 'eigenvalues', 'eigenvectors', 'dot product'],
    coreIdea:
      'Linear algebra treats lists of numbers as geometric arrows (**vectors**) and grids of numbers (**matrices**) as machines that stretch, rotate, or project whole spaces at once—forming the math backbone of 3D graphics and modern AI.',
    howItWorks:
      'A **dot product** measures how aligned two vectors point (used everywhere from lighting reflections to semantic search similarity). Multiplying a vector by a **matrix** applies a linear transformation cleanly. **Eigenvectors** are special directions that only stretch or flip—never rotate—under a transformation, revealing a system’s natural axes.',
    everydayAnalogy:
      'A vector is an instruction like "walk 3 blocks east, 4 blocks north"; a matrix is like tilting or scaling the entire city map at once so every address moves consistently.',
    example:
      'Every time you rotate a 3D video game camera or run a neural network layer, your GPU multiplies thousands of vectors by matrices in parallel.',
    practicalTip:
      'Thinking of matrices geometrically as rotations, shears, and projections—instead of lifeless grids of arithmetic—makes linear algebra click ten times faster.',
  },
  {
    id: 'logarithms-exponential',
    title: 'Logarithms, Exponential Growth & Scales',
    aliases: ['logarithm', 'logarithms', 'exponential growth', 'decibels', 'richter scale', 'ph scale', 'binary search log'],
    coreIdea:
      'Exponential growth multiplies by a fixed factor every step, blowing up shockingly fast—while a **logarithm** is its reverse, counting *how many steps* of multiplication it takes to reach a number.',
    howItWorks:
      '`log10(1000) = 3` simply asks: "10 multiplied by itself how many times equals 1000?" Because logarithms compress huge multi-order-of-magnitude ranges into readable steps, scientists use them for **decibels** (sound), **Richter magnitude** (earthquakes), and **pH** (acidity). In computing, `O(log n)` means halving the search space each step.',
    everydayAnalogy:
      'If counting normally is climbing stairs 1 step at a time, logarithms count how many times you have to **double** your stride—meaning going from 1,000 items to 1,000,000,000 items only adds 20 extra binary-search checks!',
    example:
      'A magnitude 7 earthquake releases ~32 times more energy than a magnitude 6 (and ~1,000 times more than a magnitude 5), because each +1 step is multiplicative, not linear.',
    practicalTip:
      'When reading any logarithmic chart (audio decibels, pH, seismic scales), remember that moving just 1 or 2 ticks represents a massive jump in real intensity.',
  },
  {
    id: 'prime-numbers-modular',
    title: 'Prime Numbers & Modular Arithmetic',
    aliases: ['prime numbers', 'modular arithmetic', 'modulo', 'prime factorization', 'rsa encryption', 'fundamental theorem of arithmetic'],
    coreIdea:
      '**Prime numbers** (divisible only by 1 and themselves) are the indivisible atoms of all whole numbers, and pairing them with wrap-around **clock math** (modular arithmetic) quietly secures online banking and HTTPS.',
    howItWorks:
      'Every integer factors uniquely into primes. Multiplying two huge 300-digit primes together takes a laptop microseconds, yet factoring the product back into those two original primes would take classical computers longer than the age of the universe. **Modular arithmetic** (`a mod n`) tracks only remainders after division, letting RSA and Diffie-Hellman lock and unlock secrets cleanly.',
    everydayAnalogy:
      'Modular arithmetic is literally clock math: 10 o’clock plus 5 hours wraps around to 3 o’clock (`15 mod 12 = 3`). Mixing paint colors is easy to do forward and nearly impossible to un-mix backward.',
    example:
      'Hashing algorithms, hash tables, calendar weekday calculations, and RSA public-key encryption all rely directly on remainders and prime properties.',
    practicalTip:
      'To test manually whether a number like `197` is prime, you only need to check prime divisors up to its square root (`~14`: 2, 3, 5, 7, 11, 13).',
  },
  {
    id: 'paradoxes-infinity',
    title: 'Mathematical Paradoxes & Levels of Infinity',
    aliases: ['infinity', 'georg cantor', 'hilberts hotel', "hilbert's hotel", 'zeno paradox', "zeno's paradox", 'russells paradox', 'paradoxes', 'monty hall'],
    coreIdea:
      'Infinity isn’t a giant number—it behaves by strange rules where a part can match the whole, and Georg Cantor proved some infinities (like all real decimals) are strictly *bigger* than others (like whole counting numbers).',
    howItWorks:
      'In **Hilbert’s Hotel**, a hotel with infinitely many rooms—all full—can still fit a new guest by moving everyone from room `n` to `n+1`. Yet Cantor’s diagonal argument showed you can never list all real decimals in a numbered sequence, proving uncountable infinity is larger than countable infinity. Meanwhile, **Monty Hall** shows probability updates sharply when someone reveals a known wrong door.',
    everydayAnalogy:
      'Counting numbers (`1, 2, 3...`) are like stepping stones across a stream; real numbers (`0.14159...`) are the continuous water flowing between every single stone—no matter how many stones you place, far more water exists between them.',
    example:
      'In the Monty Hall problem, switching doors after the host reveals a goat doubles your winning odds from `1/3` to `2/3` because the host’s reveal concentrates the remaining probability onto the unchosen door.',
    practicalTip:
      'Whenever a paradox feels mind-bending, check whether hidden assumptions (like "infinite sums must blow up" or "new information doesn’t change earlier odds") slipped into your intuition.',
  },
  {
    id: 'chaos-theory-fractals',
    title: 'Chaos Theory, Butterfly Effect & Fractals',
    aliases: ['chaos theory', 'butterfly effect', 'fractals', 'mandelbrot', 'nonlinear dynamics', 'sensitive dependence'],
    coreIdea:
      '**Chaos theory** studies deterministic systems—like weather or turbulent water—that follow strict physical laws yet amplify tiny initial differences so wildly that long-range exact prediction becomes impossible.',
    howItWorks:
      'Chaotic doesn’t mean random! Every step obeys fixed equations, yet rounding a starting temperature by `0.0001°` snowballs exponentially over days (**sensitive dependence on initial conditions**). Many chaotic systems trace self-similar geometric patterns called **fractals** (like coastlines, ferns, lightning, and the Mandelbrot set) that look intricate at every magnification.',
    everydayAnalogy:
      'Balancing a pencil vertically on its sharp tip follows pure gravity—no randomness involved—yet a microscopic air draft decides whether it falls left or right within a split second.',
    example:
      'This is why weather forecasts are impressively accurate 3–5 days out, decent at 7–10 days, and fundamentally limited beyond ~2 weeks no matter how big supercomputers get.',
    practicalTip:
      'In chaotic systems (markets, weather, ecosystems), plan for a *range* of likely trajectories (ensembles) rather than betting everything on a single pinpoint forecast.',
  },
  {
    id: 'formal-logic-fallacies',
    title: 'Logic, Arguments & Common Logical Fallacies',
    aliases: ['logical fallacy', 'logical fallacies', 'straw man', 'ad hominem', 'false dilemma', 'slippery slope', 'deductive vs inductive', 'syllogism'],
    coreIdea:
      'Sound reasoning connects clear premises to conclusions cleanly—while **logical fallacies** are persuasive-sounding traps that attack the speaker, exaggerate an opponent’s point, or force fake either/or choices.',
    howItWorks:
      '**Deductive reasoning** guarantees a conclusion if the premises are true ("All mammals have hearts; whales are mammals; therefore whales have hearts"). **Inductive reasoning** infers general rules from repeated observations. Fallacies break that chain: **straw man** distorts someone’s view to knock it down easily, **ad hominem** insults the person instead of their evidence, and **false dilemma** pretends only two extremes exist.',
    everydayAnalogy:
      'Spotting logical fallacies is like knowing magic tricks: once you see the trapdoor (**straw man**) or the misdirection (**red herring**), the illusion loses its power over your decisions.',
    example:
      'Saying "If you don’t support banning all cars tomorrow, you hate the planet" is a classic **false dilemma**—ignoring hybrids, transit, zoning, and countless middle paths.',
    practicalTip:
      'Practice **steel-manning** instead of straw-manning: summarize the strongest version of someone else’s argument before deciding whether you disagree.',
  },
  {
    id: 'quantum-mechanics-principles',
    title: 'Quantum Mechanics (Superposition, Entanglement & Uncertainty)',
    aliases: ['quantum mechanics', 'quantum physics', 'schrodinger', 'heisenberg uncertainty', 'wave particle duality', 'double slit', 'quantum entanglement'],
    coreIdea:
      'At the subatomic scale, particles don’t behave like tiny marbles with fixed positions—they travel as **probability waves** (**superposition**), link states instantaneously across distance (**entanglement**), and obey strict measurement limits.',
    howItWorks:
      'In the double-slit experiment, even a single electron interferes with itself like a wave passing through both slits until a detector checks which path it took. **Heisenberg’s Uncertainty Principle** states you can’t simultaneously pin down both exact position and exact momentum—not from clumsy instruments, but because wave packets physically trade off width for sharpness.',
    everydayAnalogy:
      'Think of a musical chord ringing through a room: a single pure note has a clear pitch (momentum) but spreads across the whole room (uncertain location); a sharp clap has a crisp moment in time (position) but splashes across all frequencies at once.',
    example:
      'Lasers, LEDs, MRI scanners, and every transistor inside your phone only work because engineers harnessed quantum energy levels and tunneling.',
    practicalTip:
      'Note that quantum entanglement cannot send faster-than-light messages—correlated results only become visible when observers compare measurements via ordinary signals.',
  },
  {
    id: 'electromagnetism-waves-optics',
    title: 'Electromagnetism, Light Waves & Optics',
    aliases: ['electromagnetism', 'electromagnetic spectrum', 'optics', 'refraction', 'james clerk maxwell', 'radio waves', 'ultraviolet', 'infrared'],
    coreIdea:
      'Changing electric fields create magnetic fields and changing magnetic fields create electric fields—so once nudged, they leapfrog each other through empty space as **electromagnetic waves**, spanning radio, Wi-Fi, visible light, and X-rays.',
    howItWorks:
      'Visible light is just one narrow sliver of the electromagnetic spectrum. Longer wavelengths carry less energy per photon (radio, microwaves, infrared heat); shorter wavelengths pack higher energy (ultraviolet, X-rays, gamma rays). When light crosses from air into glass or water, it slows down and bends (**refraction**), which lets lenses focus sharp images.',
    everydayAnalogy:
      'Think of electromagnetic waves like ripples on a giant invisible pond: long gentle swells are radio signals passing straight through walls, tiny sharp ripples are X-rays, and mid-sized ripples are the colors our eyes evolved to see.',
    example:
      'A prism splits white sunlight into a rainbow because glass slows and bends violet wavelengths slightly more sharply than red ones.',
    practicalTip:
      'Fiber-optic internet cables bounce laser pulses inside ultra-pure glass using **total internal reflection**—carrying terabits across oceans at ~200,000 km/s.',
  },
  {
    id: 'aerodynamics-flight',
    title: 'Aerodynamics & How Airplanes Stay Aloft',
    aliases: ['aerodynamics', 'how airplanes fly', 'lift and drag', 'bernoulli principle', 'airfoil', 'angle of attack', 'thrust lift weight drag'],
    coreIdea:
      'Airplanes fly by balancing four forces—**lift, weight, thrust, and drag**—using angled, curved wings (**airfoils**) to deflect massive amounts of oncoming air downward, pushing the plane upward.',
    howItWorks:
      'As engines pull or push the plane forward (**thrust**), tilted wings slice through the air. Air curving over the top accelerates and drops in pressure (**Bernoulli’s principle**), while the wing physically deflects air downward—and by **Newton’s third law**, pushing tons of air down creates equal upward **lift**. Tip a wing too steeply (**stall**), and airflow detaches turbulently.',
    everydayAnalogy:
      'Stick your flat hand slightly tilted out a moving car window: the rushing air slams under your palm and deflects downward, immediately lifting your hand upward.',
    example:
      'Stunt planes can fly completely upside down because **angle of attack** (tilting the wing slightly upward relative to oncoming air) generates lift even with inverted wing curvature.',
    practicalTip:
      'In both aircraft and cars, **aerodynamic drag increases with the square of speed**—doubling your highway speed quadruples wind resistance!',
  },
  {
    id: 'nuclear-fission-fusion',
    title: 'Nuclear Fission vs Nuclear Fusion',
    aliases: ['nuclear fission', 'nuclear fusion', 'nuclear power', 'nuclear energy', 'e=mc2', 'uranium', 'tokamak', 'chain reaction'],
    coreIdea:
      'Both nuclear reactions unlock astonishing energy from `E = mc²` by converting tiny slivers of mass into heat: **fission** splits heavy unstable atoms (like uranium), while **fusion** squeezes light atoms (like hydrogen) together—the way stars shine.',
    howItWorks:
      'In a **fission** reactor, a neutron splits a uranium-235 nucleus into lighter elements plus extra neutrons that sustain a controlled chain reaction, boiling water to spin steam turbines with zero carbon emissions during operation. **Fusion** merges hydrogen isotopes into helium, releasing even more energy per gram with minimal long-lived radioactive waste—but requires Sun-like temperatures (>100 million °C) and magnetic or laser confinement.',
    everydayAnalogy:
      'Fission is cracking open a tightly wound spring-loaded heavy boulder; fusion is squeezing two powerful magnets past their repulsion until they snap together and release a huge burst of energy.',
    example:
      'One kilogram of uranium fuel undergoing fission releases roughly 2–3 million times more energy than burning one kilogram of coal.',
    practicalTip:
      'The core engineering challenge of fusion isn’t starting the reaction—it’s sustaining net energy gain (**Q > 1**) continuously inside materials that survive extreme neutron heat.',
  },
  {
    id: 'seasons-tides-eclipses',
    title: 'Seasons, Ocean Tides & Eclipses',
    aliases: ['why do we have seasons', 'axial tilt', 'ocean tides', 'how tides work', 'solar eclipse', 'lunar eclipse', 'equinox', 'solstice'],
    coreIdea:
      'Earth’s **23.5° axial tilt** causes our seasons (not distance from the Sun!), the Moon’s uneven gravitational pull drives **two ocean tides a day**, and rare straight-line alignments produce **eclipses**.',
    howItWorks:
      'Because Earth’s spin axis stays tilted 23.5° as we orbit the Sun, the Northern Hemisphere leans toward sunlight in June (longer days, steeper direct sunbeams = summer) while the Southern Hemisphere leans away (winter). Meanwhile, the Moon pulls harder on the ocean facing it and slightly less on Earth’s far side, leaving twin tidal bulges Earth rotates through twice daily.',
    everydayAnalogy:
      'Shine a flashlight straight down on paper versus tilting it at an angle: the angled beam spreads the exact same light over a wider oval, warming each spot far less—that’s winter sunlight.',
    example:
      'Earth is actually *closest* to the Sun in early January! Yet North America has winter then because axial tilt keeps sunbeams low and days short.',
    practicalTip:
      'A **solar eclipse** happens only at a New Moon (Moon blocks Sun); a **lunar eclipse** happens only at a Full Moon (Earth’s shadow blankets the Moon).',
  },
  {
    id: 'weather-hurricanes-el-nino',
    title: 'Hurricanes, Jet Streams & El Niño',
    aliases: ['hurricanes', 'typhoons', 'cyclones', 'jet stream', 'coriolis effect', 'el nino', 'la nina', 'trade winds', 'how storms form'],
    coreIdea:
      'Earth’s big weather engines run on uneven solar heating plus planetary spin: rising warm ocean vapor fuels rotating **hurricanes**, high-altitude **jet streams** steer storms, and Pacific shifts (**El Niño / La Niña**) reshape weather worldwide.',
    howItWorks:
      'Warm tropical ocean water (>26°C) evaporates huge amounts of humid air; as it rises and condenses into clouds, it releases massive latent heat that lowers surface pressure further, drawing faster inward winds deflected into a spiral by the **Coriolis effect**. Meanwhile, **El Niño** occurs when Pacific trade winds weaken, letting warm surface water slosh east toward South America and altering droughts and rains globally.',
    everydayAnalogy:
      'A hurricane works like a giant heat engine sipping warm ocean steam like fuel—which is why storms intensify rapidly over warm open water and immediately weaken once they hit land or cold seas.',
    example:
      'Because of the Coriolis effect, hurricanes spin counterclockwise in the Northern Hemisphere, clockwise in the Southern Hemisphere, and almost never form right on the equator.',
    practicalTip:
      'In coastal forecasts, storm surge (ocean water pushed ashore by wind) often poses a greater danger than wind gusts alone.',
  },
  {
    id: 'volcanoes-earthquakes-tsunamis',
    title: 'Volcanoes, Earthquakes & Tsunamis',
    aliases: ['volcanoes', 'earthquakes', 'tsunamis', 'magma vs lava', 'fault lines', 'seismic waves', 'ring of fire', 'subduction'],
    coreIdea:
      'Where Earth’s tectonic plates grind, pull apart, or dive beneath each other, locked rock snaps violently (**earthquakes**), molten rock rises (**volcanoes**), and sudden seafloor shifts shove entire ocean columns upward (**tsunamis**).',
    howItWorks:
      'Subducting ocean plates carry water deep into the hot mantle, lowering rock’s melting point to form buoyant **magma** (called **lava** once it erupts). Along fault lines, friction locks plates for decades until stress snaps the rock, radiating fast **P-waves** (compression) followed by destructive **S-waves** (shaking). Underwater megathrust quakes displace huge water volumes that race across oceans as low, jet-fast tsunami waves before towering near shore.',
    everydayAnalogy:
      'An earthquake is like bending a wooden ruler slowly until it suddenly snaps back—months or centuries of silent buildup released in thirty seconds of shaking.',
    example:
      'Early earthquake warning systems detect fast-moving P-waves seconds before slower, damaging S-waves arrive—enough time to brake high-speed trains and alert phones.',
    practicalTip:
      'If you’re near the coast and feel a strong earthquake or see the ocean suddenly pull abnormally far back from shore, move immediately to high ground without waiting for a siren.',
  },
  {
    id: 'exoplanets-stellar-lifecycle',
    title: 'Stars, Supernovas, Neutron Stars & Exoplanets',
    aliases: ['exoplanets', 'supernova', 'neutron star', 'white dwarf', 'stellar lifecycle', 'how stars form', 'pulsars', 'habitable zone'],
    coreIdea:
      'Stars live in a lifelong tug-of-war between gravity crushing inward and nuclear fusion pushing outward—forging heavier elements inside their cores and scattering them across space in **supernovas** to seed future planets and life.',
    howItWorks:
      'Medium stars like our Sun eventually swell into red giants and settle quietly into Earth-sized **white dwarfs**. Stars over ~8 times the Sun’s mass fuse elements all the way to iron, then collapse violently in a **supernova**, leaving behind an ultra-dense **neutron star** (a teaspoon weighs ~a billion tons) or a black hole. Astronomers spot **exoplanets** orbiting distant stars by catching tiny periodic dips in starlight (**transit method**).',
    everydayAnalogy:
      'Watching for exoplanets via the transit method is like spotting a moth fluttering past a distant lighthouse miles away—just measuring that faint recurring blink reveals the planet’s size and year length.',
    example:
      'Every carbon atom in your DNA, oxygen in your lungs, and iron in your blood was literally cooked inside ancient stars before our solar system ever formed.',
    practicalTip:
      'A planet sitting in a star’s **habitable ("Goldilocks") zone** only means liquid water *could* exist on its surface—atmosphere and magnetic fields still decide if it’s welcoming or barren.',
  },
  {
    id: 'crispr-gene-editing',
    title: 'CRISPR, mRNA & Modern Biotechnology',
    aliases: ['crispr', 'gene editing', 'cas9', 'mrna', 'biotechnology', 'genetic engineering', 'genome sequencing'],
    coreIdea:
      '**CRISPR-Cas9** acts like molecular find-and-replace scissors for DNA, while **mRNA** therapies deliver temporary genetic blueprints teaching cells how to make helpful proteins or train immunity without altering permanent DNA.',
    howItWorks:
      'Scientists borrowed CRISPR from bacteria, which use it as an immune memory against viruses. A customizable **guide RNA** steers the Cas9 enzyme to an exact 20-letter DNA address so researchers can disable, repair, or insert a gene. Meanwhile, **mRNA** behaves like a disposable sticky-note instruction read by ribosomes and naturally broken down within days.',
    everydayAnalogy:
      'If your genome is a 3-billion-letter reference encyclopedia locked in the library vault, **mRNA** is a temporary photocopy sent to the workshop floor, and **CRISPR** is an editor stepping into the vault with surgical precision to fix a typo.',
    example:
      'Approved CRISPR therapies now treat sickle-cell disease by reactivating healthy fetal hemoglobin production inside a patient’s own blood stem cells.',
    practicalTip:
      'Modern biotech debates rarely ask whether editing works—they focus on safety off-target checks, equitable access, and drawing ethical lines around inheritable edits.',
  },
  {
    id: 'microbiome-gut-brain',
    title: 'The Microbiome & Gut-Brain Connection',
    aliases: ['microbiome', 'gut bacteria', 'gut brain axis', 'probiotics', 'prebiotics', 'gut health', 'fiber digestion'],
    coreIdea:
      'Trillions of microbes living inside your digestive tract help break down plant fibers, train ~70% of your immune cells, synthesize vitamins, and signal directly with your brain along the **vagus nerve**.',
    howItWorks:
      'Humans can’t digest many complex plant fibers on our own; gut microbes ferment those fibers (**prebiotics**) into short-chain fatty acids like butyrate that nourish the gut lining and calm inflammation. Because gut nerves and immune messengers talk continuously with the brain (**gut-brain axis**), stress alters digestion and microbial balance can subtly influence mood and energy.',
    everydayAnalogy:
      'Think of your gut microbiome like an internal botanical garden: **probiotics** are introducing a few new seeds, while **prebiotics** (diverse veggies, beans, whole grains, fermented foods) are the rich soil and fertilizer helping beneficial residents thrive.',
    example:
      'Eating 25–30 different plant foods across a week feeds far broader microbial diversity than popping a single supplement capsule.',
    practicalTip:
      'Adding small daily servings of fermented foods (yogurt, kefir, kimchi, sauerkraut) alongside fiber-rich meals reliably supports microbial diversity.',
  },
  {
    id: 'antibiotics-viruses-resistance',
    title: 'Bacteria vs Viruses & Antibiotic Resistance',
    aliases: ['bacteria vs virus', 'antibiotics', 'antibiotic resistance', 'superbugs', 'how antibiotics work', 'viral infection'],
    coreIdea:
      '**Bacteria** are living single-celled organisms with their own cell walls and machinery, while **viruses** are tiny genetic packets that hijack your own cells—which is why **antibiotics kill bacteria but do zero against viruses**.',
    howItWorks:
      'Antibiotics like penicillin target structures human cells don’t have (such as bacterial cell walls or bacterial ribosomes). Viruses lack those targets completely, requiring vaccines or antivirals instead. When antibiotics are overused, susceptible bacteria die while any rare mutant with resistance survives and multiplies—spreading **antibiotic resistance**.',
    everydayAnalogy:
      'Fighting a viral cold with antibiotics is like calling a locksmith to stop a computer hacker—wrong tool for the intruder, and meanwhile you weaken helpful neighborhood bacteria.',
    example:
      'Strep throat is bacterial and responds quickly to prescribed antibiotics, whereas common colds, flu, and COVID-19 are viral.',
    practicalTip:
      'Never pressure a clinician for antibiotics for a viral sniffle, and when prescribed antibiotics for a real bacterial infection, follow the exact course advised.',
  },
  {
    id: 'hormones-circadian-stress',
    title: 'Hormones, Cortisol, Melatonin & Stress Response',
    aliases: ['hormones', 'endocrine system', 'cortisol', 'melatonin', 'adrenaline', 'circadian rhythm', 'fight or flight', 'insulin'],
    coreIdea:
      'Hormones are slow-wave chemical text messages traveling through your bloodstream to coordinate energy, growth, stress, and sleep—such as **insulin** (blood sugar), **adrenaline/cortisol** (stress alertness), and **melatonin** (darkness/sleep cue).',
    howItWorks:
      'Unlike rapid nerve impulses, hormones set whole-body moods over minutes or hours. Morning sunlight hits specialized eye receptors to trigger a healthy **cortisol** wake-up wave and set a ~14-hour timer for evening **melatonin** release. Chronic psychological stress keeps cortisol elevated all day, disturbing sleep, digestion, and immune recovery.',
    everydayAnalogy:
      'Nerves are like direct fiber-optic cables ringing one doorbell; hormones are like broadcasting a citywide radio bulletin so muscles, liver, heart, and brain all shift gears together.',
    example:
      'Getting 10 minutes of outdoor daylight shortly after waking—even on cloudy days—anchors both your daytime alertness and nighttime melatonin timing far better than caffeine alone.',
    practicalTip:
      'Dimming bright overhead screens an hour before bed avoids tricking your brain into suppressing melatonin as if it were noon.',
  },
  {
    id: 'aging-telomeres-longevity',
    title: 'Cellular Aging, Telomeres & Longevity Science',
    aliases: ['aging', 'telomeres', 'senescence', 'longevity', 'healthspan', 'autophagy', 'mitochondria aging'],
    coreIdea:
      'Biological aging isn’t one single clock—it’s the gradual buildup of DNA wear, shortened chromosome caps (**telomeres**), sluggish mitochondria, and lingering "zombie" **senescent cells** that inflame nearby tissue.',
    howItWorks:
      'Every time a cell divides, protective **telomere** caps at chromosome ends shorten slightly until the cell enters **senescence**—refusing to divide so damaged DNA doesn’t turn cancerous. Meanwhile, cells clear worn-out parts via **autophagy** (cellular recycling). Modern longevity research distinguishes **lifespan** (total years) from **healthspan** (active, independent, disease-free years).',
    everydayAnalogy:
      'Telomeres work like the plastic aglets on the tips of shoelaces: as long as they stay intact, copying DNA works cleanly; once they fray down completely, the strand wears out.',
    example:
      'Consistent strength + aerobic exercise, quality sleep, whole foods, and social connection remain by far the strongest evidence-backed ways to extend healthspan today.',
    practicalTip:
      'Focus on maintaining muscle mass and balance early—grip strength and leg power in midlife predict healthy independence decades later remarkably well.',
  },
  {
    id: 'ecology-biodiversity',
    title: 'Ecosystems, Food Webs & Keystone Species',
    aliases: ['ecology', 'ecosystem', 'food web', 'biodiversity', 'keystone species', 'trophic cascade', 'symbiosis', 'carbon cycle'],
    coreIdea:
      'Ecosystems stay resilient not through isolated species, but through tangled **food webs** and nutrient cycles where removing one **keystone species** can topple dozens of others in a **trophic cascade**.',
    howItWorks:
      'Plants capture sunlight as **producers**; herbivores and predators pass ~10% of energy up each food-web level; fungi and bacteria (**decomposers**) recycle dead matter back into fertile soil. Some species play outsized structural roles relative to their numbers—like sea otters keeping kelp forests alive by curbing sea urchins, or wolves reshaping riverbanks by shifting deer grazing habits.',
    everydayAnalogy:
      'Biodiversity is like holding a diversified engineering toolkit: if one species gets hit by a warm summer or blight, neighboring species step into similar roles so the whole forest doesn’t collapse.',
    example:
      'Coral reefs cover under 1% of the ocean floor yet shelter roughly a quarter of all marine species—making ocean temperature spikes disproportionately devastating.',
    practicalTip:
      'Protecting connected habitat corridors matters almost as much as protecting total park acreage, because isolated patches lose genetic diversity.',
  },
  {
    id: 'neurotransmitters-mental-health',
    title: 'Neurotransmitters & Brain Chemistry',
    aliases: ['neurotransmitters', 'serotonin', 'gaba', 'norepinephrine', 'acetylcholine', 'glutamate', 'synapse', 'how neurons communicate'],
    coreIdea:
      'Neurons never physically touch—they fire electrical pulses to the edge of a microscopic gap (**synapse**) and release chemical messengers (**neurotransmitters**) like **glutamate**, **GABA**, **serotonin**, and **acetylcholine** to excite, calm, or focus the next cell.',
    howItWorks:
      '**Glutamate** acts as the brain’s main gas pedal (exciting signals and learning), while **GABA** serves as the main brake pedal (quieting overactive chatter). **Acetylcholine** sharpens attention and muscle movement, **norepinephrine** boosts vigilance, and **serotonin** regulates mood stability, appetite, and sleep transitions.',
    everydayAnalogy:
      'Imagine two neighbors separated by a narrow alley tossing specific colored keys across the gap—each key only unlocks matching receivers on the other side before getting swept right back up.',
    example:
      'Deep breathing and quiet focus naturally boost GABA calming activity, which is why slow exhalations physically lower racing heart rates.',
    practicalTip:
      'Brain chemistry isn’t fixed in stone—sleep, sunlight, aerobic movement, and supportive conversations measurably shift neurotransmitter balance day to day.',
  },
  {
    id: 'world-wars-turning-points',
    title: 'World War I & World War II Overview',
    aliases: ['world war 1', 'world war i', 'ww1', 'world war 2', 'world war ii', 'ww2', 'trench warfare', 'treaty of versailles', 'd-day', 'causes of ww1', 'causes of ww2'],
    coreIdea:
      '**World War I (1914–1918)** shattered Europe’s old empires through industrialized trench warfare after tangled alliances ignited, and its harsh settlement helped set the stage for **World War II (1939–1945)**—the deadliest conflict in human history.',
    howItWorks:
      'WW1 began after the assassination of Archduke Franz Ferdinand triggered mutual defense pacts alongside rising nationalism and arms races. The punitive Treaty of Versailles and the Great Depression destabilized Germany, fueling the rise of fascism under Hitler and imperial expansion in Japan. WW2 turned on **Stalingrad**, **Midway**, **D-Day**, industrial production, codebreaking (Enigma), and ultimately the atomic bombings—leading directly to the **UN** and the Cold War.',
    everydayAnalogy:
      'If WW1 was like an old powder keg of rigid alliances exploding inside a Victorian world with 20th-century machine guns, WW2 was a total global clash of ideologies and industrial factories.',
    example:
      'Breaking Nazi Enigma ciphers at Bletchley Park (with Alan Turing and Polish cryptanalysts) shortened the war in Europe by an estimated two years.',
    practicalTip:
      'When studying big historical shifts, look at the peace treaties *after* wars—they often explain the next fifty years of politics better than battlefield maps alone.',
  },
  {
    id: 'cold-war-space-race',
    title: 'The Cold War & The Space Race',
    aliases: ['cold war', 'space race', 'apollo 11', 'sputnik', 'berlin wall', 'cuban missile crisis', 'iron curtain', 'mutually assured destruction'],
    coreIdea:
      'From 1947 to 1991, the United States and the Soviet Union fought an ideological, technological, and proxy **Cold War** without direct superpower combat—kept frozen partly by nuclear deterrence and famously channeled into the **Space Race**.',
    howItWorks:
      'After WW2 divided Europe along the "Iron Curtain," both superpowers competed globally across alliances (NATO vs Warsaw Pact), intelligence, and regional proxy conflicts. In 1957, the USSR shocked the world with **Sputnik** and later Yuri Gagarin’s orbit; the US answered with the **Apollo program**, landing Neil Armstrong and Buzz Aldrin on the Moon in **July 1969**.',
    everydayAnalogy:
      'Think of two rival superpowers playing high-stakes chess with nuclear deterrence (**Mutually Assured Destruction**) keeping them from flipping the board, while pouring national pride into proving whose rockets could reach the Moon first.',
    example:
      'During the **Cuban Missile Crisis (1962)**, thirteen tense days brought the world closer to nuclear exchange than ever before—leading directly to the Washington–Moscow "hotline" and early arms-control treaties.',
    practicalTip:
      'Tech built for Cold War urgency—satellite GPS, early ARPANET networking, and integrated microchips—quietly became the foundation of modern everyday life.',
  },
  {
    id: 'scientific-revolution-enlightenment',
    title: 'The Scientific Revolution & The Enlightenment',
    aliases: ['scientific revolution', 'the enlightenment', 'galileo', 'isaac newton', 'john locke', 'copernicus', 'heliocentric', 'enlightenment thinkers'],
    coreIdea:
      'Between the 1500s and 1700s, thinkers shifted authority away from unchallenged tradition toward **observation and experiment** (**Scientific Revolution**) and **human reason, individual rights, and consent of the governed** (**Enlightenment**).',
    howItWorks:
      'Copernicus, Galileo, and Newton replaced Earth-centered dogma with testable math and universal laws of motion and gravity. Inspired by how clean reasoning unlocked physics, Enlightenment writers like Locke, Voltaire, Montesquieu, and Rousseau argued that governments exist to protect natural rights—not divine right of kings—sparking modern constitutions and free inquiry.',
    everydayAnalogy:
      'Imagine humanity spending centuries reading only one dusty rulebook by candlelight, then suddenly stepping outside with a telescope and a notebook to test how the sky and society actually work.',
    example:
      'Montesquieu’s idea of splitting government into executive, legislative, and judicial branches directly shaped the U.S. Constitution and modern democracies.',
    practicalTip:
      'Notice how science and civic freedom grew up as siblings: both depend on letting ordinary people question claims openly with evidence.',
  },
  {
    id: 'silk-road-global-trade',
    title: 'The Silk Road & Global Cultural Exchange',
    aliases: ['silk road', 'marco polo', 'age of exploration', 'spice trade', 'columbian exchange', 'maritime trade'],
    coreIdea:
      'Long before airplanes or container ships, overland **Silk Road** caravans and Indian Ocean sea lanes linked China, India, Persia, and the Mediterranean—moving not just silk and spices, but paper, gunpowder, algebra, astronomy, and religions.',
    howItWorks:
      'The Silk Road wasn’t one single paved highway; it was a relay network of oasis cities like Samarkand and Chang’an where merchants swapped goods segment by segment. Later, European attempts to bypass overland middlemen sparked maritime voyages (**Age of Exploration**) and the **Columbian Exchange**, swapping crops (potatoes, tomatoes, corn, coffee) and diseases across hemispheres.',
    everydayAnalogy:
      'Think of the Silk Road as an ancient multi-hop internet router: silk left China, changed hands a dozen times across Central Asian trading hubs, and reached Rome—carrying ideas along with cargo.',
    example:
      'Italian pizza without tomatoes, Swiss chocolate without cacao, and Irish stew without potatoes were impossible before the Columbian Exchange connected the Americas and Eurasia.',
    practicalTip:
      'History’s biggest breakthroughs often ignite at trade crossroads where different languages, tools, and worldviews collide.',
  },
  {
    id: 'democracy-constitutional-checks',
    title: 'Democracy, Constitutions & Separation of Powers',
    aliases: ['democracy', 'constitution', 'separation of powers', 'checks and balances', 'rule of law', 'parliamentary vs presidential', 'bill of rights'],
    coreIdea:
      'Healthy democracies balance **majority rule** with **constitutional rights and checks and balances** so no single leader, branch, or fleeting majority can lock in unchecked power.',
    howItWorks:
      'A **constitution** sets the ground rules even lawmakers must obey (**rule of law**). Splitting power across an elected legislature (writes laws), executive (enforces laws), and independent judiciary (interprets laws) creates built-in friction. **Parliamentary** systems fuse executive leadership from the legislature for quicker action; **presidential** systems elect them separately for extra checks.',
    everydayAnalogy:
      'Writing a constitution is like agreeing on fair board-game rules *before* anyone rolls the dice—especially the rules protecting minority players when someone else is winning.',
    example:
      'An independent court striking down an unconstitutional law passed by both Parliament/Congress and the President shows checks and balances doing their job.',
    practicalTip:
      'Democracy isn’t just Election Day—it relies daily on an independent press, transparent courts, peaceful transfers of power, and civic participation.',
  },
  {
    id: 'world-religions-traditions',
    title: 'Major World Religions & Wisdom Traditions',
    aliases: ['world religions', 'buddhism', 'hinduism', 'taoism', 'confucianism', 'islam', 'christianity', 'judaism', 'comparative religion'],
    coreIdea:
      'Across cultures, humanity’s major spiritual and wisdom traditions wrestle with shared timeless questions—suffering, ethics, community, and purpose—whether through devotion to one God (**Abrahamic faiths**) or awakening, harmony, and duty (**Dharmic & East Asian traditions**).',
    howItWorks:
      '**Judaism, Christianity, and Islam** share monotheistic roots emphasizing covenant, moral justice, compassion, and prayer. **Hinduism** explores dharma (duty), karma, and diverse paths toward spiritual realization, while **Buddhism** diagnoses craving as the root of suffering and teaches mindfulness and compassion. **Taoism** flows with natural balance (*wu wei*), and **Confucianism** anchors social harmony in respect and virtue.',
    everydayAnalogy:
      'Think of different traditions like distinct mountain trails with their own languages, rituals, and maps—almost all urging travelers toward humility, generosity, and treating neighbors with dignity.',
    example:
      'Variations of the **Golden Rule** ("treat others as you wish to be treated" / "do not impose on others what you dislike") appear independently across Confucian, Jewish, Christian, Islamic, Buddhist, and Hindu texts.',
    practicalTip:
      'Approaching unfamiliar traditions with curiosity about *what human need* a ritual or teaching serves makes cultural history come alive.',
  },
  {
    id: 'archaeology-human-origins',
    title: 'Human Origins & The Agricultural Revolution',
    aliases: ['human evolution', 'homo sapiens', 'agricultural revolution', 'hunter gatherers', 'neolithic', 'archaeology', 'radiocarbon dating'],
    coreIdea:
      'Modern humans (*Homo sapiens*) spent over 95% of our history as nimble **hunter-gatherers** before farming took off around 12,000 years ago (**Neolithic Revolution**), unlocking permanent villages, surplus grain, writing, and cities.',
    howItWorks:
      'Fossil and DNA evidence traces early *Homo sapiens* to Africa ~300,000 years ago, followed by migrations across every habitable continent. Once the Ice Age warmed, people began domesticating wheat, rice, maize, and livestock. Farming supported far denser populations, specialized crafts, laws, and empires—though early farmers actually worked harder and faced narrower diets than foragers.',
    everydayAnalogy:
      'Switching from foraging to farming was like trading an adventurous camper van lifestyle for owning a big apartment building: way more stability and neighbors, plus suddenly needing mortgages, plumbing, and property rules.',
    example:
      'Archaeologists date ancient campfires and seeds using **radiocarbon dating**, measuring how much unstable carbon-14 has decayed since the plant or animal died.',
    practicalTip:
      'Much of modern human stress comes from running Stone Age instincts inside a high-speed digital world built in the blink of an eye.',
  },
  {
    id: 'supply-demand-markets',
    title: 'Supply, Demand, Elasticity & Market Equilibrium',
    aliases: ['supply and demand', 'price elasticity', 'market equilibrium', 'opportunity cost', 'externalities', 'microeconomics', 'invisible hand'],
    coreIdea:
      'Markets coordinate millions of strangers without a central planner primarily through **prices**: when something gets scarce relative to demand, rising prices tell buyers to conserve and tell producers to make more.',
    howItWorks:
      'Where **supply** meets **demand** sits the clearing equilibrium price. **Elasticity** measures how sharply buyers or sellers react to price changes—concert tickets are elastic (skip if pricey), whereas insulin is inelastic (needed at any cost). **Opportunity cost** is whatever next-best option you give up when choosing, and **externalities** are side effects (like pollution) not priced into the transaction.',
    everydayAnalogy:
      'Prices act like real-time traffic lights for scarcity: surge pricing on a rainy night frustrates riders, yet simultaneously pulls off-duty drivers onto the road until wait times drop.',
    example:
      'When frost wipes out half a coffee harvest, higher bean prices nudge roasters to blend origins and signal farmers elsewhere to plant more trees.',
    practicalTip:
      'Whenever analyzing any policy or business decision, ask: "What incentives does this create—and what hidden **opportunity costs** or **externalities** are left off the receipt?"',
  },
  {
    id: 'central-banks-monetary-policy',
    title: 'Central Banks, Interest Rates & Monetary Policy',
    aliases: ['central bank', 'federal reserve', 'monetary policy', 'interest rates', 'quantitative easing', 'bond yields', 'how interest rates work'],
    coreIdea:
      'Central banks (like the Federal Reserve or ECB) steer the economy mainly by setting short-term **interest rates**—tapping the brakes when inflation runs hot and easing credit when unemployment rises.',
    howItWorks:
      'When a central bank **raises interest rates**, borrowing for mortgages, car loans, and business expansion gets pricier, cooling overall spending so price growth slows down. When recession hits, **cutting rates** makes loans cheaper and encourages investment. In severe crises, central banks also use **quantitative easing**—buying long-term bonds to inject liquidity into financial markets.',
    everydayAnalogy:
      'Interest rates act like the thermostat for an economy’s credit temperature: turn rates up to cool an overheating inflation spike, or turn rates down to warm up a sluggish recession.',
    example:
      'Because rate hikes ripple through mortgages, business hiring, and consumer demand gradually, changes often take **12 to 18 months** to show their full effect.',
    practicalTip:
      'When interest rates rise, existing fixed-rate bonds lose resale price (new bonds pay better), while high-yield savings accounts finally pay decent interest again.',
  },
  {
    id: 'index-funds-risk-return',
    title: 'Investing Basics (Index Funds, Diversification & Risk)',
    aliases: ['index funds', 'etf', 'diversification', 'stock market basics', 'risk vs return', 'dollar cost averaging', 'bonds vs stocks', 'investing basics'],
    coreIdea:
      'Instead of trying to guess which single company will win tomorrow, broad low-fee **index funds** let you own a tiny slice of hundreds or thousands of businesses at once—capturing long-term economic growth while spreading risk.',
    howItWorks:
      '**Stocks** represent ownership slices in companies (higher long-term growth, bumpy short-term swings); **bonds** are loans to governments or companies (steadier income, lower ceiling). **Diversification** pairs uncorrelated assets so one company’s collapse doesn’t wreck your savings, and **dollar-cost averaging** (investing a fixed amount every paycheck) removes the temptation to time market highs and lows.',
    everydayAnalogy:
      'Picking individual hype stocks is betting on one sprinter never tripping; buying a total-market index fund is owning a share of the whole stadium track.',
    example:
      'A `0.03%` index fund fee versus a `1.0%` active fund fee sounds tiny—until you compound it over 30 years and realize fees quietly eat hundreds of thousands of dollars on a large portfolio.',
    practicalTip:
      'Keep money needed within 3–5 years in safe cash/short-term bonds, and let long-term retirement money ride out market dips calmly.',
  },
  {
    id: 'intellectual-property-licenses',
    title: 'Copyright, Patents, Trademarks & Open-Source Licenses',
    aliases: ['copyright', 'patent', 'trademark', 'intellectual property', 'fair use', 'open source license', 'mit license', 'gpl', 'creative commons'],
    coreIdea:
      'Intellectual property splits into three distinct shields: **copyright** protects creative expression (books, code, music), **patents** protect useful inventions/processes temporarily, and **trademarks** protect brand names and logos.',
    howItWorks:
      'Copyright exists automatically the moment you write code or draw art, whereas patents must be applied for, examined, and published—giving ~20 years of exclusivity in exchange for teaching the world how the invention works. In software, **open-source licenses** like **MIT/Apache** let anyone reuse code freely with attribution, while **copyleft (GPL)** requires derivative software shared publicly to remain open too.',
    everydayAnalogy:
      'If you invent a clever new espresso machine, a **patent** guards the mechanical mechanism, **copyright** guards the user manual and promo video, and a **trademark** guards your brand name on the box.',
    example:
      'You can’t copyright an abstract game rule or math formula, only your specific written explanation, artwork, and implementation of it.',
    practicalTip:
      'Before dropping open-source libraries into a commercial product, check the `LICENSE` file—MIT, BSD, and Apache 2.0 are permissive and business-friendly.',
  },
  {
    id: 'macroeconomics-gdp-trade',
    title: 'GDP, Comparative Advantage & Global Trade',
    aliases: ['gdp', 'gross domestic product', 'comparative advantage', 'macroeconomics', 'tariffs', 'trade deficit', 'recession'],
    coreIdea:
      '**GDP** measures the total value of final goods and services produced inside a country’s borders, while **comparative advantage** explains why trade makes nations richer when each specializes in what it produces at lowest *relative* opportunity cost.',
    howItWorks:
      'Even if Country A is faster at making *both* software and shoes than Country B, both still come out ahead if A focuses on software (where its lead is huge) and trades for shoes (where B’s opportunity cost is lower). Meanwhile, a **trade deficit** simply means a country imports more physical goods than it exports—often balanced by foreign investment flowing back in.',
    everydayAnalogy:
      'Even if a star surgeon happens to be the fastest typist in the hospital, it still makes sense to hire a dedicated receptionist—every hour the surgeon spends typing costs a surgery.',
    example:
      'GDP rises when a hurricane forces billions in rebuilding, even though nobody feels richer—showing why GDP tracks economic *activity*, not total well-being or happiness.',
    practicalTip:
      'Real (inflation-adjusted) GDP per person tells a far clearer story about living standards than raw nominal GDP headlines.',
  },
  {
    id: 'architecture-structural-forces',
    title: 'Architecture & Structural Engineering',
    aliases: ['architecture', 'structural engineering', 'tension and compression', 'cantilever', 'arch bridge', 'suspension bridge', 'how skyscrapers stand'],
    coreIdea:
      'Every bridge, cathedral, and skyscraper is a frozen dialogue with gravity—channeling pushes (**compression**) and pulls (**tension**) safely down into bedrock without buckling or swaying dangerously in wind.',
    howItWorks:
      'Stone and concrete love **compression** (squishing) and snap easily under **tension** (pulling); steel excels at both. **Arches** convert downward weight into outward compression passed cleanly along stones; **trusses** lock triangles together because triangles can’t deform without changing side lengths. Tall skyscrapers use deep foundations, wind-breaking shapes, and giant **tuned mass dampers** (giant pendulums) to tame wind sway.',
    everydayAnalogy:
      'Try squishing an uncooked spaghetti strand vertically—it snaps from buckling—whereas pulling a taut rope supports huge loads in **tension**; great design matches each material to the force it loves.',
    example:
      'Taipei 101 hangs a 660-metric-ton golden steel sphere near its top floors specifically to swing opposite wind gusts and typhoons, cutting building sway nearly in half.',
    practicalTip:
      'Look up next time you walk under an old stone bridge or modern truss—you can literally trace the compression and tension paths with your eyes.',
  },
  {
    id: 'cinema-film-storytelling',
    title: 'Cinema, Cinematography & Film Editing',
    aliases: ['cinematography', 'film editing', 'kuleshov effect', 'rule of thirds film', 'sound design', 'mis en scene', 'how movies work'],
    coreIdea:
      'Movies create meaning less through isolated pretty shots than through **juxtaposition**—how camera framing, light, sound, and **editing** combine two separate images into a single emotion inside the viewer’s head.',
    howItWorks:
      'In the famous **Kuleshov effect**, audiences saw the exact same blank actor’s face look hungry after a shot of soup, grieving after a coffin, and affectionate after a smiling child. Cinematographers steer attention with focal length, depth of field, and shadow contrast, while editors control pacing—cutting fast for adrenaline or holding a quiet shot two seconds longer so grief lands.',
    everydayAnalogy:
      'A good film cut works like a magic trick in rhythm: just as your eye finishes asking a question ("who’s knocking?"), the cut answers it ("cut to the doorway"), making the edit feel invisible.',
    example:
      'Take the scary music out of *Jaws* or *Psycho* and the exact same footage feels half as tense—sound quietly carries nearly half of cinema’s emotional weight.',
    practicalTip:
      'When shooting simple videos on a phone, lock exposure, shoot near soft window light, and get clean close audio—good sound forgives modest video, while bad audio ruins 4K footage.',
  },
  {
    id: 'linguistics-language-evolution',
    title: 'Linguistics & How Languages Evolve',
    aliases: ['linguistics', 'etymology', 'phonetics', 'syntax', 'how languages evolve', 'proto indo european', 'semantics', 'pragmatics'],
    coreIdea:
      'Living languages aren’t static rulebooks carved in stone—they constantly drift like dialects of a river, shaped by lazy tongue shortcuts, slang, migration, and babies subtly re-patterning grammar every generation.',
    howItWorks:
      'Linguists study sound systems (**phonetics/phonology**), word structure (**morphology**), sentence grammar (**syntax**), literal meaning (**semantics**), and social subtext (**pragmatics**). Over centuries, shared parent tongues like Proto-Indo-European branched into Spanish, English, Hindi, Persian, and Russian—which is why "mother," *madre*, *mātā*, and *mat’* still sound hauntingly alike.',
    everydayAnalogy:
      'Language is like a busy footpath across a grassy park: official signs say walk on the paved path, yet thousands of footsteps naturally wear smoother shortcuts across the grass until the map updates to match.',
    example:
      'English spelling looks quirky ("knight", "though") mostly because printing presses froze medieval pronunciation just before the **Great Vowel Shift** changed how English speakers actually talked!',
    practicalTip:
      'Instead of viewing new slang as "ruining language," watch which expressions solve a real communicative gap—those are the ones that survive into dictionaries.',
  },
  {
    id: 'photography-exposure-triangle',
    title: 'Photography & The Exposure Triangle',
    aliases: ['photography', 'exposure triangle', 'aperture', 'shutter speed', 'iso camera', 'depth of field', 'bokeh', 'f stop'],
    coreIdea:
      'Every photograph balances three light controls—**Aperture**, **Shutter Speed**, and **ISO**—trading off background blur, motion freeze, and digital grain to nail the right exposure.',
    howItWorks:
      '**Aperture** (e.g., `f/1.8` vs `f/11`) widens or narrows the lens pupil: wide `f/1.8` floods in light and blurs backgrounds into creamy *bokeh*, while narrow `f/11` keeps landscapes sharp front to back. **Shutter Speed** (`1/1000s` vs `1/4s`) freezes flying birds or smears silky waterfalls. **ISO** boosts sensor brightness in dark rooms at the cost of extra noise.',
    everydayAnalogy:
      'Think of filling a bucket of water in a set time: **aperture** is how wide you open the faucet, **shutter speed** is how many seconds you leave it open, and **ISO** is zooming in to amplify whatever drops landed.',
    example:
      'To shoot crisp portraits indoors without harsh flash, open aperture wide (`f/1.8–f/2.8`), keep shutter at least `1/125s` so slight movement doesn’t blur eyes, and let ISO float as needed.',
    practicalTip:
      'Shoot during the "golden hour" just after sunrise or before sunset—low, warm directional sunlight makes almost any lens look cinematic.',
  },
  {
    id: 'chess-strategy-tactics',
    title: 'Chess Strategy, Opening Principles & Tactics',
    aliases: ['chess', 'chess strategy', 'chess tactics', 'chess openings', 'en passant', 'castling', 'checkmate', 'fork and pin chess'],
    coreIdea:
      'Strong chess rests on **strategy** (long-term plans like controlling center squares, developing pieces, and castling the king safe) paired with **tactics** (short-term traps like forks, pins, and skewers that win material on the spot).',
    howItWorks:
      'In the opening, beginners often lose by moving the same piece three times or chasing pawns with an exposed queen. Instead, put a pawn in the center, bring knights and bishops out toward active squares, and **castle** early to tuck your king behind pawns while connecting rooks. **Tactics** arise naturally when pieces are active and coordinated.',
    everydayAnalogy:
      'Tactics are knowing how to spot an open three-pointer; strategy is running plays and rebounding well enough that your teammates keep getting open shots.',
    example:
      'A **knight fork** attacks both the opponent’s king and queen simultaneously—since the king *must* move out of check, you capture the queen cleanly next turn.',
    practicalTip:
      'Before making any move, run a two-second "blunder check": *"If I move here, what checks, captures, or threats does my opponent have right back?"* That single habit beats 80% of casual losses.',
  },
  {
    id: 'fermentation-food-science',
    title: 'Fermentation, Yeast & Food Preservation Science',
    aliases: ['fermentation', 'sourdough', 'yeast bread', 'kimchi', 'kombucha', 'lacto fermentation', 'food preservation'],
    coreIdea:
      'Fermentation harnesses friendly bacteria and yeasts to digest sugars without oxygen—creating tangy acids, alcohol, bubbles, and complex umami flavors while crowding out spoilage microbes naturally.',
    howItWorks:
      'In bread and beer, **yeast** consumes sugars and breathes out carbon dioxide bubbles (lifting dough) plus ethanol. In yogurt, kimchi, and pickles, **Lactobacillus** bacteria turn sugars into **lactic acid**, dropping the pH low enough that harmful bacteria can’t survive while adding bright, savory depth.',
    everydayAnalogy:
      'Fermentation is hiring a trusted neighborhood crew of microbes to move into a jar or dough first, turning spare sugars into protective acidity so troublemakers can’t move in.',
    example:
      'Real sourdough rises using wild yeasts and lactic acid bacteria living in flour and air—which gives it both chewy bubbles and its signature mild tang.',
    practicalTip:
      'For crisp lacto-fermented veggies at home, weigh veggies + water and add ~2% non-iodized salt by weight—clean, simple, and deeply flavorful in a week.',
  },
  {
    id: 'acoustics-sound-design',
    title: 'Acoustics, Sound Waves & Resonance',
    aliases: ['acoustics', 'sound waves', 'resonance', 'decibel', 'echo vs reverb', 'harmonics', 'overtones', 'how speakers work'],
    coreIdea:
      'Sound is a pressure wave squeezing and stretching air molecules—its **frequency** creates pitch, its **amplitude** creates loudness, and overlapping **overtones** give a violin, piano, and human voice completely different personalities on the exact same note.',
    howItWorks:
      'Even when a guitar plays an A at 440 Hz, the string also vibrates in halves (880 Hz), thirds (1320 Hz), and fourths (**harmonics**). A room shapes sound through **echo** (distinct delayed bounce) and **reverb** (hundreds of blended reflections). **Resonance** happens when waves hit an object’s natural vibrating frequency, amplifying softly into huge energy.',
    everydayAnalogy:
      'Pushing someone on a playground swing only at the exact right beat makes them soar higher with tiny pushes—that’s **resonance** at work in bridges, wine glasses, and acoustic guitars.',
    example:
      'Noise-canceling headphones listen to outside cabin rumble with tiny microphones and play an exact upside-down sound wave inside your ear, canceling peaks against troughs.',
    practicalTip:
      'To make voice recordings sound pro without buying expensive gear, record in a room with curtains, rugs, or a full closet—soft surfaces kill harsh room reverb instantly.',
  },
];

export const DEEP_COUNTRY_CAPITALS: Record<string, string> = {
  andorra: 'Andorra la Vella',
  'antigua and barbuda': "Saint John's",
  bahamas: 'Nassau',
  barbados: 'Bridgetown',
  belize: 'Belmopan',
  benin: 'Porto-Novo',
  bhutan: 'Thimphu',
  brunei: 'Bandar Seri Begawan',
  'burkina faso': 'Ouagadougou',
  burundi: 'Gitega',
  'cabo verde': 'Praia',
  'cape verde': 'Praia',
  'central african republic': 'Bangui',
  chad: "N'Djamena",
  comoros: 'Moroni',
  'republic of the congo': 'Brazzaville',
  'democratic republic of the congo': 'Kinshasa',
  'dr congo': 'Kinshasa',
  djibouti: 'Djibouti',
  dominica: 'Roseau',
  'east timor': 'Dili',
  'timor-leste': 'Dili',
  'el salvador': 'San Salvador',
  'equatorial guinea': 'Malabo',
  eritrea: 'Asmara',
  eswatini: 'Mbabane (administrative) and Lobamba (royal/legislative)',
  gabon: 'Libreville',
  gambia: 'Banjul',
  'the gambia': 'Banjul',
  grenada: "Saint George's",
  guinea: 'Conakry',
  'guinea-bissau': 'Bissau',
  guyana: 'Georgetown',
  'ivory coast': 'Yamoussoukro',
  "cote d'ivoire": 'Yamoussoukro',
  kiribati: 'South Tarawa',
  kosovo: 'Pristina',
  lesotho: 'Maseru',
  liberia: 'Monrovia',
  liechtenstein: 'Vaduz',
  malawi: 'Lilongwe',
  'marshall islands': 'Majuro',
  mauritania: 'Nouakchott',
  micronesia: 'Palikir',
  monaco: 'Monaco',
  mozambique: 'Maputo',
  nauru: 'Yaren (de facto seat of government)',
  niger: 'Niamey',
  palau: 'Ngerulmud',
  'papua new guinea': 'Port Moresby',
  'saint kitts and nevis': 'Basseterre',
  'saint lucia': 'Castries',
  'saint vincent and the grenadines': 'Kingstown',
  samoa: 'Apia',
  'san marino': 'City of San Marino',
  'sao tome and principe': 'São Tomé',
  seychelles: 'Victoria',
  'sierra leone': 'Freetown',
  'solomon islands': 'Honiara',
  'south sudan': 'Juba',
  suriname: 'Paramaribo',
  tajikistan: 'Dushanbe',
  togo: 'Lomé',
  tonga: "Nuku'alofa",
  'trinidad and tobago': 'Port of Spain',
  tuvalu: 'Funafuti',
  vanuatu: 'Port Vila',
  'vatican city': 'Vatican City',
};

export interface ElementInfo {
  number: number;
  symbol: string;
  name: string;
  category: string;
  fact: string;
}

export const PERIODIC_ELEMENTS: ElementInfo[] = [
  { number: 1, symbol: 'H', name: 'Hydrogen', category: 'nonmetal', fact: 'The lightest and most abundant element in the universe, powering stars via nuclear fusion.' },
  { number: 2, symbol: 'He', name: 'Helium', category: 'noble gas', fact: 'Inert, non-flammable gas first discovered in the Sun’s spectrum before being found on Earth.' },
  { number: 3, symbol: 'Li', name: 'Lithium', category: 'alkali metal', fact: 'The lightest solid metal on Earth, essential for modern rechargeable EV and phone batteries.' },
  { number: 4, symbol: 'Be', name: 'Beryllium', category: 'alkaline earth metal', fact: 'Stiff, lightweight metal used in aerospace mirrors—including the James Webb Space Telescope.' },
  { number: 5, symbol: 'B', name: 'Boron', category: 'metalloid', fact: 'Used in heat-resistant borosilicate glass (like Pyrex) and ultra-strong neodymium magnets.' },
  { number: 6, symbol: 'C', name: 'Carbon', category: 'nonmetal', fact: 'Forms four strong bonds—making both diamond, pencil graphite, and the backbone of all known life.' },
  { number: 7, symbol: 'N', name: 'Nitrogen', category: 'nonmetal', fact: 'Makes up ~78% of Earth’s atmosphere and is critical for amino acids and DNA.' },
  { number: 8, symbol: 'O', name: 'Oxygen', category: 'nonmetal', fact: 'Makes up ~21% of the air we breathe and nearly half of Earth’s crust by weight.' },
  { number: 9, symbol: 'F', name: 'Fluorine', category: 'halogen', fact: 'The most chemically reactive nonmetal; fluoride strengthens tooth enamel against decay.' },
  { number: 10, symbol: 'Ne', name: 'Neon', category: 'noble gas', fact: 'Glows bright reddish-orange inside high-voltage glass discharge tubes.' },
  { number: 11, symbol: 'Na', name: 'Sodium', category: 'alkali metal', fact: 'Reacts vigorously with water on its own, yet pairs with chlorine to form ordinary table salt (NaCl).' },
  { number: 12, symbol: 'Mg', name: 'Magnesium', category: 'alkaline earth metal', fact: 'Light structural metal sitting right at the center of plant chlorophyll molecules.' },
  { number: 13, symbol: 'Al', name: 'Aluminum', category: 'post-transition metal', fact: 'The most abundant metal in Earth’s crust—lightweight, corrosion-resistant, and endlessly recyclable.' },
  { number: 14, symbol: 'Si', name: 'Silicon', category: 'metalloid', fact: 'Forms sand and quartz in rocks, and when purified into wafers powers nearly every computer microchip.' },
  { number: 15, symbol: 'P', name: 'Phosphorus', category: 'nonmetal', fact: 'Key ingredient in DNA backbones, ATP cellular energy, and matchbox striking strips.' },
  { number: 16, symbol: 'S', name: 'Sulfur', category: 'nonmetal', fact: 'Bright yellow element found near volcanic vents and essential for protein structure.' },
  { number: 17, symbol: 'Cl', name: 'Chlorine', category: 'halogen', fact: 'Used to disinfect drinking water and swimming pools, and forms table salt with sodium.' },
  { number: 18, symbol: 'Ar', name: 'Argon', category: 'noble gas', fact: 'Third most common gas in Earth’s atmosphere (~0.93%), used to shield hot welds from oxygen.' },
  { number: 19, symbol: 'K', name: 'Potassium', category: 'alkali metal', fact: 'Crucial electrolyte enabling nerve signals and muscle contractions inside your body.' },
  { number: 20, symbol: 'Ca', name: 'Calcium', category: 'alkaline earth metal', fact: 'Builds strong bones, teeth, seashells, and limestone rock.' },
  { number: 22, symbol: 'Ti', name: 'Titanium', category: 'transition metal', fact: 'As strong as steel while ~45% lighter and biocompatible for medical implants.' },
  { number: 24, symbol: 'Cr', name: 'Chromium', category: 'transition metal', fact: 'Gives stainless steel its rust resistance and emeralds/rubies their rich colors.' },
  { number: 26, symbol: 'Fe', name: 'Iron', category: 'transition metal', fact: 'Forms Earth’s inner core, steel alloys, and the hemoglobin carrying oxygen in your blood.' },
  { number: 27, symbol: 'Co', name: 'Cobalt', category: 'transition metal', fact: 'Historically prized for deep cobalt-blue glass and now vital in battery cathodes.' },
  { number: 28, symbol: 'Ni', name: 'Nickel', category: 'transition metal', fact: 'Corrosion-resistant silvery metal used in coins, stainless steel, and EV batteries.' },
  { number: 29, symbol: 'Cu', name: 'Copper', category: 'transition metal', fact: 'Reddish metal with superb electrical conductivity—the wiring backbone of homes and power grids.' },
  { number: 30, symbol: 'Zn', name: 'Zinc', category: 'transition metal', fact: 'Coats galvanized steel to prevent rust and supports human immune enzymes.' },
  { number: 35, symbol: 'Br', name: 'Bromine', category: 'halogen', fact: 'The only nonmetallic element that is a dark reddish-brown liquid at room temperature.' },
  { number: 36, symbol: 'Kr', name: 'Krypton', category: 'noble gas', fact: 'Real noble gas used in high-speed camera flashes and specialized airport runway lights.' },
  { number: 47, symbol: 'Ag', name: 'Silver', category: 'transition metal', fact: 'Has the highest electrical and thermal conductivity of any element on the periodic table.' },
  { number: 50, symbol: 'Sn', name: 'Tin', category: 'post-transition metal', fact: 'Mixed with copper to launch the Bronze Age, and used today in lead-free electronics solder.' },
  { number: 53, symbol: 'I', name: 'Iodine', category: 'halogen', fact: 'Essential trace nutrient for thyroid hormones and classic purple-vapor lab halogen.' },
  { number: 54, symbol: 'Xe', name: 'Xenon', category: 'noble gas', fact: 'Heavy noble gas used as propellant in spacecraft ion thrusters and bright cinema lamps.' },
  { number: 74, symbol: 'W', name: 'Tungsten', category: 'transition metal', fact: 'Has the highest melting point of any pure metal (~3,422°C), famous for incandescent bulb filaments.' },
  { number: 78, symbol: 'Pt', name: 'Platinum', category: 'transition metal', fact: 'Dense, unreactive precious metal prized both in jewelry and vehicle catalytic converters.' },
  { number: 79, symbol: 'Au', name: 'Gold', category: 'transition metal', fact: 'Unreactive, super-malleable yellow metal—a single gram can be hammered into a 1-square-meter leaf.' },
  { number: 80, symbol: 'Hg', name: 'Mercury', category: 'transition metal', fact: 'The only metal that stays liquid at room temperature, once common in thermometers and barometers.' },
  { number: 82, symbol: 'Pb', name: 'Lead', category: 'post-transition metal', fact: 'Dense, soft metal used in radiation shielding and car batteries (its Latin name *plumbum* gave us "plumbing").' },
  { number: 88, symbol: 'Ra', name: 'Radium', category: 'alkaline earth metal', fact: 'Intensely radioactive element isolated by Marie and Pierre Curie in 1898.' },
  { number: 92, symbol: 'U', name: 'Uranium', category: 'actinide', fact: 'Heavy radioactive fuel powering nuclear fission reactors and dating Earth’s oldest rocks.' },
];

export const WORLD_CURRENCIES: Record<string, string> = {
  usa: 'US Dollar (USD, $)',
  'united states': 'US Dollar (USD, $)',
  america: 'US Dollar (USD, $)',
  uk: 'British Pound Sterling (GBP, £)',
  'united kingdom': 'British Pound Sterling (GBP, £)',
  england: 'British Pound Sterling (GBP, £)',
  canada: 'Canadian Dollar (CAD, C$)',
  australia: 'Australian Dollar (AUD, A$)',
  'new zealand': 'New Zealand Dollar (NZD, NZ$)',
  japan: 'Japanese Yen (JPY, ¥)',
  china: 'Chinese Yuan / Renminbi (CNY, ¥)',
  india: 'Indian Rupee (INR, ₹)',
  'south korea': 'South Korean Won (KRW, ₩)',
  korea: 'South Korean Won (KRW, ₩)',
  france: 'Euro (EUR, €)',
  germany: 'Euro (EUR, €)',
  italy: 'Euro (EUR, €)',
  spain: 'Euro (EUR, €)',
  portugal: 'Euro (EUR, €)',
  netherlands: 'Euro (EUR, €)',
  belgium: 'Euro (EUR, €)',
  austria: 'Euro (EUR, €)',
  ireland: 'Euro (EUR, €)',
  greece: 'Euro (EUR, €)',
  finland: 'Euro (EUR, €)',
  switzerland: 'Swiss Franc (CHF)',
  sweden: 'Swedish Krona (SEK)',
  norway: 'Norwegian Krone (NOK)',
  denmark: 'Danish Krone (DKK)',
  poland: 'Polish Złoty (PLN)',
  russia: 'Russian Ruble (RUB, ₽)',
  ukraine: 'Ukrainian Hryvnia (UAH, ₴)',
  turkey: 'Turkish Lira (TRY, ₺)',
  brazil: 'Brazilian Real (BRL, R$)',
  mexico: 'Mexican Peso (MXN)',
  argentina: 'Argentine Peso (ARS)',
  colombia: 'Colombian Peso (COP)',
  chile: 'Chilean Peso (CLP)',
  peru: 'Peruvian Sol (PEN)',
  singapore: 'Singapore Dollar (SGD, S$)',
  malaysia: 'Malaysian Ringgit (MYR)',
  indonesia: 'Indonesian Rupiah (IDR)',
  thailand: 'Thai Baht (THB, ฿)',
  vietnam: 'Vietnamese Đồng (VND, ₫)',
  philippines: 'Philippine Peso (PHP, ₱)',
  taiwan: 'New Taiwan Dollar (TWD, NT$)',
  'saudi arabia': 'Saudi Riyal (SAR)',
  uae: 'UAE Dirham (AED)',
  israel: 'Israeli New Shekel (ILS, ₪)',
  egypt: 'Egyptian Pound (EGP)',
  'south africa': 'South African Rand (ZAR)',
  nigeria: 'Nigerian Naira (NGN, ₦)',
  kenya: 'Kenyan Shilling (KES)',
  pakistan: 'Pakistani Rupee (PKR)',
  bangladesh: 'Bangladeshi Taka (BDT, ৳)',
};

export const DEEP_QUICK_FACTS: Array<{ pattern: RegExp; answers: string[] }> = [
  {
    pattern: /\b(light[- ]?year|what is a light year)\b/i,
    answers: [
      'A **light-year** is a unit of *distance*, not time—it’s how far light travels in one Earth year, roughly **9.46 trillion kilometers** (about 5.88 trillion miles).',
    ],
  },
  {
    pattern: /\b(circumference of the earth|how big is earth|radius of earth|diameter of earth)\b/i,
    answers: [
      'Earth’s circumference around the equator is roughly **40,075 kilometers** (24,901 miles), with a radius of about **6,371 km** (3,959 miles).',
    ],
  },
  {
    pattern: /\b(how many moons.*jupiter|jupiter moons|largest moon)\b/i,
    answers: [
      '**Jupiter** has over **95 confirmed moons**, including its four huge Galilean moons (Io, Europa, Ganymede, and Callisto)—and **Ganymede** is actually bigger than the planet Mercury!',
    ],
  },
  {
    pattern: /\b(saturn'?s rings|rings of saturn)\b/i,
    answers: [
      'Saturn’s iconic rings span hundreds of thousands of kilometers wide yet average only **10 to 30 meters thick**—mostly made of billions of chunks of water ice and rocky dust.',
    ],
  },
  {
    pattern: /\b(how hot is the sun|temperature of the sun|sun surface temp)\b/i,
    answers: [
      'The Sun’s visible surface (photosphere) sits around **5,500°C (10,000°F)**, while nuclear fusion at its core reaches a blistering **15 million °C**.',
    ],
  },
  {
    pattern: /\b(milky way|how many stars in the milky way)\b/i,
    answers: [
      'Our **Milky Way** galaxy spans roughly **100,000 light-years across** and holds somewhere between **100 billion and 400 billion stars**, with a supermassive black hole (Sagittarius A*) at its center.',
    ],
  },
  {
    pattern: /\b(largest organ|biggest organ in the human body)\b/i,
    answers: [
      'Your **skin** is your body’s largest organ by both surface area and weight—protecting against microbes, regulating temperature, and making vitamin D from sunlight.',
    ],
  },
  {
    pattern: /\b(blood types|universal donor|universal recipient)\b/i,
    answers: [
      'Humans use the **ABO** and **Rh (+/-)** blood systems: **O-negative** red blood cells are the universal emergency donor type, while **AB-positive** patients can receive red blood cells from any ABO/Rh type.',
    ],
  },
  {
    pattern: /\b(how many teeth|adult human teeth)\b/i,
    answers: [
      'Adults typically have **32 permanent teeth** (including 4 wisdom teeth), while young children start with **20 primary ("baby") teeth**.',
    ],
  },
  {
    pattern: /\b(how many chromosomes|human chromosomes)\b/i,
    answers: [
      'Almost every human cell holds **46 chromosomes** arranged in **23 pairs**—23 inherited from your biological mother and 23 from your biological father.',
    ],
  },
  {
    pattern: /\b(normal human body temperature|body temp)\b/i,
    answers: [
      'Healthy human body temperature averages right around **37°C (98.6°F)**—though normal readings easily range between **36.1°C and 37.2°C** depending on time of day and activity.',
    ],
  },
  {
    pattern: /\b(ph scale|neutral ph|what is ph)\b/i,
    answers: [
      'The **pH scale** runs from **0 to 14**: **7** is neutral (pure water), below 7 is acidic (lemon juice ~2, coffee ~5), and above 7 is basic/alkaline (baking soda ~9, bleach ~12.5).',
    ],
  },
  {
    pattern: /\b(chemical formula of water|formula for water|h2o)\b/i,
    answers: [
      'Water is **H₂O**—two hydrogen atoms covalently bonded to one oxygen atom at a ~104.5° bend, which makes water polar and gives it life-friendly properties like floating ice!',
    ],
  },
  {
    pattern: /\b(why does ice float|ice less dense)\b/i,
    answers: [
      'Unlike almost every other substance, water **expands when it freezes** because hydrogen bonds lock molecules into an open hexagonal crystal—making solid ice ~9% less dense than liquid water so lakes freeze from the top down instead of killing fish below.',
    ],
  },
  {
    pattern: /\b(tallest waterfall|angel falls)\b/i,
    answers: [
      '**Angel Falls** (*Salto Ángel*) in Venezuela is the world’s tallest uninterrupted waterfall, plunging **979 meters (3,212 feet)** off Auyán-tepui.',
    ],
  },
  {
    pattern: /\b(largest island|biggest island)\b/i,
    answers: [
      '**Greenland** is the world’s largest island (not counting continental Australia), covering roughly **2.16 million square kilometers**.',
    ],
  },
  {
    pattern: /\b(smallest country|tiniest country)\b/i,
    answers: [
      '**Vatican City** is the smallest internationally recognized country in the world at just **0.49 square kilometers** (~121 acres)—smaller than many city parks!',
    ],
  },
  {
    pattern: /\b(largest country|biggest country)\b/i,
    answers: [
      'By land area, **Russia** is by far the largest country on Earth (~17.1 million km², spanning 11 time zones), followed by **Canada**, **China**, and the **United States**.',
    ],
  },
  {
    pattern: /\b(who invented the printing press|gutenberg)\b/i,
    answers: [
      '**Johannes Gutenberg** introduced mechanized movable-type printing in Europe around **1440** in Mainz, Germany—slashing book costs and accelerating both the Renaissance and Scientific Revolution.',
    ],
  },
  {
    pattern: /\b(who invented the world wide web|who invented the web|tim berners-lee)\b/i,
    answers: [
      'British computer scientist **Tim Berners-Lee** invented the **World Wide Web** in **1989** at CERN—creating HTTP, HTML, URLs, and the first web browser—and gave it away royalty-free.',
    ],
  },
  {
    pattern: /\b(first moon landing|when did humans land on the moon|apollo 11 date)\b/i,
    answers: [
      'NASA’s **Apollo 11** mission landed the first humans on the Moon on **July 20, 1969**, when **Neil Armstrong** and **Buzz Aldrin** stepped onto the Sea of Tranquility while Michael Collins orbited above.',
    ],
  },
  {
    pattern: /\b(who discovered dna|double helix|watson crick franklin)\b/i,
    answers: [
      'In **1953**, **James Watson** and **Francis Crick** modeled DNA’s double-helix structure, relying crucially on **Rosalind Franklin’s** sharp X-ray diffraction images (Photo 51) and Maurice Wilkins’ work.',
    ],
  },
  {
    pattern: /\b(who invented the airplane|wright brothers)\b/i,
    answers: [
      '**Orville and Wilbur Wright** achieved the first sustained, controlled, powered heavier-than-air flight on **December 17, 1903**, near Kitty Hawk, North Carolina—lasting 12 seconds and covering 120 feet.',
    ],
  },
  {
    pattern: /\b(how many bits in a byte|bits per byte|1 byte)\b/i,
    answers: [
      '**1 byte = 8 bits**, which can represent `2^8 = 256` distinct values (from `0` to `255`)—historically enough to encode a single standard ASCII character.',
    ],
  },
  {
    pattern: /\b(http 404|http 200|http 500|http status codes)\b/i,
    answers: [
      'Quick HTTP status cheat sheet: **2xx** means success (**200 OK**, **201 Created**), **3xx** means redirect (**301/302**), **4xx** means a client-side issue (**400 Bad Request**, **401 Unauthorized**, **403 Forbidden**, **404 Not Found**, **429 Too Many Requests**), and **5xx** means a server error (**500**, **502**, **503**).',
    ],
  },
  {
    pattern: /\b(who painted the mona lisa|mona lisa painter|starry night painter)\b/i,
    answers: [
      '**Leonardo da Vinci** painted the *Mona Lisa* (c. 1503–1519, now in the Louvre), while **Vincent van Gogh** painted *The Starry Night* in 1889.',
    ],
  },
  {
    pattern: /\b(how many keys on a piano|piano keys)\b/i,
    answers: [
      'A standard full-size piano has **88 keys**—**52 white keys** (natural notes) and **36 black keys** (sharps and flats), spanning slightly over seven octaves.',
    ],
  },
  {
    pattern: /\b(how many symphonies.*beethoven|beethoven symphonies|beethoven ninth)\b/i,
    answers: [
      'Ludwig van **Beethoven** completed **9 symphonies**—with his Ninth (*"Ode to Joy"*, 1824) famously breaking convention by bringing a full choir and vocal soloists into a symphony while he was almost completely deaf.',
    ],
  },
  {
    pattern: /\b(ascii vs unicode|what is unicode|utf-8)\b/i,
    answers: [
      '**ASCII** mapped 128 basic English letters and symbols (`0–127`), whereas **Unicode** (usually encoded as **UTF-8**) assigns a unique code point to over **150,000 characters** across virtually every human writing system plus emoji—while staying 100% backward-compatible with ASCII.',
    ],
  },
  {
    pattern: /\b(golden ratio|phi 1\.618)\b/i,
    answers: [
      'The **Golden Ratio (φ ≈ 1.61803...)** appears when a line is split so the whole over the longer part equals the longer part over the shorter—popping up closely in Fibonacci spirals, pinecones, and classic architecture proportions.',
    ],
  },
];
