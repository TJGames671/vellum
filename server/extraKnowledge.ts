import type { KnowledgeTopic } from './knowledgeBase.ts';

export const EXTRA_KNOWLEDGE_TOPICS: KnowledgeTopic[] = [
  {
    id: 'stoicism-philosophy',
    title: 'Stoicism & Emotional Resilience',
    aliases: ['stoicism', 'stoic philosophy', 'marcus aurelius', 'epictetus', 'seneca', 'amor fati', 'dichotomy of control'],
    coreIdea:
      'Stoicism is a practical philosophy built around one central divide: focus your energy only on your own choices, attitude, and actions, and accept everything outside your control without letting it wreck your peace of mind.',
    howItWorks:
      'Ancient Stoics like Marcus Aurelius, Epictetus, and Seneca didn’t mean suppressing emotions—they practiced **cognitive framing**. When something goes wrong, you separate the raw event from the story you tell yourself about it, ask what part is still up to you, and act deliberately rather than reacting impulsively.',
    everydayAnalogy:
      'Think of playing a card game: you don’t get to pick the hand you’re dealt, and getting furious at the dealer only wastes focus—your entire craft is playing whatever cards are on the table as skillfully as possible.',
    example:
      'If your flight gets canceled before an important meeting, the cancellation is outside your control; messaging the client early, rebooking calmly, and grabbing a quiet coffee to prep notes is entirely inside it.',
    practicalTip:
      'A classic Stoic check-in when stressed is asking: "Will this still matter to me a year from now, and what is the very next constructive move within my control?"',
  },
  {
    id: 'ethics-moral-frameworks',
    title: 'Moral Philosophy & Ethical Frameworks',
    aliases: ['utilitarianism', 'deontology', 'virtue ethics', 'trolley problem', 'moral philosophy', 'ethical frameworks'],
    coreIdea:
      'Most ethical debates come down to three competing lenses: judging actions by their **outcomes** (utilitarianism), by **universal duties and rules** (deontology), or by **character and virtues** (virtue ethics).',
    howItWorks:
      'Utilitarianism asks what creates the greatest total good for the most people. Deontology (associated with Kant) insists some acts—like lying or harming an innocent person—are wrong even if they produce good results. Virtue ethics (Aristotle) shifts the question from "what rule applies?" to "what would a wise, fair, courageous person do here?"',
    everydayAnalogy:
      'Imagine three coaches: one cares only about the final scoreboard (consequences), one cares strictly about playing cleanly by the rulebook (duty), and one cares most about the integrity and sportsmanship you build along the way (virtue).',
    example:
      'In the classic trolley problem, pulling a lever to save five lives at the cost of one appeals to utilitarian math, while refusing to actively cause a death reflects deontological duty.',
    practicalTip:
      'Real-world tough choices usually need all three lenses—check the consequences, check whether you’d respect a rule if everyone followed it, and ask what kind of person the choice shapes you into.',
  },
  {
    id: 'existentialism-meaning',
    title: 'Existentialism, Absurdism & Purpose',
    aliases: ['existentialism', 'absurdism', 'albert camus', 'jean paul sartre', 'viktor frankl', 'ikigai', 'meaning of life philosophy'],
    coreIdea:
      'Existentialism argues that humans aren’t born with a pre-written purpose stamped onto them—we exist first, and then forge our own meaning through the commitments, values, and actions we choose.',
    howItWorks:
      'Thinkers like Sartre and Beauvoir emphasized radical freedom and responsibility: because no cosmic script forces your path, refusing to choose is still a choice. Albert Camus pushed this into absurdism—acknowledging that the universe stays silent when we demand grand answers, yet choosing to live passionately, rebelliously, and generously anyway.',
    everydayAnalogy:
      'Instead of arriving at a theater with an assigned seat and script, life hands you a blank stage and lighting rig—terrifying at first, because nothing is guaranteed, and liberating because you get to decide what the play is about.',
    example:
      'Two people can experience the exact same setback: one treats it as proof that nothing matters, while the other uses it to decide what truly deserves their loyalty and effort.',
    practicalTip:
      'When "finding your passion" feels paralyzing, flip it: follow what you’re willing to care about and keep showing up for even when it’s mildly inconvenient.',
  },
  {
    id: 'critical-thinking-razors',
    title: 'First Principles, Occam’s Razor & Critical Thinking',
    aliases: ['critical thinking', 'first principles', 'occams razor', "occam's razor", 'hanlons razor', "hanlon's razor", 'falsifiability', 'scientific method'],
    coreIdea:
      'Clear thinking relies on stripping problems down to verified fundamentals (**first principles**), preferring simpler explanations that don’t invent unnecessary assumptions (**Occam’s razor**), and testing claims by asking what could prove them wrong (**falsifiability**).',
    howItWorks:
      'Instead of reasoning by analogy ("everyone else does it this way"), first-principles thinking breaks a system into irreducible truths and rebuilds from there. Meanwhile, philosopher Karl Popper argued that real science isn’t defined by finding confirming examples—anyone can cherry-pick those—but by making risky predictions that could actually fail.',
    everydayAnalogy:
      'If your car won’t start, Occam’s razor says check the battery or starter before suspecting an elaborate satellite sabotage plot; Hanlon’s razor adds "never attribute to malice what can be adequately explained by ordinary mistakes or confusion."',
    example:
      'Rocket builders lowered launch costs dramatically by breaking rockets down to raw aerospace aluminum, fuel, and avionics instead of accepting legacy aerospace pricing as an unchangeable law.',
    practicalTip:
      'To sharpen any opinion you hold, ask yourself: "What specific evidence would actually change my mind about this?" If nothing could, it’s probably dogma rather than reasoning.',
  },
  {
    id: 'cognitive-biases',
    title: 'Cognitive Biases & Mental Shortcuts',
    aliases: ['cognitive bias', 'cognitive biases', 'confirmation bias', 'dunning kruger', 'sunk cost', 'sunk cost fallacy', 'anchoring bias', 'availability heuristic'],
    coreIdea:
      'Human brains evolved for fast survival decisions, not statistical perfection—so we rely on mental shortcuts (heuristics) that silently warp our judgment in predictable ways.',
    howItWorks:
      '**Confirmation bias** makes us hunt for evidence that backs what we already believe while dismissing counter-evidence. The **sunk cost fallacy** tricks us into throwing more time or money into a failing project just because we already spent a lot on it. **Anchoring** lets the first number we hear hijack our sense of fair value.',
    everydayAnalogy:
      'Cognitive biases are like optical illusions for judgment: even when you intellectually know two lines are the same length, your eyes still perceive one as longer unless you pull out a ruler.',
    example:
      'Sitting through a miserable two-hour movie just because you paid $18 for the ticket doesn’t get your $18 back—it just costs you two hours on top of the money.',
    practicalTip:
      'A fast antidote to sunk-cost thinking is asking: "If I were starting fresh today with zero prior investment, would I still choose to put tomorrow’s time or money into this?"',
  },
  {
    id: 'habits-dopamine',
    title: 'Habits, Dopamine & Motivation',
    aliases: ['habit loop', 'atomic habits', 'dopamine', 'intrinsic motivation', 'extrinsic motivation', 'how habits form'],
    coreIdea:
      'Lasting habits rarely run on raw willpower—they run on a four-step loop of **cue, craving, response, and reward**, powered by dopamine’s anticipation signal rather than pleasure alone.',
    howItWorks:
      'Surprisingly, dopamine spikes strongest *before* a reward—when your brain spots a cue and predicts something interesting or comforting is coming. Repeated loops carve efficient basal-ganglia pathways so actions run almost automatically, which is why redesigning your environment beats relying on motivation spikes.',
    everydayAnalogy:
      'Trying to change habits through pure willpower is like trying to push water uphill; changing the cues in your room is like carving a shallow channel so the water flows there naturally.',
    example:
      'Putting a book on your pillow and leaving your phone charging across the room flips the friction equation—reading becomes the easiest default while scrolling takes deliberate effort.',
    practicalTip:
      'When building a new habit, make it ridiculously small for the first two weeks (two minutes, not two hours) so your brain registers consistency before intensity.',
  },
  {
    id: 'memory-neuroplasticity',
    title: 'Neuroplasticity, Spaced Repetition & How the Brain Learns',
    aliases: ['neuroplasticity', 'spaced repetition', 'forgetting curve', 'working memory', 'long term memory', 'how the brain learns'],
    coreIdea:
      'Your brain physically rewires itself based on what you repeatedly practice and retrieve (**neuroplasticity**), and spacing reviews right before you’re about to forget locks memories in far deeper than cramming.',
    howItWorks:
      'When neurons fire together consistently, myelin insulation thickens around those pathways so signals travel faster and cleaner. **Working memory** can only juggle about 4 chunks at once, whereas **spaced repetition** interrupts Ebbinghaus’s forgetting curve at expanding intervals (1 day, 3 days, 7 days, 21 days) to push knowledge into durable long-term networks.',
    everydayAnalogy:
      'Learning a skill is like walking across tall grass: one marathon stroll flattens a path briefly, while walking the same route for five minutes every couple of days wears a permanent trail.',
    example:
      'Practicing vocabulary for 15 minutes across four days beats cramming for an hour the night before—and you’ll actually still know it a month later.',
    practicalTip:
      'Testing yourself without looking at notes feels harder than re-reading, and that exact mental strain is the biological trigger telling your brain "keep this."',
  },
  {
    id: 'economics-inflation',
    title: 'Supply, Demand, Inflation & Interest Rates',
    aliases: ['inflation', 'supply and demand', 'interest rates', 'monetary policy', 'central bank', 'federal reserve', 'macroeconomics', 'gdp'],
    coreIdea:
      'Prices reflect the tug-of-war between scarcity and desire, while inflation happens when total spending power outpaces the actual supply of goods and services an economy can produce.',
    howItWorks:
      'When demand surges faster than factories, energy, or labor can supply, sellers raise prices. Central banks respond by raising **interest rates**, making borrowing costlier for mortgages and businesses so spending cools down—while trying not to brake so hard that unemployment spikes into a recession.',
    everydayAnalogy:
      'Imagine an auction with 10 concert tickets: if everyone suddenly gets double the cash in their wallets without any extra seats being added, ticket prices simply bid higher for the same 10 chairs.',
    example:
      'Higher interest rates raise monthly costs on new car loans and variable credit, nudging households to save more and businesses to delay risky expansions until prices stabilize.',
    practicalTip:
      'Because inflation quietly erodes idle cash’s purchasing power over decades, holding only zero-yield cash long-term actually loses real value even when the dollar number stays identical.',
  },
  {
    id: 'game-theory',
    title: 'Game Theory, Incentives & the Prisoner’s Dilemma',
    aliases: ['game theory', 'prisoners dilemma', "prisoner's dilemma", 'nash equilibrium', 'zero sum game', 'incentives'],
    coreIdea:
      'Game theory studies strategic situations where your best move depends directly on what everyone else decides to do—revealing why individually rational choices can sometimes trap a group in a worse outcome.',
    howItWorks:
      'In a **Nash equilibrium**, no player can improve their position by changing strategy alone. The famous **Prisoner’s Dilemma** shows that when two parties only interact once, selfishness looks safer; yet in *repeated* games where reputations carry forward, strategies like "tit-for-tat" (cooperate first, mirror fairly, forgive quickly) outperform pure ruthlessness.',
    everydayAnalogy:
      'Think of two competing coffee shops on the same street slashing prices into oblivion: each cut makes sense individually to steal customers, yet both end up making less money than if they competed on quality instead.',
    example:
      'Negative-sum arms races—whether military spending or relentless social media outrage—happen when nobody dares back down unilaterally even though everyone would be better off de-escalating.',
    practicalTip:
      'Before predicting how a person or company will behave, ignore their mission statement for a moment and look closely at what their incentives actually reward.',
  },
  {
    id: 'startups-strategy',
    title: 'Startups, Product-Market Fit & Network Effects',
    aliases: ['product market fit', 'network effects', 'minimum viable product', 'mvp startup', 'competitive moat', 'unit economics'],
    coreIdea:
      'Most products don’t fail because the engineering breaks—they fail because nobody urgently needed what was built; **product-market fit** happens when real users pull the product out of your hands faster than you can polish it.',
    howItWorks:
      'Strong businesses compound through defensible advantages (**moats**): **network effects** (each new user makes the platform more valuable for everyone else), high switching costs, unique data loops, or economies of scale. Early on, though, talking directly to 10 frustrated users beats six months of stealth polishing.',
    everydayAnalogy:
      'A single telephone is useless, two make a toy, and a million make an indispensable network—that’s a network effect turning growth itself into protection.',
    example:
      'Airbnb and Stripe didn’t win on day one with giant feature lists; they obsessed over making one painful core experience dramatically smoother for their earliest users.',
    practicalTip:
      'A classic gut-check for product-market fit: if your product disappeared tomorrow, would at least 40% of active users genuinely be disappointed—or just shrug and move on?',
  },
  {
    id: 'negotiation-communication',
    title: 'Negotiation, BATNA & Difficult Conversations',
    aliases: ['negotiation', 'batna', 'active listening', 'nonviolent communication', 'difficult conversations'],
    coreIdea:
      'Effective negotiation isn’t about pounding the table—it’s about understanding the other side’s underlying interests, keeping your **BATNA** (Best Alternative To a Negotiated Agreement) strong, and turning zero-sum tug-of-wars into trade-offs.',
    howItWorks:
      'Positions are rigid ("I want $120k" or "The budget is $105k"), whereas **interests** explain *why* (recognition, runway, flexible hours, start date). By listening actively and asking open "how" or "what" questions, you uncover low-cost concessions that feel huge to the other person, while your BATNA sets your calm walk-away floor.',
    everydayAnalogy:
      'Two siblings fighting over one orange might split it in half—until someone asks why they want it, discovering one only needs the peel for baking and the other only wants the juice.',
    example:
      'In a job offer negotiation, when base salary hits a firm band cap, exploring sign-on bonuses, earlier review cycles, remote flexibility, or equity often unlocks value both sides can say yes to.',
    practicalTip:
      'Silence after making a fair proposal feels awkward for about four seconds—and letting the other person respond first without rushing to discount yourself is one of the highest-leverage habits in negotiation.',
  },
  {
    id: 'probability-bayes',
    title: 'Probability, Bayes’ Theorem & Expected Value',
    aliases: ['bayes theorem', "bayes' theorem", 'probability', 'expected value', 'monty hall', 'base rate', 'base rate fallacy'],
    coreIdea:
      'Probability is how we reason rigorously under uncertainty: **expected value** weighs outcomes by their odds, and **Bayes’ theorem** updates how confident we should be whenever fresh evidence arrives.',
    howItWorks:
      'Our intuition often ignores **base rates**—how common something is before seeing a clue. Even a 99% accurate medical test produces mostly false alarms if the condition only affects 1 in 10,000 people, because the rare baseline still outweighs the test error until you run a second confirmatory check.',
    everydayAnalogy:
      'If you hear hoofbeats in downtown Chicago, Bayesian reasoning says bet on a police horse, not a zebra—unless you’re standing right next to an open zoo gate.',
    example:
      'In the Monty Hall problem, switching doors doubles your odds from 1/3 to 2/3 because the host’s reveal isn’t random—it concentrates all the 2/3 probability from the two unpicked doors onto the single remaining choice.',
    practicalTip:
      'Good decisions can still have unlucky outcomes, and reckless bets can occasionally pay off—judge decisions by their expected value and process at the time, not purely by hindsight.',
  },
  {
    id: 'statistics-causation',
    title: 'Statistics: Correlation, Causation & Distributions',
    aliases: ['correlation vs causation', 'standard deviation', 'normal distribution', 'bell curve', 'statistical significance', 'p value'],
    coreIdea:
      'Two things moving together (**correlation**) doesn’t prove one caused the other (**causation**)—often a hidden third factor drives both, or pure coincidence looks meaningful in small samples.',
    howItWorks:
      'While symmetric **normal distributions** (bell curves) cluster tightly around an average—like human height—many social and digital worlds follow **power laws**, where one viral hit or outlier dwarfs the average. That’s why the **median** tells a far truer story than the mean whenever billionaires or massive outliers enter the room.',
    everydayAnalogy:
      'Ice cream sales and shark attacks climb together every July—not because ice cream attracts sharks, but because summer heat drives people to both beaches and ice cream stands.',
    example:
      'If nine ordinary folks and one billionaire walk into a café, the "average" net worth jumps past $100 million even though nobody’s actual wallet changed—whereas the median barely budges.',
    practicalTip:
      'Whenever a headline shouts an impressive percentage jump ("Risk doubles!"), immediately ask: "Doubles from what baseline?" Going from 0.01% to 0.02% sounds dramatic relative-wise, yet barely moves in absolute terms.',
  },
  {
    id: 'thermodynamics-entropy',
    title: 'Thermodynamics, Energy & Entropy',
    aliases: ['thermodynamics', 'entropy', 'conservation of energy', 'second law of thermodynamics', 'heat death'],
    coreIdea:
      'Total energy in the universe is always conserved—it only changes form—but **entropy** (the number of disordered ways energy can spread out) steadily increases over time, giving time its one-way arrow.',
    howItWorks:
      'The First Law says you can’t create energy from nothing. The Second Law adds the catch: whenever energy transforms—burning fuel in an engine, digesting lunch, or running a laptop—some usable energy inevitably disperses as low-grade waste heat, which is why 100% perpetual-motion machines are impossible.',
    everydayAnalogy:
      'Drop food coloring into water: there are countless ways for the dye to mix evenly throughout the glass and virtually zero ways for all the scattered molecules to spontaneously snap back into a single neat drop.',
    example:
      'Living organisms don’t violate entropy—we stay organized locally by taking in concentrated energy (sunlight or food) and radiating even more heat and disorder back into our surroundings.',
    practicalTip:
      'A refrigerator cools food inside only by pumping more total heat out through the coils on the back—so leaving the fridge door open actually warms up your kitchen.',
  },
  {
    id: 'chemistry-atoms-bonds',
    title: 'Atoms, Chemical Bonds & Reactions',
    aliases: ['chemical bond', 'covalent bond', 'ionic bond', 'acid and base', 'ph scale', 'atoms and molecules'],
    coreIdea:
      'Everything physical you touch is built from atoms whose outermost electrons either **share** (**covalent bonds**) or **transfer** (**ionic bonds**) to reach stable arrangements—driving all of chemistry.',
    howItWorks:
      'Chemical reactions don’t destroy atoms; they break existing electron bonds and rearrange the same building blocks into new molecules with completely different properties. Acids donate protons (`H+`) while bases accept them, measured on the logarithmic **pH scale** where 7 is neutral.',
    everydayAnalogy:
      'Think of atoms like Lego bricks with specific snap connectors: sodium and chlorine are dangerously reactive alone, yet when sodium hands an electron to chlorine, they lock calmly into ordinary table salt.',
    example:
      'Mixing acidic vinegar with basic baking soda rapidly rearranges their atoms into water, sodium acetate, and fizzing carbon dioxide gas bubbles.',
    practicalTip:
      'Because the pH scale is logarithmic, moving from pH 6 to pH 4 means a solution is 100 times more acidic, not just slightly stronger.',
  },
  {
    id: 'evolution-selection',
    title: 'Evolution & Natural Selection',
    aliases: ['natural selection', 'charles darwin', 'theory of evolution', 'how evolution works', 'speciation'],
    coreIdea:
      'Evolution isn’t species consciously "trying" to improve—it’s random genetic variation filtered continuously by survival and reproduction across millions of generations.',
    howItWorks:
      'Every generation introduces tiny copying mutations when DNA replicates. Most do nothing, some hurt, and an occasional trait helps an organism survive predators, find food, or reproduce slightly better in its local environment—so those genes naturally become more common over time.',
    everydayAnalogy:
      'Think of a sieve shaking gravel: the sieve doesn’t "want" small pebbles to fall through, it simply filters out shapes that don’t fit the holes—except in nature, the environment itself is the sieve.',
    example:
      'Bacteria develop antibiotic resistance in real time: if one random mutant survives a medicine dose, it multiplies unimpeded while susceptible bacteria die off.',
    practicalTip:
      'Traits don’t evolve to be "perfect"—they only need to work "well enough" right now, which explains quirky biological compromises like human lower backs and blind spots in our eyes.',
  },
  {
    id: 'immune-system-vaccines',
    title: 'The Immune System & How Vaccines Work',
    aliases: ['immune system', 'antibodies', 'vaccines', 'how vaccines work', 'mrna vaccine', 'white blood cells'],
    coreIdea:
      'Your immune system combines fast, general-purpose first responders (**innate immunity**) with custom precision memory cells (**adaptive immunity**) that recognize returning threats and neutralize them rapidly.',
    howItWorks:
      'When an unfamiliar virus or bacterium invades, macrophages sound the alarm while B-cells craft custom Y-shaped **antibodies** that lock onto the invader’s surface proteins (antigens). Vaccines safely show your immune system a harmless mugshot or blueprint ahead of time so memory B- and T-cells are already trained before a real infection hits.',
    everydayAnalogy:
      'Training your immune system with a vaccine is like putting up "Wanted" posters in a police station before a burglar arrives in town—the guards already know exactly who to intercept at the door.',
    example:
      'mRNA vaccines deliver temporary genetic instructions for just a harmless surface protein, let your cells practice building defenses against it, and then naturally break down.',
    practicalTip:
      'Mild fever or soreness after a vaccine isn’t the illness itself—it’s actually your own immune system ramping up blood flow and chemical signals as it learns.',
  },
  {
    id: 'cosmology-big-bang',
    title: 'The Big Bang, Dark Matter & Cosmology',
    aliases: ['big bang', 'dark matter', 'dark energy', 'cosmic microwave background', 'expanding universe', 'cosmology'],
    coreIdea:
      'Around 13.8 billion years ago, our observable universe began in an extraordinarily hot, dense state and has been expanding and cooling ever since—with ordinary visible matter making up only ~5% of the cosmos.',
    howItWorks:
      'Space itself is stretching (seen in the **redshift** of distant galaxies), leaving behind a faint afterglow called the **cosmic microwave background**. Observations of galaxy spin speeds reveal invisible **dark matter** (~27%) holding galaxies together with gravity, while **dark energy** (~68%) is accelerating cosmic expansion.',
    everydayAnalogy:
      'Imagine raisin bread baking in an oven: the raisins aren’t swimming through the dough—the dough itself expands, carrying every raisin farther away from every other raisin.',
    example:
      'When you look through a telescope at light from a galaxy 10 billion light-years away, you aren’t seeing it as it is today—you’re looking directly back in time at its infancy.',
    practicalTip:
      'The Big Bang wasn’t an explosion *into* empty space from a single center—it happened everywhere at once as space itself began expanding.',
  },
  {
    id: 'relativity-time',
    title: 'Relativity, Time Dilation & E = mc²',
    aliases: ['special relativity', 'time dilation', 'e=mc2', 'theory of relativity', 'lorentz'],
    coreIdea:
      'Light always travels at the exact same speed for every observer no matter how fast they move—and to keep that law intact, space and time themselves stretch and squeeze.',
    howItWorks:
      'The faster you travel through space, the slower your clock ticks through time relative to someone standing still (**time dilation**), and strong gravity slows clocks too. Einstein’s `E = mc²` shows that mass itself is a staggering reservoir of packed energy, since `c²` (the speed of light squared) is enormous.',
    everydayAnalogy:
      'Think of moving through spacetime like driving a car locked at 60 mph: if you steer purely north (time), you move through time at full speed; the more you turn east (space), the less of that speed goes northward through time.',
    example:
      'A single gram of matter converted completely into energy via `E = mc²` releases roughly the energy of 21,000 tons of TNT—the principle powering stars through nuclear fusion.',
    practicalTip:
      'Without relativistic time-dilation math built into GPS receivers, navigation apps would drift off by miles within a single day.',
  },
  {
    id: 'plate-tectonics-earth',
    title: 'Plate Tectonics, Earthquakes & Volcanoes',
    aliases: ['plate tectonics', 'continental drift', 'earthquakes', 'volcanoes', 'ring of fire', 'tectonic plates'],
    coreIdea:
      'Earth’s rocky crust isn’t one solid shell—it’s broken into giant slowly drifting **tectonic plates** floating over hot, churning mantle rock, reshaping continents, mountains, and oceans over millions of years.',
    howItWorks:
      'Where plates pull apart, magma rises to form new ocean floor; where they collide, one dense ocean plate slides under another (**subduction**) to fuel explosive volcanoes, or two continents crumple upward into mountain ranges like the Himalayas. Earthquakes strike when locked friction along plate boundaries suddenly snaps free.',
    everydayAnalogy:
      'Picture thick crackers drifting slowly across a simmering pot of thick soup: where two crackers grind sideways or collide, crumbs buckle upward and sudden snaps jolt the surface.',
    example:
      'India was once a separate landmass racing northward at ~15 cm per year; crashing into Eurasia folded up the Tibetan Plateau and Mount Everest—which is still rising millimeters every year.',
    practicalTip:
      'The continents really did fit together like puzzle pieces—matching ancient fossils and rock layers appear across South America and West Africa.',
  },
  {
    id: 'history-renaissance-printing',
    title: 'The Renaissance, Printing Press & Enlightenment',
    aliases: ['renaissance', 'printing press', 'gutenberg', 'scientific revolution', 'the enlightenment', 'industrial revolution'],
    coreIdea:
      'Human progress accelerates dramatically whenever ideas suddenly become cheap to copy, test, and share—first through Gutenberg’s movable-type printing press, then through empirical science and industrial machines.',
    howItWorks:
      'Before the 1440s printing press, books were painstakingly hand-copied by scribes, keeping literacy rare. Mass printing let scholars across Europe compare measurements, challenge old dogmas during the **Scientific Revolution**, argue for individual rights during the **Enlightenment**, and turn steam and metallurgy into the **Industrial Revolution**.',
    everydayAnalogy:
      'The printing press was the 15th-century equivalent of launching open-source software and the internet at once—overnight, a discovery in one city didn’t die with its author.',
    example:
      'Within 50 years of Gutenberg’s press, millions of books circulated across Europe—turning localized insights from Galileo, Newton, and Locke into a continent-wide conversation.',
    practicalTip:
      'Every major communication leap—printing, telegraph, radio, internet, AI—triggers the same double wave: an explosion of learning alongside anxiety over misinformation and disruption.',
  },
  {
    id: 'ancient-civilizations',
    title: 'Ancient Civilizations & the Silk Road',
    aliases: ['roman empire', 'ancient greece', 'ancient egypt', 'silk road', 'mesopotamia', 'ancient civilizations'],
    coreIdea:
      'Early civilizations flourished along predictable river valleys (the Nile, Tigris-Euphrates, Indus, Yellow River) where surplus farming freed people to invent writing, law, engineering, and long-distance trade networks like the **Silk Road**.',
    howItWorks:
      'Mesopotamia pioneered cuneiform writing and Hammurabi’s legal codes; Egypt built monumental irrigation and state longevity; Athens experimented with direct democracy and philosophy; Rome scaled law, roads, and aqueducts across the Mediterranean; and the Silk Road linked China, Persia, India, and Europe in goods, ideas, spices, and paper.',
    everydayAnalogy:
      'River valleys were the fertile power outlets of the ancient world, and the Silk Road was its fiber-optic backbone—carrying silk and glassware in caravans while silently spreading astronomy, Buddhism, mathematics, and paper.',
    example:
      'Concrete engineered by ancient Romans actually heals its own tiny cracks in seawater using volcanic ash—allowing harbors built 2,000 years ago to outlast modern steel-reinforced piers.',
    practicalTip:
      'Empires rarely collapse from a single dramatic battle alone; it’s usually slow compounding strain from overextension, fiscal debasement, political infighting, and external shocks.',
  },
  {
    id: 'computers-cpu-architecture',
    title: 'How CPUs, Binary & Memory Work',
    aliases: ['how cpus work', 'how computers work', 'transistors', 'ram vs storage', 'ram vs ssd', 'operating system', 'binary code'],
    coreIdea:
      'Underneath every app, game, or chat screen, a CPU is billions of microscopic on/off switches (**transistors**) flipping `1`s and `0`s through logic gates billions of times per second.',
    howItWorks:
      'Your **SSD/hard drive** keeps files safely when power is off, **RAM** acts as a fast temporary workbench holding active programs so the CPU isn’t waiting on slow disk reads, and the **operating system** schedules fair slices of CPU time and memory across all your running apps.',
    everydayAnalogy:
      'Think of your SSD as a warehouse of filing cabinets, RAM as the wide wooden desk right in front of you, and the CPU as the rapid-fire worker reading instructions off that desk.',
    example:
      'When a laptop slows to a crawl with 60 browser tabs open, the CPU isn’t necessarily broken—your RAM workbench overflowed, forcing the OS to frantically swap data back and forth with the SSD.',
    practicalTip:
      'Upgrading from a spinning hard drive to an SSD—or adding enough RAM to avoid disk swapping—usually feels dramatically faster than a slightly higher CPU clock speed.',
  },
  {
    id: 'data-structures-bigo',
    title: 'Data Structures & Big-O Complexity',
    aliases: ['big o', 'time complexity', 'data structures', 'hash table', 'hash map', 'binary search tree', 'linked list'],
    coreIdea:
      '**Big-O notation** measures how fast an algorithm’s work grows as your input gets huge, while **data structures** organize information so common operations like lookup, insert, or sorting stay lightning fast.',
    howItWorks:
      'Scanning an unsorted list one item at a time takes `O(n)` linear time; checking a sorted list via **binary search** cuts the work in half every step (`O(log n)`), and a **hash table** computes a direct shelf address for near-instant `O(1)` lookup—while nested loops (`O(n²)`) choke fast on large datasets.',
    everydayAnalogy:
      'Finding a friend’s number by reading a shuffled pile of papers is `O(n)`; opening a sorted dictionary straight to the middle is `O(log n)`; knowing their exact locker number is `O(1)`.',
    example:
      'Searching 1,000,000 sorted records takes at most 20 comparisons with binary search—whereas linear scanning averages 500,000 steps.',
    practicalTip:
      'Before micro-optimizing syntax, check if an `O(n²)` nested loop can be replaced with a `Set` or `Map` lookup—turning a 10-second freeze into 5 milliseconds.',
  },
  {
    id: 'distributed-systems-caching',
    title: 'Caching, Async Concurrency & Distributed Systems',
    aliases: ['caching', 'cache invalidation', 'load balancing', 'cap theorem', 'distributed systems', 'microservices', 'concurrency'],
    coreIdea:
      'Modern web apps stay fast and reliable by keeping hot answers close by (**caching**), spreading traffic across multiple servers (**load balancing**), and handling slow I/O concurrently without freezing everything else.',
    howItWorks:
      'When multiple computers share data across a network, the **CAP theorem** warns that during a network split (Partition), you have to trade off between strict **Consistency** (everyone sees the exact same latest write) and **Availability** (every request still gets a response, even if slightly stale).',
    everydayAnalogy:
      'Caching is keeping salt and olive oil right next to the stove instead of walking down to the basement pantry on every dish—fast and convenient, as long as you remember to refill or replace it when it goes stale.',
    example:
      'Node.js handles thousands of concurrent API requests on a single thread by delegating slow database or network waits asynchronously via its event loop instead of blocking.',
    practicalTip:
      'Don’t jump straight to microservices on day one—a clean, modular monolith is dramatically easier to debug and scale until team size or traffic truly demands splitting services.',
  },
  {
    id: 'music-theory-basics',
    title: 'Music Theory, Scales & Harmony',
    aliases: ['music theory', 'major vs minor', 'chord progression', 'circle of fifths', 'harmony and melody'],
    coreIdea:
      'Music feels emotional because our brains track patterns of **tension and release**—built from frequency ratios between notes, rhythms in time, and familiar harmonic home bases (keys).',
    howItWorks:
      'A **scale** selects a small palette of notes (usually 7 out of 12 per octave) that sound cohesive together. Major chords tend to sound bright or stable while minor chords add wistfulness or tension, and progressions like `I–V–vi–IV` create a satisfying gravitational pull back toward the home chord.',
    everydayAnalogy:
      'Think of a chord progression like telling a short story: the root chord is home, moving away builds curiosity or suspense, and resolving back to the root feels like stepping through your front door.',
    example:
      'Countless pop and rock hits—from The Beatles to Adele—share the exact same four-chord progression, proving how strongly rhythm, melody, and timbre transform simple harmony.',
    practicalTip:
      'If you’re learning an instrument or songwriting, learning the 1, 4, 5, and minor 6 chords in a single key unlocks hundreds of real songs immediately.',
  },
  {
    id: 'storytelling-narrative',
    title: 'Storytelling & Narrative Structure',
    aliases: ['storytelling', 'story structure', 'three act structure', "hero's journey", 'heros journey', 'character arc'],
    coreIdea:
      'Great stories aren’t just a list of things that happen ("and then, and then")—they’re chains of **cause and consequence** driven by what a flawed character wants and what stands in their way.',
    howItWorks:
      'Whether it’s the three-act structure or the Hero’s Journey, tension rises when every scene ends with a complication ("yes, *but*..." or "no, *therefore*...") that forces the protagonist to make harder choices until they confront the core conflict and change.',
    everydayAnalogy:
      'Trey Parker and Matt Stone’s famous rule sums it up: if you can connect your story beats with "therefore" and "but" instead of "and then," your plot has genuine momentum.',
    example:
      'In Pixar films, the outer quest (crossing the ocean, rescuing a friend) always mirrors an inner emotional lesson the character refuses to face until the climax.',
    practicalTip:
      'When a story feels flat, sharpen what the protagonist stands to lose if they fail—high personal stakes make even quiet conversations gripping.',
  },
  {
    id: 'color-design-hierarchy',
    title: 'Color Theory, Typography & Visual Hierarchy',
    aliases: ['color theory', 'complementary colors', 'visual hierarchy', 'typography', 'ui design principles'],
    coreIdea:
      'Good visual design directs a viewer’s eye intentionally—using contrast, scale, whitespace, and disciplined color palettes so the most important thing reads effortlessly in half a second.',
    howItWorks:
      'Instead of shouting with five bright colors and ten fonts at once, strong interfaces follow a 60–30–10 balance (60% calm neutral canvas, 30% supporting surfaces, 10% decisive accent), pair clear type hierarchy with generous whitespace, and verify contrast ratios for readability.',
    everydayAnalogy:
      'Visual hierarchy is like stage lighting in a theater: if every single spotlight blasts at 100%, the audience doesn’t know where to look; dimming the background lets the lead actor shine.',
    example:
      'Making a primary button high-contrast while keeping secondary actions understated immediately guides users without needing pop-up tooltips.',
    practicalTip:
      'When a layout feels cluttered, try removing borders and adding generous breathing room (padding) before adding any new decorative element.',
  },
  {
    id: 'fitness-nutrition-science',
    title: 'Nutrition, Metabolism & Exercise Science',
    aliases: ['macronutrients', 'progressive overload', 'hypertrophy', 'vo2 max', 'muscle recovery', 'how metabolism works', 'aerobic vs anaerobic'],
    coreIdea:
      'Your body adapts precisely to the stresses and fuel you consistently give it: resistance training triggers muscle repair through **progressive overload**, cardio strengthens heart output (**VO2 max**), and macronutrients supply energy and building blocks.',
    howItWorks:
      'Protein provides amino acids to rebuild tissue, carbohydrates supply quick glycogen fuel for high-intensity efforts, and dietary fats support hormones and cell membranes. Muscles don’t grow *during* a workout—they experience microscopic stress in the gym and actually rebuild stronger during sleep and recovery.',
    everydayAnalogy:
      'Working out is like submitting a work order telling your body "we need a stronger bridge here"; food supplies the bricks and steel, and sleep is the night shift crew that actually builds it.',
    example:
      'Adding one extra rep or 2.5 lbs every week or two (**progressive overload**) beats randomly exhausting yourself with constantly changing routines.',
    practicalTip:
      'Consistency over months crushes extreme two-week sprints—picking workouts and foods you genuinely enjoy enough to stick with wins nearly every time.',
  },
];

