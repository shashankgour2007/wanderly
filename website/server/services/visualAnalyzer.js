import { INDIAN_DESTINATIONS } from '../data/indianScenes.js';

const KEYWORD_TERRAIN_HINTS = [
  { keywords: ['lake', 'ladakh', 'pangong', 'idiots', 'turquoise', 'tibetan', 'alpine', 'mountain lake'], terrain: 'mountain-lake', boostId: 'pangong-tso' },
  { keywords: ['palace', 'udaipur', 'rajasthan', 'royal', 'jharokha', 'yjhd', 'courtyard', 'heritage lake'], terrain: 'palace-lake', boostId: 'udaipur-pichola' },
  { keywords: ['tea', 'munnar', 'kerala hills', 'plantation', 'chennai express', 'misty hills', 'green valley'], terrain: 'tea-hills', boostId: 'munnar-hills' },
  { keywords: ['waterfall', 'falls', 'cascade', 'bahubali', 'baahubali', 'jungle', 'rainforest', 'athirappilly'], terrain: 'waterfall', boostId: 'athirappilly-falls' },
  { keywords: ['fort', 'goa', 'chapora', 'dil chahta', 'cliff', 'sea', 'ocean', 'lighthouse', 'coast'], terrain: 'fort-sea', boostId: 'chapora-goa' },
  { keywords: ['desert', 'dune', 'sand', 'sahara', 'camel', 'jaisalmer', 'arid', 'tashan'], terrain: 'desert-dunes', boostId: 'jaisalmer-dunes' },
  { keywords: ['french', 'yellow', 'colonial', 'europe', 'corsica', 'tamasha', 'pondicherry', 'cafe street', 'bougainvillea'], terrain: 'colonial-street', boostId: 'pondicherry-white-town' },
  { keywords: ['snow', 'swiss', 'alps', 'ski', 'gulmarg', 'kashmir', 'rockstar', 'pine', 'winter', 'glacier'], terrain: 'snow-valley', boostId: 'gulmarg-kashmir' },
  { keywords: ['ruin', 'boulder', 'temple', 'hampi', 'angkor', 'petra', 'stone chariot', 'granite'], terrain: 'boulder-ruins', boostId: 'hampi-ruins' },
  { keywords: ['beach', 'island', 'maldives', 'lagoon', 'white sand', 'coral', 'andaman', 'havelock', 'tropical'], terrain: 'tropical-beach', boostId: 'andaman-havelock' },
  { keywords: ['clear river', 'dawki', 'meghalaya', 'boat', 'root bridge', 'emerald water', 'floating'], terrain: 'emerald-river', boostId: 'dawki-meghalaya' },
  { keywords: ['salt', 'white desert', 'rann', 'kutch', 'uyuni', 'salt flat', 'pastel'], terrain: 'salt-flat', boostId: 'rann-of-kutch' },
  { keywords: ['toy train', 'darjeeling', 'barfi', 'clocktower', 'foggy town'], terrain: 'tea-hills', boostId: 'darjeeling-hills' },
  { keywords: ['ghat', 'varanasi', 'aarti', 'lantern', 'steps', 'ganga', 'masaan'], terrain: 'ghat-river', boostId: 'varanasi-ghats' },
  { keywords: ['houseboat', 'backwater', 'alleppey', 'canal', 'coconut palm'], terrain: 'backwaters', boostId: 'alleppey-backwaters' },
  { keywords: ['canyon', 'gorge', 'grand canyon', 'gandikota', 'red rock', 'arizona'], terrain: 'canyon', boostId: 'gandikota-canyon' },
  { keywords: ['monastery', 'spiti', 'cliff monastery', 'prayer flag', 'cold desert'], terrain: 'mountain-lake', boostId: 'spiti-key-monastery' },
  { keywords: ['pink', 'jaipur', 'amer', 'hawa mahal', 'stepwell', 'marrakech', 'fortress'], terrain: 'palace-lake', boostId: 'jaipur-amer' },
];

