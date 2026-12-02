import { SCHEMA_LIMITS, type UserPreferences } from '../types/studio';

const TOPIC_MATCHERS: Array<{ pattern: RegExp; label: string }> = [
  { pattern: /\b(python|pytorch|tensorflow|keras|jax)\b/i, label: 'Python & PyTorch' },
  { pattern: /\b(html|css|javascript|typescript|react|frontend|website)\b/i, label: 'Web Engineering' },
  { pattern: /\b(model|transformer|tokenizer|weights|neural|training|epoch)\b/i, label: 'AI & Machine Learning' },
  { pattern: /\b(design|studio|ui|ux|typography|color|layout|logo)\b/i, label: 'Visual Design' },
  { pattern: /\b(api|server|express|fastapi|backend|proxy|stream)\b/i, label: 'Backend Systems' },
  { pattern: /\b(game|3d|shader|canvas|unity|godot)\b/i, label: 'Interactive Media' },
  { pattern: /\b(music|audio|synth|sound|midi)\b/i, label: 'Sound & Music' },
  { pattern: /\b(write|writing|story|essay|novel|poem|email)\b/i, label: 'Creative Writing' },
  { pattern: /\b(math|calculate|equation|algebra|number|percent)\b/i, label: 'Math & Logic' },
  { pattern: /\b(space|star|black hole|physics|astronomy|science)\b/i, label: 'Science & Space' },
  { pattern: /\b(cook|recipe|meal|food|flavor|coffee)\b/i, label: 'Cooking & Food' },
  { pattern: /\b(robotics|hardware|arduino|sensor|embedded)\b/i, label: 'Hardware & Robotics' },
];

const TRAIT_MATCHERS: Array<{ pattern: RegExp; trait: string }> = [
  { pattern: /\b(step|steps|checklist|roadmap|guide)\b/i, trait: 'Prefers structured step-by-step guides' },
  { pattern: /\b(code|snippet|example|implement|script)\b/i, trait: 'Values runnable code examples' },
  { pattern: /\b(brief|short|quick|tldr|concise)\b/i, trait: 'Favors concise explanations' },
  { pattern: /\b(why|architecture|deep|how does|under the hood)\b/i, trait: 'Explores underlying architecture' },
  { pattern: /\b(minimal|clean|modern|warm|studio)\b/i, trait: 'Appreciates minimal aesthetics' },
];

export function extractAdaptiveSignals(
  messageText: string,
  current: UserPreferences
): { nextInterests: string[]; nextLearnedTraits: string[]; changed: boolean } {
  if (!current.autoAdapt || !messageText.trim()) {
    return {
      nextInterests: current.interests,
      nextLearnedTraits: current.learnedTraits,
      changed: false,
    };
  }

  const nextInterests = [...current.interests];
  const nextLearnedTraits = [...current.learnedTraits];
  let changed = false;

  for (const matcher of TOPIC_MATCHERS) {
    if (
      matcher.pattern.test(messageText) &&
      !nextInterests.some((item) => item.toLowerCase() === matcher.label.toLowerCase()) &&
      nextInterests.length < SCHEMA_LIMITS.INTERESTS_MAX
    ) {
      nextInterests.push(matcher.label.slice(0, SCHEMA_LIMITS.INTEREST_ITEM_MAX));
      changed = true;
    }
  }

  for (const matcher of TRAIT_MATCHERS) {
    if (
      matcher.pattern.test(messageText) &&
      !nextLearnedTraits.some((item) => item.toLowerCase() === matcher.trait.toLowerCase()) &&
      nextLearnedTraits.length < SCHEMA_LIMITS.LEARNED_TRAITS_MAX
    ) {
      nextLearnedTraits.push(matcher.trait.slice(0, SCHEMA_LIMITS.LEARNED_ITEM_MAX));
      changed = true;
    }
  }

  // Gradually learn explicit user statements ("remember that...", "I love...", "I'm working on...", "my favorite...")
  const explicitStatements = [
    messageText.match(/^(?:please\s+)?remember\s+(?:that\s+)?([^.!?\n]{4,100})/i)?.[1],
    messageText.match(/\b(?:i love|i like|i prefer|i'm building|i am building|i work on|my favorite\s+\w+\s+is)\s+([^.!?\n]{3,90})/i)?.[0],
  ].filter((x): x is string => Boolean(x && x.trim().length > 0));

  for (const rawCue of explicitStatements) {
    const cue = rawCue.trim().slice(0, SCHEMA_LIMITS.LEARNED_ITEM_MAX);
    if (
      !nextLearnedTraits.some((item) => item.toLowerCase() === cue.toLowerCase()) &&
      nextLearnedTraits.length < SCHEMA_LIMITS.LEARNED_TRAITS_MAX
    ) {
      nextLearnedTraits.push(cue);
      changed = true;
    }
  }

  return { nextInterests, nextLearnedTraits, changed };
}

export const TONE_STYLE_OPTIONS = [
  'Warm & Collaborative',
  'Analytical & Direct',
  'Creative & Exploratory',
  'Socratic Coach',
] as const;

export const DEFAULT_PREFERENCES: UserPreferences = {
  displayName: '',
  theme: 'light',
  toneStyle: 'Warm & Collaborative',
  responseLength: 'balanced',
  interests: [],
  learnedTraits: [],
  autoAdapt: true,
  systemDirective:
    'Respond naturally, clearly, and helpfully, adapting gently to the user’s preferences and interests.',
  customCorpus: '',
};