export const EXTRA_COUNTRY_CAPITALS: Record<string, string> = {
  afghanistan: 'Kabul',
  albania: 'Tirana',
  algeria: 'Algiers',
  angola: 'Luanda',
  armenia: 'Yerevan',
  azerbaijan: 'Baku',
  bahrain: 'Manama',
  belarus: 'Minsk',
  bolivia: 'Sucre (constitutional) and La Paz (seat of government)',
  bosnia: 'Sarajevo',
  botswana: 'Gaborone',
  bulgaria: 'Sofia',
  cambodia: 'Phnom Penh',
  cameroon: 'Yaoundé',
  costa: 'San José',
  'costa rica': 'San José',
  croatia: 'Zagreb',
  cuba: 'Havana',
  cyprus: 'Nicosia',
  'czech republic': 'Prague',
  czechia: 'Prague',
  'dominican republic': 'Santo Domingo',
  ecuador: 'Quito',
  estonia: 'Tallinn',
  ethiopia: 'Addis Ababa',
  fiji: 'Suva',
  georgia: 'Tbilisi',
  ghana: 'Accra',
  guatemala: 'Guatemala City',
  haiti: 'Port-au-Prince',
  honduras: 'Tegucigalpa',
  hungary: 'Budapest',
  iran: 'Tehran',
  iraq: 'Baghdad',
  jamaica: 'Kingston',
  jordan: 'Amman',
  kazakhstan: 'Astana',
  kuwait: 'Kuwait City',
  kyrgyzstan: 'Bishkek',
  laos: 'Vientiane',
  latvia: 'Riga',
  lebanon: 'Beirut',
  libya: 'Tripoli',
  lithuania: 'Vilnius',
  luxembourg: 'Luxembourg City',
  madagascar: 'Antananarivo',
  maldives: 'Malé',
  mali: 'Bamako',
  malta: 'Valletta',
  mauritius: 'Port Louis',
  moldova: 'Chișinău',
  mongolia: 'Ulaanbaatar',
  montenegro: 'Podgorica',
  myanmar: 'Naypyidaw',
  namibia: 'Windhoek',
  nicaragua: 'Managua',
  'north korea': 'Pyongyang',
  'north macedonia': 'Skopje',
  oman: 'Muscat',
  panama: 'Panama City',
  paraguay: 'Asunción',
  qatar: 'Doha',
  romania: 'Bucharest',
  rwanda: 'Kigali',
  senegal: 'Dakar',
  serbia: 'Belgrade',
  slovakia: 'Bratislava',
  slovenia: 'Ljubljana',
  somalia: 'Mogadishu',
  'sri lanka': 'Sri Jayawardenepura Kotte (legislative) and Colombo (commercial)',
  sudan: 'Khartoum',
  syria: 'Damascus',
  tanzania: 'Dodoma',
  tunisia: 'Tunis',
  turkmenistan: 'Ashgabat',
  uganda: 'Kampala',
  uruguay: 'Montevideo',
  uzbekistan: 'Tashkent',
  venezuela: 'Caracas',
  yemen: 'Sanaa',
  zambia: 'Lusaka',
  zimbabwe: 'Harare',
};