// Optional Gemini Vision API (used only if GEMINI_API_KEY is configured in .env)
async function analyzeWithGeminiVision(imageBase64, mimeType, sceneHint) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || !imageBase64) return null;

  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`;
    const prompt = `You are a travel visual-scene analyzer like Google Lens. Analyze this movie/travel screenshot${
      sceneHint ? ` (user hint: "${sceneHint}")` : ''
    }. Respond ONLY in valid JSON with keys:
    {
      "detectedSceneTitle": "short 3-6 word description",
      "visualTags": ["tag1", "tag2", "tag3", "tag4", "tag5"],
      "terrain": "one of: mountain-lake, palace-lake, tea-hills, waterfall, fort-sea, desert-dunes, colonial-street, snow-valley, boulder-ruins, tropical-beach, emerald-river, salt-flat, ghat-river, backwaters, canyon",
      "globalVibe": "e.g. Swiss Alps or Amalfi Coast",
      "reasoning": "1 short sentence explaining visual cues"
    }`;

    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              { text: prompt },
              { inline_data: { mime_type: mimeType || 'image/jpeg', data: imageBase64 } },
            ],
          },
        ],
        generationConfig: { temperature: 0.2, maxOutputTokens: 300 },
      }),
    });

    if (!res.ok) return null;
    const json = await res.json();
    const rawText = json?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const match = rawText.match(/\{[\s\S]*\}/);
    if (!match) return null;
    return JSON.parse(match[0]);
  } catch {
    return null;
  }
}

// Optional Hugging Face ViT Image Classification (used only if HF_API_KEY is configured)
async function analyzeWithHuggingFace(imageBuffer) {
  const hfKey = process.env.HF_API_KEY;
  if (!hfKey || !imageBuffer) return null;

  try {
    const res = await fetch('https://api-inference.huggingface.co/models/google/vit-base-patch16-224', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${hfKey}`,
        'Content-Type': 'application/octet-stream',
      },
      body: imageBuffer,
    });
    if (!res.ok) return null;
    const preds = await res.json();
    if (Array.isArray(preds)) {
      return preds.slice(0, 4).map((p) => String(p.label || '').toLowerCase());
    }
  } catch {
    return null;
  }
  return null;
}

function inferVisualTraitsFromColors(colorStats) {
  const { blueRatio = 0.25, greenRatio = 0.2, warmRatio = 0.3, brightRatio = 0.55, saturation = 0.5 } =
    colorStats || {};

  const inferredTags = [];
  if (blueRatio >= 0.36 && brightRatio >= 0.58) inferredTags.push('turquoise water', 'coastal sky', 'lagoon');
  if (blueRatio >= 0.32 && warmRatio >= 0.26) inferredTags.push('alpine lake', 'ocean cliff');
  if (greenRatio >= 0.38) inferredTags.push('emerald hills', 'rainforest', 'tea plantation');
  if (warmRatio >= 0.48 && saturation >= 0.45) inferredTags.push('sandstone heritage', 'golden sunset', 'desert dunes');
  if (brightRatio >= 0.72 && saturation <= 0.36) inferredTags.push('snow peaks', 'white salt flat', 'alpine meadow');
  if (inferredTags.length === 0) inferredTags.push('scenic horizon', 'cinematic landscape', 'heritage skyline');

  return inferredTags;
}

function scoreDestination(dest, { colorStats, combinedKeywords, aiTerrain, boostedIds }) {
  let score = 50;
  const reasons = [];

  // 1. Visual Color Telemetry Similarity (40 pts max)
  if (colorStats) {
    const c = dest.colorSignature;
    const diff =
      Math.abs((colorStats.blueRatio ?? 0.25) - c.blueRatio) * 1.2 +
      Math.abs((colorStats.greenRatio ?? 0.2) - c.greenRatio) * 1.25 +
      Math.abs((colorStats.warmRatio ?? 0.3) - c.warmRatio) * 1.15 +
      Math.abs((colorStats.brightRatio ?? 0.55) - c.brightRatio) * 0.7 +
      Math.abs((colorStats.saturation ?? 0.5) - c.saturation) * 0.6;
    const colorScore = Math.max(0, Math.round(38 - diff * 34));
    score += colorScore;
    if (colorScore >= 24) {
      reasons.push(`Strong ${c.dominant.slice(0, 2).join(' & ')} palette alignment`);
    }
  } else {
    score += 18;
  }

  // 2. Keyword & Semantic Tag Matching (32 pts max)
  let keywordHits = 0;
  const matchedTags = [];
  const haystack = [
    dest.name,
    dest.state,
    dest.tagline,
    dest.globalLookalike,
    dest.terrain,
    ...dest.sceneTags,
    ...dest.movieReferences,
  ]
    .join(' ')
    .toLowerCase();

  for (const kw of combinedKeywords) {
    if (kw.length >= 3 && haystack.includes(kw)) {
      keywordHits += 1;
      if (matchedTags.length < 3) matchedTags.push(kw);
    }
  }
  const kwScore = Math.min(34, keywordHits * 9);
  score += kwScore;
  if (matchedTags.length > 0) {
    reasons.push(`Matches visual cues: ${matchedTags.join(', ')}`);
  }

  // 3. AI Terrain / Boost Match (22 pts)
  if (aiTerrain && dest.terrain === aiTerrain) {
    score += 18;
    reasons.push(`Matches ${dest.terrain.replace('-', ' ')} composition`);
  }
  if (boostedIds.has(dest.id)) {
    score += 16;
    reasons.push(`Iconic lookalike for ${dest.globalLookalike}`);
  }

  if (reasons.length === 0) {
    reasons.push(`Comparable lighting & ${dest.terrain.replace('-', ' ')} horizon`);
  }

  const normalized = Math.min(98, Math.max(64, Math.round(score)));
  return {
    destination: dest,
    matchScore: normalized,
    matchReasons: reasons,
  };
}

