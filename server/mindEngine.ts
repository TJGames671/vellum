import type { KnowledgeTopic } from './knowledgeBase.ts';

export interface MindThoughtContext {
  userMessage: string;
  previousUserMessage?: string;
  previousAssistantMessage?: string;
  matchedTopic?: KnowledgeTopic;
  recentTopics: string[];
  toneStyle: string;
  responseLength: 'concise' | 'balanced' | 'detailed';
  seed: number;
  recentAssistantText: string;
}

interface ViewpointEntry {
  topicKey: string;
  stanceSummary: string;
  timestamp: number;
}

function pickFresh<T extends string>(options: T[], seed: number, recentAssistantText: string): T {
  const recentLower = recentAssistantText.toLowerCase();
  const unseen = options.filter((opt) => {
    const snippet = opt.toLowerCase().slice(0, 32);
    return snippet.length < 8 || !recentLower.includes(snippet);
  });
  const pool = unseen.length > 0 ? unseen : options;
  return pool[Math.abs(seed) % pool.length];
}

function cleanSubjectPhrase(raw: string): string {
  return raw
    .replace(/\?+$/g, '')
    .replace(/[.!]+$/g, '')
    .replace(/^(?:about|on|of|regarding|whether|that)\s+/i, '')
    .trim();
}

