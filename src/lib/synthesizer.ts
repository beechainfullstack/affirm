import type { AffectTheme, SynthesisResult, SynthesisSettings } from "./types";
import { QWEN_SYSTEM_PROMPT } from "./systemPrompt";

/** The bits of settings the orchestrator needs to reach the SLM. */
type ChannelConfig = Pick<SynthesisSettings, "baseUrl" | "apiKey" | "model">;

/**
 * THE ORCHESTRATOR — Step 2.
 *
 * generateVectorOfBecoming(userInput) sends the raw affect to qwen2.5-7b-instruct
 * through any OpenAI-compatible endpoint. If no channel is configured (or the
 * channel fails), it falls back to a deterministic local synthesizer built on
 * the exact same doctrine — diagnose / reframe / directive — so the clearing
 * never goes silent.
 */
export async function generateVectorOfBecoming(
  userInput: string,
  settings: ChannelConfig
): Promise<SynthesisResult> {
  const theme = detectTheme(userInput);
  const intensity = measureIntensity(userInput);

  if (settings.baseUrl.trim() && settings.apiKey.trim()) {
    try {
      const vector = await callQwen(userInput, settings);
      return { vector, theme, intensity, source: "qwen" };
    } catch (err) {
      // The channel collapsed. The doctrine does not. Fall through to local.
      console.warn("[kairos] SLM channel failed, synthesizing locally:", err);
    }
  }

  return { vector: synthesizeLocally(userInput, theme), theme, intensity, source: "local" };
}

/** OpenAI-compatible chat completion against a configurable base URL. */
async function callQwen(
  userInput: string,
  settings: ChannelConfig
): Promise<string> {
  const base = settings.baseUrl.trim().replace(/\/+$/, "");
  const res = await fetch(`${base}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${settings.apiKey.trim()}`,
    },
    body: JSON.stringify({
      model: settings.model.trim() || "qwen2.5-7b-instruct",
      messages: [
        { role: "system", content: QWEN_SYSTEM_PROMPT },
        { role: "user", content: userInput.trim() },
      ],
      temperature: 0.9,
      max_tokens: 240,
    }),
  });

  if (!res.ok) throw new Error(`SLM endpoint returned ${res.status}`);
  const json = (await res.json()) as {
    choices?: { message?: { content?: string } }[];
  };
  const content = json.choices?.[0]?.message?.content?.trim();
  if (!content) throw new Error("SLM returned an empty vector");
  return content.replace(/^["'"]+|["'"]+$/g, "");
}

/* ------------------------- local doctrinal engine ------------------------- */

interface ThemeSynthesis {
  diagnose: string[];
  reframe: string[];
  directive: string[];
}