export const EXTRA_QUICK_FACTS: Array<{ pattern: RegExp; answers: string[] }> = [
  {
    pattern: /\b(how far is the sun|distance to the sun|earth to sun distance)\b/i,
    answers: [
      'Earth orbits the sun at an average distance of about **149.6 million kilometers** (93 million miles)—known as **1 Astronomical Unit (AU)**. Sunlight takes roughly **8 minutes and 20 seconds** to reach us!',
    ],
  },
  {
    pattern: /\b(how far is the moon|distance to the moon|moon from earth)\b/i,
    answers: [
      'The Moon averages about **384,400 kilometers** (238,855 miles) from Earth—just far enough that you could actually line up all seven other planets of the solar system end-to-end between Earth and the Moon.',
    ],
  },
  {
    pattern: /\b(how old is the earth|age of the earth)\b/i,
    answers: [
      'Earth is roughly **4.54 billion years old**, dated primarily from radiometric measurements of ancient meteorites and the oldest terrestrial zircon crystals.',
    ],
  },
  {
    pattern: /\b(how old is the universe|age of the universe)\b/i,
    answers: [
      'Astronomers estimate the universe is about **13.8 billion years old**, measured from the expansion rate of galaxies and the cosmic microwave background.',
    ],
  },
  {
    pattern: /\b(longest river|longest river in the world)\b/i,
    answers: [
      'The **Nile River** (~6,650 km) in northeastern Africa is traditionally recognized as the longest river in the world, with the **Amazon** (~6,400 km) right behind it—though the Amazon carries far more total water than any other river.',
    ],
  },
  {
    pattern: /\b(deepest ocean|deepest point in the ocean|mariana trench|challenger deep)\b/i,
    answers: [
      'The deepest known spot in Earth’s oceans is **Challenger Deep** in the Pacific’s Mariana Trench, plunging nearly **10,935 meters** (about 35,876 feet) down—deeper than Mount Everest is tall!',
    ],
  },
  {
    pattern: /\b(largest desert|biggest desert)\b/i,
    answers: [
      'Surprisingly, the largest desert on Earth by area is actually **Antarctica** (a cold polar desert receiving very little precipitation), while the **Sahara** is the largest hot desert.',
    ],
  },
  {
    pattern: /\b(how many bones|bones in the human body|human skeleton bones)\b/i,
    answers: [
      'An adult human skeleton has **206 bones**. Babies are actually born with around **270–300** softer bones and cartilage pieces that gradually fuse together as we grow!',
    ],
  },
  {
    pattern: /\b(speed of sound|mach 1)\b/i,
    answers: [
      'In dry air at sea level (20°C), sound travels at about **343 meters per second**—roughly **1,235 km/h** or **767 mph** (Mach 1). Through water or steel, sound travels several times faster!',
    ],
  },
  {
    pattern: /\b(absolute zero|coldest possible temperature)\b/i,
    answers: [
      '**Absolute zero** is **-273.15°C** (**-459.67°F**, or **0 Kelvin**)—the theoretical limit where particles have minimal thermal motion.',
    ],
  },
  {
    pattern: /\b(how many elements(?: are(?: there)? (?:in|on) the periodic table)?|number of periodic table elements)\b/i,
    answers: [
      'The modern periodic table has **118 confirmed elements**, from hydrogen (atomic number 1) up to oganesson (118). About 90–94 occur naturally on Earth, while the heaviest ones are synthesized briefly in labs.',
    ],
  },
  {
    pattern: /\b(what is the periodic table|how does the periodic table work|how is the periodic table organized|explain the periodic table|mendeleev)\b/i,
    answers: [
      'The **periodic table** arranges all **118 known chemical elements** in order of **atomic number** (number of protons in the nucleus). Horizontal rows (**periods**) correspond to electron shells, while vertical columns (**groups**) cluster elements with similar outer-electron behavior—like reactive **alkali metals** on the left and stable **noble gases** on the right. Dmitri Mendeleev published the breakthrough version in 1869 and famously left gaps that accurately predicted undiscovered elements.',
    ],
  },
  {
    pattern: /\b(closest star|nearest star to earth)\b/i,
    answers: [
      'Besides our own **Sun**, the closest known star is **Proxima Centauri**, sitting about **4.24 light-years** away in the Alpha Centauri system.',
    ],
  },
  {
    pattern: /\b(pi value|digits of pi|what is pi)\b/i,
    answers: [
      '**Pi (π)** is the ratio of any circle’s circumference to its diameter—roughly **3.14159265359...** It’s an irrational number, meaning its decimal digits go on forever without ever settling into a repeating pattern.',
    ],
  },
  {
    pattern: /\b(human brain neurons|how many neurons)\b/i,
    answers: [
      'The human brain contains roughly **86 billion neurons**, wired together by trillions of synaptic connections—and despite making up only ~2% of body weight, it uses around 20% of your resting energy.',
    ],
  },
];