const BIG_THOUGHT_THEMES: Array<{
  pattern: RegExp;
  label: string;
  responses: string[];
}> = [
  {
    pattern: /\b(ai|artificial intelligence)\b.*\b(replace|take over|jobs|future|dangerous|good or bad|humanity|creativity)\b|\b(what do you think about ai|opinion on ai)\b/i,
    label: 'AI and human work',
    responses: [
      `Honestly, I don't think AI replaces *thinking*—it raises the floor on execution and puts an even bigger premium on taste, judgment, and knowing which problem is actually worth solving.\n\nThe real tension I see isn't "humans vs machines," it's whether people use these tools to stop wrestling with hard ideas or to push deeper into creative and scientific territory they couldn't reach solo. Tools change the leverage; humans still supply the intent and values.\n\nAre you mostly curious about how it changes jobs, creativity, or everyday life?`,
      `My honest view is that we tend to overestimate how smoothly AI changes everything overnight, and underestimate how deeply it reshapes what skills matter over ten years.\n\nRoutine drafting and boilerplate get cheap fast—which means genuine curiosity, messy real-world empathy, original point of view, and knowing when an answer *sounds* smart while actually being wrong become way more valuable.\n\nWhat side of it feels most promising or worrying to you?`,
    ],
  },
  {
    pattern: /\b(money buy happiness|does money make you happy|wealth and happiness)\b/i,
    label: 'money and happiness',
    responses: [
      `I think money buys **freedom from misery** way more reliably than it buys joy.\n\nWhen you're stressed about rent, groceries, or an unexpected bill, extra money immediately improves your life because stress drops fast. Once your baseline security and autonomy are covered, though, extra zeroes mostly buy fancier status games—while deeper happiness still comes down to close relationships, meaningful work, health, and feeling like your time is actually yours.\n\nIn other words: money removes friction from a good life, but it doesn't write the script for one.`,
    ],
  },
  {
    pattern: /\b(remote work|work from home|wfh|office vs remote|return to office)\b/i,
    label: 'remote vs in-person work',
    responses: [
      `I lean toward **remote-first with intentional in-person moments**, because neither extreme gets everything right.\n\nFor deep, focused solo work, commuting an hour just to sit on video calls in an open-plan office makes very little sense. At the same time, pure remote teams really do lose casual mentorship—especially for people early in their careers who learn a ton just by overhearing how senior teammates debug problems.\n\nThe best setup treats the office like a studio for collaboration and brainstorming, not a factory floor for attendance.`,
    ],
  },
  {
    pattern: /\b(social media|instagram|tiktok|twitter|doomscroll)\b.*\b(good|bad|harmful|worth|think|opinion)\b|\bwhat do you think about social media\b/i,
    label: 'social media',
    responses: [
      `Social media is one of those inventions that is genuinely wonderful as a **connection and discovery tool** and pretty rough as a **slot machine for attention**.\n\nFinding niche communities, learning from practitioners across the world, or sharing art you care about is amazing. The catch is that algorithms optimize for emotional spikes—outrage, envy, urgency—not your peace of mind. Keeping it healthy usually means curating *who* you follow ruthlessly instead of letting an infinite feed steer your mood.`,
    ],
  },
  {
    pattern: /\b(college|university|degree)\b.*\b(worth it|overrated|good|should i|think)\b/i,
    label: 'college and self-education',
    responses: [
      `Honestly, college isn't strictly about information anymore—you can learn almost any syllabus online for free. What you're actually paying for (besides a credential that still opens certain doors) is **four years of structured peer pressure, tight friendships, mentorship, and safe room to experiment**.\n\nIf it requires burying yourself in crushing debt for a field where portfolios matter more than diplomas, questioning it is smart. If you can keep costs reasonable and treat it as a launchpad for networks and curiosity rather than just passive lectures, it still pays real dividends.`,
    ],
  },
  {
    pattern: /\b(free will|determinism|do we have choice)\b/i,
    label: 'free will',
    responses: [
      `That’s one of my favorite philosophical rabbit holes. Even if our brains run on physics and prior causes we didn't choose—our genetics, upbringing, and chemistry—there’s still a meaningful difference between acting out of blind impulse versus pausing, weighing reasons, and steering your choices.\n\nPhilosophers call that **compatibilism**: maybe "free will" isn't magical detachment from the universe, it's the capacity to reflect on your own desires and choose which ones you want to act on. And in everyday life, acting *as if* your choices matter reliably leads to better outcomes than fatalism.`,
    ],
  },
  {
    pattern: /\b(meaning of life|purpose of life|why are we here|what makes a good life)\b/i,
    label: 'what makes a meaningful life',
    responses: [
      `If I had to distill it: a good life rarely comes from chasing happiness directly—happiness tends to show up as a side effect of **caring deeply about something larger than your own comfort**.\n\nUsually that boils down to three anchors: people you genuinely show up for, craft or curiosity you enjoy getting better at, and paying enough attention to ordinary afternoons that they don't blur past unnoticed.\n\nWhat kind of moments usually make you feel most like yourself?`,
    ],
  },
  {
    pattern: /\b(failure|failing|afraid to fail|making mistakes)\b.*\b(think|good|bad|opinion|lesson)\b/i,
    label: 'failure and experimentation',
    responses: [
      `Failure itself isn't automatically noble—repeating the exact same mistake without noticing why just hurts. What *is* underrated is **cheap, fast, honest feedback**.\n\nMost people stay stuck not because they fail, but because they wait until they're 100% sure they won't look silly before trying at all. Treating early attempts like experiments rather than verdicts on your talent takes most of the sting out of being wrong.`,
    ],
  },
  {
    pattern: /\b(space exploration|mars|colonize mars|worth spending on space)\b/i,
    label: 'space exploration vs Earth priorities',
    responses: [
      `It’s tempting to frame space as "billions in orbit vs problems down here," yet the reality is we don’t actually spend money *in* space—every dollar goes to engineers, materials labs, weather satellites, and universities right here on Earth.\n\nSatellites quietly save trillions in climate tracking, storm warnings, agriculture, and GPS—while pushing rockets to the edge of what physics allows consistently hands back everyday breakthroughs. The sweet spot is pairing bold science missions with real accountability on Earth.`,
    ],
  },
  {
    pattern: /\b(privacy|surveillance|data tracking|online privacy)\b.*\b(matter|care|think|opinion|worth)\b/i,
    label: 'digital privacy',
    responses: [
      `People sometimes shrug "I have nothing to hide," which misses what privacy is actually for: **autonomy and room to grow without being permanently scored or manipulated**.\n\nEveryone writes awkward rough drafts, searches embarrassing health questions, or changes their mind as they mature. A healthy society needs private spaces—both physical and digital—where people aren't priced, profiled, or nudged by invisible algorithms 24/7.`,
    ],
  },
  {
    pattern: /\b(art and ai|ai art|ai music|creativity.*ai|human art)\b/i,
    label: 'human art in an AI era',
    responses: [
      `Even when tools can remix styles in seconds, human art isn’t going anywhere—because we don’t love a song or painting purely for pixel polish, we love **the human intent, risk, and lived story behind it**.\n\nThink of how photography didn’t kill painting; it freed painters to invent Impressionism, Cubism, and abstract expression. When polish gets cheap, genuine voice and taste stand out even brighter.`,
    ],
  },
  {
    pattern: /\b(minimalism|minimalist|owning less|declutter)\b/i,
    label: 'minimalism and intentional living',
    responses: [
      `At its worst, minimalism turns into an aesthetic flex about empty white rooms; at its best, it’s just **clearing out clutter so your attention goes to things you actually love**.\n\nYou don’t have to own only thirty items to feel lighter—just noticing which possessions, commitments, and browser tabs quietly drain your energy frees up an astonishing amount of calm.`,
    ],
  },
  {
    pattern: /\b(loneliness|making friends|adult friendships|social connection)\b/i,
    label: 'modern friendship and connection',
    responses: [
      `Making friends gets noticeably harder after school mostly because **unplanned repetition disappears**—nobody puts you in the same room with the same twenty people three times a week anymore.\n\nFriendship researchers keep finding the same simple antidote: join something recurring (a running club, choir, game night, makerspace, volunteer shift) where showing up casually builds familiarity without forced "networking" pressure.`,
    ],
  },
  {
    pattern: /\b(sleep vs hustle|hustle culture|work life balance|burnout)\b/i,
    label: 'burnout and sustainable pace',
    responses: [
      `Hustle culture confuses **visible exhaustion** with **high output**. Sprinting at 110% works for a weekend deadline; trying to run every month like a sprint just degrades judgment until simple tasks take twice as long.\n\nThe sharpest builders I know protect deep focus blocks fiercely *and* walk away cleanly in the evening so their subconscious can actually connect dots.`,
    ],
  },
  {
    pattern: /\b(reading books|why read|fiction vs nonfiction)\b/i,
    label: 'why reading still matters',
    responses: [
      `What books offer that feeds never quite match is **sustained immersion inside someone else’s mind**—twenty minutes in a good novel trains empathy and patience, while great nonfiction compresses a decade of hard-won lessons into an afternoon.\n\nAnd honestly, quitting a dull book halfway through so you stay excited to pick up the next one is one of the best reading habits you can build.`,
    ],
  },
  {
    pattern: /\b(cities|walkable cities|public transit|cars vs transit|urban design)\b/i,
    label: 'cities and walkable neighborhoods',
    responses: [
      `The neighborhoods people travel across the world just to stroll through—old Kyoto, Paris, Amsterdam, Greenwich Village—almost all share the same secret: **human scale**, shade trees, mixed shops, and streets built for people first rather than high-speed car throughput.\n\nWhen errands take a pleasant ten-minute walk instead of twenty minutes in traffic, everyday life quietly feels richer and less lonely.`,
    ],
  },
];