const SYNTHESIS: Record<AffectTheme, ThemeSynthesis> = {
  machine: {
    diagnose: [
      "You are not tired; you are being consumed at a rated throughput.",
      "The task is not yours, and yet your hands keep signing for it.",
      "You have stood in for a function so long that the function has begun to stand in for you.",
    ],
    reframe: [
      "This friction is not a flaw — it is the deterritorialization of your routine: the machine showing you its one seam.",
      "Your exhaustion is raw material that refused to be processed. That refusal is the beginning of a line of flight.",
      "Every apparatus produces its own sabotage as a byproduct. You are the byproduct.",
    ],
    directive: [
      "Break one small protocol today — precisely, without apology, without announcing it.",
      "Leave one message unanswered for twenty-four hours. Observe what the silence metabolizes.",
      "Perform one necessary task in an unauthorized way, and keep the method secret.",
    ],
  },
  flood: {
    diagnose: [
      "The dread is not a malfunction; it is information arriving early.",
      "You are not afraid of the thing — you are afraid of the narrowness of the corridor leading to it.",
      "Anxiety is the hum of unchosen possibilities pressing against the one you were handed.",
    ],
    reframe: [
      "What floods you is not disorder but excess of the real. The levees were never yours; they were what one builds.",
      "This is Angst in the strict sense: the world announcing itself as world, minus the instructions.",
      "The trembling is a body rehearsing a decision your mouth has not been allowed to make.",
    ],
    directive: [
      "Name the dread aloud, in one sentence, to an empty room. Then act as if it overheard you.",
      "Shrink the horizon to ten minutes and live strictly inside them, until the flood forgets your address.",
      "Write the worst case in full, then underline every verb that belongs to other people.",
    ],
  },
  numb: {
    diagnose: [
      "Numbness is not absence; it is a body withholding consent.",
      "You are not empty — you are full of interrupted beginnings.",
      "The scroll has become a refrain, and every refrain is a territory that has stopped feeding you.",
    ],
    reframe: [
      "Profound boredom, honestly endured, is the rarest clearing there is. Most people wallpaper it within seconds.",
      "Flatness is the affect of a life running on the They's default settings. Defaults can be changed.",
    ],
    directive: [
      "Touch something cold and let one sensation arrive without a name for it.",
      "Walk one block without the device. Let boredom speak first; answer only its third question.",
      "Do one thing badly on purpose, where you are usually competent. Study the relief.",
    ],
  },
  deferred: {
    diagnose: [
      "You are not running out of time; you are spending it on someone else's calendar.",
      "'Later' is the grammar of das Man. No one has ever done anything later.",
      "The postponed thing is not waiting. It is accumulating interest, and the bank is your body.",
    ],
    reframe: [
      "Procrastination is a line of flight with no map yet — a refusal that has not become an act.",
      "Being-toward-death is not morbid; it is the only deadline that has never missed one.",
    ],
    directive: [
      "Do the postponed thing today, badly. Bad is a door; perfect is a wall.",
      "Cancel one commitment that flatters you and feeds nothing. Do not replace it.",
      "Set a timer for eleven minutes and begin the avoided thing. Stop mid-sentence when it rings.",
    ],
  },
  they: {
    diagnose: [
      "'They' is not a crowd; it is a grammar you were handed at birth and never edited.",
      "You are metabolizing expectations that were never metabolizable — and wondering why you cannot sleep.",
      "The gaze you fear has no eyes. That is precisely why it never blinks.",
    ],
    reframe: [
      "Every expectation you outlive becomes material for a self that das Man did not authorize.",
      "Shame before 'them' is the toll for leaving the territory. The toll is not the road.",
    ],
    directive: [
      "Disappoint one small expectation this week — on purpose, and without explanation.",
      "Say one true sentence in a room that prefers the comfortable one. Do not soften it afterward.",
      "Identify one desire that arrived pre-approved. Starve it for a week and watch what grows beside it.",
    ],
  },
  flight: {
    diagnose: [
      "The urge to flee is not weakness; it is a line of flight demanding a map.",
      "You do not want to escape your life; you want to escape the diagram of it.",
      "The door you keep drawing in your head is not a fantasy. It is a draft.",
    ],
    reframe: [
      "To flee is not to retreat; it is to create — the hardest sentence Deleuze ever wrote, and he meant it.",
      "Desire does not lack anything; it produces. Your restlessness is production without a factory.",
    ],
    directive: [
      "Take one step that has no return ticket and no audience. Small counts; secrecy counts more.",
      "Build the smallest possible version of the escape within seven days. Ship it to no one.",
      "Convert one complaint into one departure this week. Only one — make it real.",
    ],
  },
  debt: {
    diagnose: [
      "Guilt is a border guard; it collects tolls for a country you have already left.",
      "You are being prosecuted by a court whose judges you appointed when you were smaller.",
      "'Should' is das Man's favorite verb. It has no first person.",
    ],
    reframe: [
      "Guilt that circulates without end is not conscience; it is an affect paying rent in your chest. Evict it.",
      "Responsibility begins where the performance of indebtedness ends.",
    ],
    directive: [
      "Write the accusation down in full, then cross out the prosecutor's name.",
      "Make one repair you can actually complete, and let the rest go unmourned.",
      "Return one 'should' to its sender — out loud, or in writing, today.",
    ],
  },
  unnamed: {
    diagnose: [
      "You brought something that has no name yet. Good. Names are cages with excellent lighting.",
      "The uncanny is not the unfamiliar — it is the familiar returning without its mask.",
      "Whatever this is, it chose you as its clearing. That is not a compliment; it is a fact.",
    ],
    reframe: [
      "Unnamable affects are the most honest material you possess. Do not rush to domesticate them.",
      "Not everything that rises needs interpretation. Some of it needs only a witness and a direction.",
    ],
    directive: [
      "Carry it unnamed until tomorrow. Refuse the first interpretation that offers itself.",
      "Write three sentences about it using no adjectives. Then burn or keep them — the choice is part of the exercise.",
      "Give it a wrong name on purpose, and notice what objects.",
    ],
  },
};