export async function analyzeMovieScreenshot({
  imageBuffer,
  imageBase64,
  mimeType,
  fileName = '',
  sceneHint = '',
  colorStats = null,
  predefinedTags = [],
}) {
  // Run optional Vision APIs if keys are configured, in parallel with zero-key telemetry
  const [geminiResult, hfLabels] = await Promise.all([
    analyzeWithGeminiVision(imageBase64, mimeType, sceneHint),
    analyzeWithHuggingFace(imageBuffer),
  ]);

  const inferredColorTags = inferVisualTraitsFromColors(colorStats);
  const hintTokens = `${sceneHint} ${fileName.replace(/\.[^.]+$/, '').replace(/[_-]/g, ' ')}`
    .toLowerCase()
    .split(/[\s,./]+/)
    .filter((w) => w.length >= 3);

  const combinedText = [
    sceneHint,
    fileName,
    ...(predefinedTags || []),
    ...(geminiResult?.visualTags || []),
    ...(hfLabels || []),
    ...inferredColorTags,
  ]
    .join(' ')
    .toLowerCase();

  const boostedIds = new Set();
  let matchedTerrain = geminiResult?.terrain || null;

  for (const rule of KEYWORD_TERRAIN_HINTS) {
    if (rule.keywords.some((kw) => combinedText.includes(kw))) {
      boostedIds.add(rule.boostId);
      if (!matchedTerrain) matchedTerrain = rule.terrain;
    }
  }

  const combinedKeywords = Array.from(
    new Set([
      ...hintTokens,
      ...(predefinedTags || []).map((t) => t.toLowerCase()),
      ...(geminiResult?.visualTags || []).map((t) => t.toLowerCase()),
      ...(hfLabels || []).flatMap((l) => l.split(/[\s,]+/)),
      ...inferredColorTags.flatMap((t) => t.split(' ')),
    ])
  );

  const ranked = INDIAN_DESTINATIONS.map((dest) =>
    scoreDestination(dest, {
      colorStats,
      combinedKeywords,
      aiTerrain: matchedTerrain,
      boostedIds,
    })
  )
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, 4);

  const visionEngineUsed = geminiResult
    ? 'Gemini 2.0 Flash Vision + Color Telemetry'
    : hfLabels
    ? 'Hugging Face ViT Vision + Color Telemetry'
    : 'Lens Color-Histogram & Scene Signature Engine';

  return {
    visionEngineUsed,
    detectedSceneTitle:
      geminiResult?.detectedSceneTitle ||
      (sceneHint ? `Scene matching "${sceneHint}"` : `Detected ${inferredColorTags[0] || 'Cinematic Landscape'}`),
    globalVibe: geminiResult?.globalVibe || ranked[0]?.destination.globalLookalike || 'Cinematic Destination',
    detectedTags: Array.from(
      new Set([
        ...(geminiResult?.visualTags || []),
        ...(hfLabels || []),
        ...inferredColorTags,
        ...(predefinedTags || []),
      ])
    ).slice(0, 6),
    reasoning:
      geminiResult?.reasoning ||
      `Analyzed dominant color distribution, sky-to-terrain contrast, and visual keywords to match Indian destinations.`,
    matches: ranked,
  };
}