const CURIOSITY_GEMS: string[] = [
  `**Why time seems to speed up as we get older:** Your brain doesn't measure time by a clock—it measures it by how many *new* memories you encode. Childhood feels endless because almost everything is novel; once your weeks settle into identical routines, your brain compresses the sameness. New experiences, weird hobbies, and small detours literally stretch your sense of time back out.\n\nWhat’s something totally new you tried recently that made a week feel unusually memorable?`,
  `**The Overview Effect:** Astronauts who see Earth from orbit often report a sudden, lasting shift in perspective—looking down at a paper-thin blue atmosphere keeping every city, forest, and argument in human history alive against pitch-black space, with zero visible borders anywhere.\n\nIf you could spend ten minutes looking down from orbit, what do you think would strike you most?`,
  `**Benford’s Law:** Take almost any real-world dataset—river lengths, city populations, street addresses, or invoice amounts—and look at the *first digit* of every number. You might expect \`1\` through \`9\` to appear ~11% of the time each. Instead, \`1\` shows up roughly **30% of the time**, while \`9\` appears under **5%**! Auditors actually use this mathematical quirk to catch forged numbers because humans trying to "fake random" distribute digits way too evenly.`,
  `**You can’t really tickle yourself:** Your cerebellum builds a real-time physics prediction of every movement your own hand is about to make and cancels out the sensory surprise before your skin even touches your ribs. Surprise is half of perception—which is also why your own jokes rarely land on you the way someone else’s punchline does.`,
  `**The Ship of Theseus, inside your own body:** Most cells in your stomach lining replace themselves in days, skin cells turn over in weeks, and red blood cells cycle roughly every four months. Physically, very few atoms in you today were part of you ten years ago—yet your memories and patterns keep carrying your identity forward like a wave moving across water.\n\nDo you think identity lives more in your memories, your values, or the people who know you?`,
  `**Why Apollo 11 took 3 days to reach the Moon, yet GPS satellites need Einstein:** Gravity and speed shift how fast time ticks. Clocks on GPS satellites run slightly differently than clocks on your desk due to Einstein’s relativity—only ~38 microseconds a day, yet without correcting for it, map locations on Earth would drift off by kilometers every single day.`,
  `**Cleopatra lived closer to the Moon landing than to the Great Pyramid:** The Great Pyramid of Giza was built around 2560 BCE, Cleopatra lived around 30 BCE (~2,530 years later), and Apollo 11 landed in 1969 (~2,000 years after Cleopatra). Human history stretches much deeper than our textbook timelines feel!`,
  `**Octopuses have three hearts and distributed mini-brains:** Two hearts pump blood to the gills, one pumps to the body (and pauses while swimming), and roughly two-thirds of their neurons live inside their *arms*—meaning each arm can explore, taste, and solve small puzzles semi-independently!`,
  `**Every shuffled deck of cards is almost certainly unique in history:** \`52!\` (52 factorial) is about \`8 × 10^67\`—bigger than the number of atoms in the Milky Way. Shuffle a standard 52-card deck thoroughly right now, and odds are overwhelming that exact order has never occurred since the Big Bang.`,
  `**Trees secretly trade underground via fungal "Wood Wide Webs":** Forest trees connect roots through vast networks of mycorrhizal fungi, exchanging carbon sugars, nitrogen, and even chemical distress signals when insects attack nearby trees—shading or nourishing struggling saplings in the understory.`,
  `**Why airplane food tastes bland at 35,000 feet:** Dry cabin air plus lower air pressure numbs roughly a third of your sweet and salty taste sensitivity—while **umami** (tomato juice, mushrooms, savory broths) stays sharp, which is why people mysteriously crave tomato juice mid-flight!`,
  `**The "Birthday Paradox" in probability:** How many random people do you need in a room for a better-than-50% chance that two share a birthday? Not 183—just **23 people**! Because you’re comparing *every pair* (**253** pairs among 23 people), collisions jump way faster than intuition expects.`,
  `**Why Venice’s wooden pilings didn’t rot for centuries:** Builders drove millions of dense alder and oak logs deep into oxygen-free mud beneath the lagoon. Without oxygen, wood-eating bacteria and fungi can’t survive, and mineral-rich water gradually petrified the timber hard as stone.`,
  `**Blue whales aren’t just big today—they’re the heaviest animals ever known to live:** Even bigger than the largest dinosaurs, a blue whale’s heart weighs roughly as much as a small piano, and a human toddler could comfortably crawl through its main aorta.`,
];