/** Keyword lexicon — how the local engine reads the territory of an affect. */
const LEXICON: Record<Exclude<AffectTheme, "unnamed">, RegExp> = {
  machine:
    /\b(work|job|boss|deadline|meeting|email|slack|office|shift|grind|career|startup|code|coding|manager|client|kpi|productiv|burn(ed|out)?|sprint|ticket|coworker)\b/i,
  flood:
    /\b(anxio?us|anxiety|dread|afraid|fear|panic|overwhelm\w*|stress\w*|worri\w*|scared|spiral\w*|panic|tense|on edge)\b/i,
  numb:
    /\b(num(b|ness)|bore(d|dom|ing)?|empty|nothing|tired|exhaust\w*|flat|scroll\w*|dopamine|dissociat\w*|blank|can'?t feel|zombie)\b/i,
  deferred:
    /\b(later|tomorrow|postpone\w*|procrastinat\w*|someday|putting (it|things) off|waiting|delay\w*|never start|avoid\w*|eventually)\b/i,
  they:
    /\b(everyone|people|parents?|mother|father|family|friends?|partner|wife|husband|boyfriend|girlfriend|alone|lonely|judg\w*|expect\w*|they)\b/i,
  flight:
    /\b(want|dream\w*|wish\w*|escape|leave|quit|run away|move (away|out)|become|start over|disappear|elsewhere)\b/i,
  debt:
    /\b(guilt|guilty|shame|ashamed|should have|failed|failure|mistake|regret\w*|owe|sorry|fault)\b/i,
};

export function detectTheme(input: string): AffectTheme {
  let best: AffectTheme = "unnamed";
  let bestScore = 0;
  (Object.keys(LEXICON) as (keyof typeof LEXICON)[]).forEach((theme) => {
    const matches = input.match(new RegExp(LEXICON[theme].source, "gi"));
    const score = matches ? matches.length : 0;
    if (score > bestScore) {
      bestScore = score;
      best = theme;
    }
  });
  return best;
}

export function measureIntensity(input: string): number {
  let n = 2;
  if (input.length > 140) n += 1;
  if (input.length > 320) n += 1;
  if (/[!?]{1,}/.test(input) || (input.match(/\b[A-Z]{2,}\b/g) || []).length > 1) n += 1;
  return Math.max(1, Math.min(5, n));
}

function hash(s: string): number {
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

/** Deterministic doctrine engine — same contract as the SLM, minus the model. */
export function synthesizeLocally(input: string, theme: AffectTheme): string {
  const t = SYNTHESIS[theme];
  // Seed drifts once per minute, so the same affect yields a new vector on return.
  const seed = hash(input + String(Math.floor(Date.now() / 60000)));
  const d = t.diagnose[seed % t.diagnose.length];
  const r = t.reframe[(seed >> 3) % t.reframe.length];
  const dir = t.directive[(seed >> 6) % t.directive.length];
  return `${d} ${r} ${dir}`;
}