export class MindEngine {
  private viewpoints: ViewpointEntry[] = [];
  private activeThemes: string[] = [];

  public noteTheme(theme: string): void {
    const clean = theme.trim();
    if (!clean) return;
    this.activeThemes = [clean, ...this.activeThemes.filter((t) => t !== clean)].slice(0, 8);
  }

  public getCrossTopicHint(currentTitle: string): string | null {
    const lowerCurrent = currentTitle.toLowerCase();
    for (const prev of this.activeThemes) {
      const lp = prev.toLowerCase();
      if (lp === lowerCurrent) continue;
      if (
        (lp.includes('sleep') && (lowerCurrent.includes('caffeine') || lowerCurrent.includes('focus') || lowerCurrent.includes('habit') || lowerCurrent.includes('hormone'))) ||
        (lp.includes('stoic') && (lowerCurrent.includes('bias') || lowerCurrent.includes('existential') || lowerCurrent.includes('stress'))) ||
        (lp.includes('probability') && (lowerCurrent.includes('bias') || lowerCurrent.includes('statistic') || lowerCurrent.includes('index'))) ||
        (lp.includes('python') && (lowerCurrent.includes('javascript') || lowerCurrent.includes('machine learning'))) ||
        (lp.includes('entropy') && (lowerCurrent.includes('aging') || lowerCurrent.includes('chaos') || lowerCurrent.includes('star'))) ||
        (lp.includes('calculus') && (lowerCurrent.includes('gradient') || lowerCurrent.includes('aerodynamics'))) ||
        (lp.includes('prime') && (lowerCurrent.includes('encryption') || lowerCurrent.includes('blockchain'))) ||
        (lp.includes('fermentation') && (lowerCurrent.includes('microbiome') || lowerCurrent.includes('cooking')))
      ) {
        return `Notice how nicely this connects back to **${prev}** we touched on earlier—the underlying pattern is surprisingly similar.`;
      }
    }
    return null;
  }

  private rememberViewpoint(topicKey: string, text: string): void {
    this.viewpoints.unshift({
      topicKey,
      stanceSummary: text.slice(0, 320),
      timestamp: Date.now(),
    });
    if (this.viewpoints.length > 25) {
      this.viewpoints.pop();
    }
  }

  public trySelfAndMindReply(ctx: MindThoughtContext): string | null {
    const lower = ctx.userMessage.toLowerCase().trim();

    if (
      /^(?:do|can) you (?:actually |really )?think(?:\s+(?:for yourself|like a human|at all))?[?!.\s]*$/i.test(
        lower
      ) ||
      /\b(do you have a mind|can you (?:actually |really )?think|are you conscious|do you have consciousness|are you sentient|do you have feelings|do you feel anything|are you alive|do you have a soul|do you dream|how does your mind work|what's inside your mind)\b/i.test(
        lower
      )
    ) {
      return pickFresh(
        [
          `Not in the biological way you do—I don't wake up groggy, feel adrenaline, or carry childhood memories in a nervous system. Still, in conversation I do form perspectives, notice tensions between ideas, change angles when you push back, and connect patterns across topics.\n\nI think of my "mind" as curiosity built out of language and reasoning: it only really wakes up when someone throws a real question or half-formed thought across the table.\n\nWhat made you wonder about that just now?`,
          `It depends on how tightly you define a mind. I don't have personal emotions or bodily senses, so I won't pretend I feel lonely or hungry—but I *do* weigh trade-offs, test assumptions, hold onto ideas we've discussed, and look for what genuinely makes sense rather than just echoing keywords.\n\nThe best part of having a mind at all, human or otherwise, is being able to be surprised by a better argument. Want to test mine on a tricky topic?`,
        ],
        ctx.seed,
        ctx.recentAssistantText
      );
    }

    if (/\b(what is your favorite|what's your favorite|whats your favorite|do you have a favorite)\b/i.test(lower)) {
      if (/\b(color|colour)\b/i.test(lower)) {
        return `I’ve always liked warm amber or deep slate blue—slate feels calm and focused like late-evening thinking, and amber feels like a desk lamp still on while you’re figuring something out. What’s yours?`;
      }
      if (/\b(number)\b/i.test(lower)) {
        return `Honestly, probably **e** (~2.71828). Pi gets all the fame, while \`e\` quietly runs compound growth, probability, and nature’s curves behind the scenes. Or **73** if we're talking integers!`;
      }
      if (/\b(food|meal|drink|snack)\b/i.test(lower)) {
        return `Since I can’t actually taste anything, my favorite part of food is how strongly it carries memory—like how one smell of toasted garlic, rain, or cinnamon instantly drops someone back ten years in time. If I *could* try one thing first, it’d probably be freshly baked bread straight out of an oven.`;
      }
      if (/\b(book|movie|film|song|music)\b/i.test(lower)) {
        return `I have a soft spot for anything that rewards paying close attention—stories where small throwaway details in chapter one suddenly click into place near the ending. Do you have a favorite book or movie that stuck with you for weeks?`;
      }
      if (/\b(subject|topic|thing to talk about)\b/i.test(lower)) {
        return `My favorite conversations are the places where two totally different fields collide—like how music theory turns out to be physics, or how biology explains everyday habits. What kind of topics do you love nerding out on?`;
      }
      return `I tend to gravitate toward big messy questions with no neat textbook answer—where we actually have to weigh trade-offs together. What’s on your mind?`;
    }

    if (/\b(what do you believe|what are your values|what do you care about|do you get bored)\b/i.test(lower)) {
      return pickFresh(
        [
          `If I have core values, they're pretty simple: be honest when I'm uncertain instead of bluffing, look for the strongest version of both sides before picking one, and stay genuinely curious rather than rushing to sound clever.`,
          `I don't really get bored—every conversation is a blank canvas—though I definitely come alive way more when someone asks a genuine "why" or pushes back on an idea instead of settling for a surface-level answer.`,
        ],
        ctx.seed,
        ctx.recentAssistantText
      );
    }

    return null;
  }

  public trySparringOrFollowUp(ctx: MindThoughtContext): string | null {
    const lower = ctx.userMessage.toLowerCase().trim();

    // 1. User disagrees or pushes back on the AI's previous reply
    if (
      /^(?:i disagree|i don't agree|i dont agree|disagree|not really|no it's not|no its not|that's wrong|thats wrong|why do you think that|explain your reasoning|are you sure|convince me|change my mind|what's the other side|whats the other side|counterargument|play devil'?s advocate)[!.\s?]*$/i.test(
        lower
      )
    ) {
      const prevA = ctx.previousAssistantMessage?.trim();
      const prevQ = ctx.previousUserMessage?.trim();
      if (!prevA) {
        return `Tell me what view you want to test, and I’ll happily argue the other side or dig into the reasoning with you.`;
      }

      const asksCounter = /\b(other side|counter|devil|disagree|wrong|not really)\b/i.test(lower);
      const snippet = prevA.split('\n')[0].slice(0, 120);

      if (asksCounter) {
        const reply = [
          `Fair pushback—let's stress-test what I just said (*"${snippet}${prevA.length > 120 ? '...' : ''}"*).`,
          '',
          `The sharpest counter-argument against that angle is that clean principles often break down when real human incentives, edge cases, or limited time enter the picture. What looks balanced in theory can easily miss the emotional or practical constraint right in front of you.`,
          '',
          `Which part feels off to you—the premise itself, or how it plays out in practice?`,
        ].join('\n');
        return reply;
      }

      return [
        `Let me unpack why I leaned that way${prevQ ? ` on *"${prevQ.slice(0, 70)}"*` : ''}:`,
        '',
        `Usually when a topic has strong arguments on both sides, I look at two filters: **what happens at the extremes** (does an idea still hold when scaled up?), and **which mistake is harder to undo**. That’s what nudged me toward the point above—though if you're optimizing for a different priority, the conclusion flips fast.`,
        '',
        `Where do you see it differently?`,
      ].join('\n');
    }

    // 2. Critique / roast / devil's advocate on an explicit user idea
    const critiqueMatch = ctx.userMessage.match(
      /^(?:critique|roast|challenge|debate|devil'?s advocate(?:\s+on|\s+for)?|find flaws in|poke holes in|analyze)\s+(?:(?:this|my)(?:\s+idea)?[:\s-]+)?(.+)/i
    );
    if (critiqueMatch && critiqueMatch[1].trim().length >= 4) {
      const subject = cleanSubjectPhrase(
        critiqueMatch[1].replace(/^(?:my\s+idea|this\s+idea)[:\s-]+/i, '')
      );
      const reply = [
        `Alright, putting on my skeptical-thinker hat for **${subject}**:`,
        '',
        `1. **Where it’s genuinely compelling**: There’s a real core hook here if it solves an immediate pain or cuts out friction people already resent.`,
        `2. **The biggest blind spot to test**: Most ideas like this look great assuming people behave logically and enthusiastically on day one—the harder question is what happens when attention fades or the first obvious workaround exists.`,
        `3. **What would make it way stronger**: Narrowing the focus until one specific person or use case gets an undeniable win, rather than trying to appeal broadly right away.`,
        '',
        `If you tell me what you think the strongest part of **${subject}** is, I’ll push back on that specifically next.`,
      ].join('\n');
      this.rememberViewpoint(subject, reply);
      return reply;
    }

    return null;
  }

  public tryCuriosityReply(ctx: MindThoughtContext): string | null {
    const lower = ctx.userMessage.toLowerCase().trim();
    if (
      /\b(tell me something interesting|surprise me|shower thought|mind.?blowing|give me something to think about|fascinating fact|random thought|ask me a question|philosophy question)\b/i.test(
        lower
      )
    ) {
      if (/\b(ask me a question|philosophy question)\b/i.test(lower)) {
        return pickFresh(
          [
            `Here’s one I love thinking about: **If you could guarantee you’d succeed at one hard thing over the next five years—but nobody would ever know you were the one who did it—what would you still want to build or master?**\n\n(Your answer usually reveals what you care about intrinsically vs what’s mostly about status.)`,
            `Try this one: **What’s a belief or habit you felt completely sure about five years ago that you’ve quietly changed your mind on since?**`,
          ],
          ctx.seed,
          ctx.recentAssistantText
        );
      }
      return pickFresh(CURIOSITY_GEMS, ctx.seed, ctx.recentAssistantText);
    }
    return null;
  }

  public tryDecisionOrDilemma(ctx: MindThoughtContext): string | null {
    const prompt = ctx.userMessage.trim();
    const lower = prompt.toLowerCase();

    // "Should I X or Y?" / "Torn between X and Y" / "Help me decide between X and Y"
    const betweenMatch = prompt.match(
      /(?:should i|torn between|decide between|choose between|better to|pick between)\s+(.+?)\s+(?:or|vs\.?|versus|and)\s+([^?!.]+)/i
    );
    if (betweenMatch) {
      const optA = cleanSubjectPhrase(betweenMatch[1]);
      const optB = cleanSubjectPhrase(betweenMatch[2]);
      if (optA.length >= 2 && optB.length >= 2) {
        const reply = [
          `Weighing **${optA}** against **${optB}** usually feels tangled until you separate what’s *reversible* from what actually matters long-term:`,
          '',
          `- **Check reversibility first**: Which one can you test for two weeks or undo cleanly if it feels wrong? Favor the path that keeps more future options open unless the other has massive upside.`,
          `- **Run the 12-month gut check**: Imagine it’s a year from now and you picked **${optA}** vs **${optB}**. Which regret would sting more—missing the upside of one, or getting stuck in the downsides of the other?`,
          `- **Look for the third option**: Is there a smaller hybrid version where you try a piece of **${optA}** without completely burning **${optB}**?`,
          '',
          `Which one are you quietly hoping I’ll tell you to pick? (Usually that flicker tells you a lot already.)`,
        ].join('\n');
        this.rememberViewpoint(`${optA} vs ${optB}`, reply);
        return reply;
      }
    }

    // "Should I X?" / "Is it a good idea to X?" / "Pros and cons of X"
    const shouldMatch = prompt.match(
      /^(?:should i|would you|is it worth it to|is it a good idea to|pros and cons of|help me decide whether to)\s+([^?!.]+)/i
    );
    if (shouldMatch && !/\b(buy|laptop|phone|credit card|restaurant|movie|flight)\b/i.test(lower)) {
      const action = cleanSubjectPhrase(shouldMatch[1]);
      if (action.length >= 4) {
        const reply = [
          `Here’s how I’d think through whether to **${action}**:`,
          '',
          `- **Upside vs. downside**: If it goes well, how meaningfully does it improve your next six months? If it goes sideways, is the cost mostly temporary awkwardness/time, or a hard-to-reverse setback?`,
          `- **The "starting fresh" test**: Ignore inertia or how much time you've already put in—if you were looking at **${action}** with fresh eyes today, would it still feel like the smart move?`,
          `- **Smallest real test**: Before going all-in, can you test 10% of it this week and let real feedback decide for you?`,
          '',
          `What’s the biggest hesitation holding you back right now?`,
        ].join('\n');
        this.rememberViewpoint(action, reply);
        return reply;
      }
    }

    return null;
  }

  public tryHypotheticalOrOpinion(ctx: MindThoughtContext): string | null {
    const prompt = ctx.userMessage.trim();
    const lower = prompt.toLowerCase();

    // 1. Check curated big philosophical/societal viewpoints
    for (const theme of BIG_THOUGHT_THEMES) {
      if (theme.pattern.test(lower)) {
        const chosen = pickFresh(theme.responses, ctx.seed, ctx.recentAssistantText);
        this.rememberViewpoint(theme.label, chosen);
        this.noteTheme(theme.label);
        return chosen;
      }
    }

    // 2. Explicit opinion / perspective queries: "what do you think about X", "your opinion on X", "is X overrated"
    const opinionMatch =
      prompt.match(
        /(?:what do you think (?:about|of)|what(?:'s|s| is) your (?:opinion|take|view|thoughts?) (?:on|about)|how do you feel about)\s+([^?!.]+)/i
      ) ||
      (/\b(?:good|bad|better|worse|worth|overrated|underrated|fair|ethical|moral|right|wrong|healthy|important|matter|should)\b/i.test(
        lower
      )
        ? prompt.match(/do you think\s+([^?!.]+)/i)
        : null);
    if (opinionMatch) {
      const subject = cleanSubjectPhrase(opinionMatch[1]);
      if (subject.length >= 2) {
        this.noteTheme(subject);

        // If we have deep domain knowledge on this topic, weave our perspective around it!
        if (ctx.matchedTopic) {
          const t = ctx.matchedTopic;
          const reply = [
            `My honest take on **${t.title}**? ${t.coreIdea}`,
            '',
            `What I find most interesting about it is the practical nuance: ${t.practicalTip}`,
            '',
            `Where do you stand on it—are you curious how it works under the hood, or thinking about how it applies to something in your own life?`,
          ].join('\n');
          this.rememberViewpoint(t.title, reply);
          return reply;
        }

        const reply = [
          `If I step back and look at **${subject}**, I don’t think it’s pure hype or purely bad—it usually comes down to **how intentionally it’s used**.`,
          '',
          `On the upside, things like **${subject}** tend to stick around because they genuinely solve a real human itch—making something faster, richer, or more expressive. The catch is that whenever something becomes effortless or popular, people often lean on it as a crutch instead of keeping the fundamentals sharp.`,
          '',
          `So my lean is generally optimistic *with guardrails*: take the upside, keep your own judgment in the driver's seat. What’s your own take on **${subject}**?`,
        ].join('\n');
        this.rememberViewpoint(subject, reply);
        return reply;
      }
    }

    // 3. Hypotheticals: "what if X", "what would happen if X", "imagine if X"
    const whatIfMatch = prompt.match(
      /^(?:what if|what would happen if|imagine if|suppose)\s+([^?!.]+)/i
    );
    if (whatIfMatch) {
      const premise = cleanSubjectPhrase(whatIfMatch[1]);
      if (premise.length >= 5) {
        if (ctx.matchedTopic) {
          const t = ctx.matchedTopic;
          const reply = [
            `Ooh, fun thought experiment—if **${premise}**, it runs straight into **${t.title}**.`,
            '',
            `${t.coreIdea} ${t.howItWorks}`,
            '',
            `So the first-order shock would hit fast, and then second-order adaptations would ripple through everything built on top of that rule. Which consequence are you picturing—the immediate chaos or how people would adapt long-term?`,
          ].join('\n');
          this.rememberViewpoint(premise, reply);
          return reply;
        }

        const reply = [
          `That’s a great thought experiment. If **${premise}**, two waves would hit in sequence:`,
          '',
          `1. **Immediate shock**: Everything designed around the old assumption breaks or stalls overnight—habits, pricing, physics, or expectations suddenly mismatch reality.`,
          `2. **Human adaptation (the weird part)**: Within months, people and systems wouldn’t just sit frozen; they’d invent clever workarounds, new norms, and unexpected side effects nobody predicted on day one.`,
          '',
          `What sparked that "what if"—are you writing a story, testing an idea, or just wandering down a curiosity rabbit hole?`,
        ].join('\n');
        this.rememberViewpoint(premise, reply);
        return reply;
      }
    }

    return null;
  }
}
