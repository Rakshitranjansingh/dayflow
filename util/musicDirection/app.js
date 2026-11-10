/* ============================================================
   SongCraft Studio — Minimal & Universal Music Director Engine
   Clean 2-Step Flow:
   1. Tap Genre Card (Slow Love, Rap & Drill, Hard & Phonk, etc.)
   2. Type/Paste Story & Click Generate!
============================================================ */

const $ = id => document.getElementById(id);
const LS = { key: 'bs_key', model: 'bs_model', hist: 'songcraft_history_v2' };

let currentGenre = 'Romantic & Slow Love';

// Curated Ideas for 1-Tap Inspiration
const PROMPT_IDEAS = [
  {
    genre: 'Rap & Desi Hip-Hop',
    story: 'A story of a small-town creator who started with a broken mic and zero views. People doubted him and fake friends walked away. But through 10,000 hours of silent grind, the bass now shakes the ground and his name echoes in the streets.',
    must: 'Gali, Subah 4 baje, 808, Saboot'
  },
  {
    genre: 'Romantic & Slow Love',
    story: 'Meeting your college crush after 5 years at an old coffee shop on a rainy monsoon evening. Unspoken warmth, stolen glances over steaming chai, and realizing that home was always each other.',
    must: 'Puraani chai, Baarish, Muskaan, Humsafar'
  },
  {
    genre: 'Hard, Phonk & Aggressive',
    story: 'Heavy dark motivation about facing rock bottom failure. The mirrors reflect pain, but every drop of sweat transforms heartbreak into armor. Unstoppable gym demon PR crusher.',
    must: 'Zakhmi, Aag, Lohe ka dum, No mercy'
  },
  {
    genre: 'Soft, Lo-Fi & Bedroom Chill',
    story: 'Driving alone at 2 AM on an empty sea-link highway. Cool wind through the window, city lights blurring into golden bokeh, letting go of yesterday and finding peace in the solitude.',
    must: 'Khidki, Thandi hawa, Khamoshi, 2 AM'
  },
  {
    genre: 'Sad, Heartbreak & Virah',
    story: 'Sitting in an empty apartment after a sudden breakup, holding her forgotten earring on the bedside table. Realizing that a promised future just turned into a solitary memory.',
    must: 'Khaali kamra, Yaadein, Khamoshi, Alvida'
  },
  {
    genre: 'Devotional, Bhajan & Sufi',
    story: 'A weary devotee speaking directly to Lord Hanuman after losing a job and facing crushing family burdens. Pure surrender and unshakeable faith that Bajrangbali will show the dawn.',
    must: 'Sankatmochan, Bajrangbali, Umeed, Charanamrit'
  },
  {
    genre: 'Party, Punjabi Pop & Club',
    story: 'High-energy wedding party banger when the bass drops and everyone floods the dance floor. Confident swagger, celebration with brothers, and pure unadulterated joy.',
    must: 'Nachde, Dhol, Yaar, Vibe'
  }
];

/* ---------- LOCAL STORAGE & STATE ---------- */
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
  history() {
    try {
      const v = localStorage.getItem(LS.hist);
      return v ? JSON.parse(v) : [];
    } catch (e) { return []; }
  },
  saveHistory(h) { this.set(LS.hist, JSON.stringify(h)); }
};

/* ---------- APPLICATION API KEY (INHERITED DIRECTLY) ---------- */
function getActiveAppApiKey() {
  try {
    if (window.parent && typeof window.parent.getActiveApiKey === 'function') {
      const k = window.parent.getActiveApiKey();
      if (k) return k;
    }
  } catch (e) {}

  try {
    const raw = localStorage.getItem('becreator_v1');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.apiKey) return parsed.apiKey;
    }
  } catch (e) {}

  return '';
}

/* ---------- NAVIGATION ---------- */
function goBack() {
  if (window.parent && typeof window.parent.closeMusicDirectionApp === 'function') {
    window.parent.closeMusicDirectionApp();
  } else {
    window.location.href = '../../index.html?tab=utils';
  }
}

/* ---------- GENRE PICKER ---------- */
function pickGenre(genre, el) {
  currentGenre = genre;
  document.querySelectorAll('.genre-card').forEach(c => c.classList.remove('selected'));
  if (el) el.classList.add('selected');

  const area = $('story');
  if (genre.includes('Rap')) {
    area.placeholder = 'e.g. Write about the late-night studio hustle, overcoming haters, hunger for success, and punchy 808 flow...';
  } else if (genre.includes('Love')) {
    area.placeholder = 'e.g. A couple sitting by a rainy cafe window, remembering the moment they first met. Tender, unspoken devotion...';
  } else if (genre.includes('Hard')) {
    area.placeholder = 'e.g. Breaking through mental barriers at the gym, turning pain into armor, unstoppable rage and adrenaline...';
  } else if (genre.includes('Sad')) {
    area.placeholder = 'e.g. An empty apartment at 3 AM, deleting old pictures, crying strings, and the painful silence after goodbye...';
  } else if (genre.includes('Devotional')) {
    area.placeholder = 'e.g. A bhakt praying to Hanuman Ji or Shiv Mahadev with deep surrender, asking for strength in tough times...';
  } else if (genre.includes('Soft')) {
    area.placeholder = 'e.g. Peaceful late-night thoughts, driving through quiet city lights, warm vinyl crackle and soothing vocals...';
  } else {
    area.placeholder = 'Describe your song idea, emotional premise, or story here...';
  }
}

function loadRandomPromptIdea() {
  const pick = PROMPT_IDEAS[Math.floor(Math.random() * PROMPT_IDEAS.length)];
  currentGenre = pick.genre;

  document.querySelectorAll('.genre-card').forEach(c => {
    const name = c.querySelector('.name')?.textContent || '';
    if (pick.genre.toLowerCase().includes(name.toLowerCase().split(' ')[0])) {
      c.classList.add('selected');
    } else {
      c.classList.remove('selected');
    }
  });

  $('story').value = pick.story;
  if ($('must')) $('must').value = pick.must;

  const st = $('statusBar');
  st.textContent = `✨ Loaded "${pick.genre}" idea!`;
  setTimeout(() => st.textContent = '', 2500);
}

/* ---------- PROMPT BUILDER ---------- */
function buildGeminiPrompt(f) {
  const system = `You are a world-class Bollywood & Global Music Director, Hit Producer, Sound Designer and Master Lyricist.
You compose across ALL genres:
- Rap & Desi Hip-Hop / Drill: punchy multi-syllabic rhymes, sliding 808s, rhythmic flow switches, energetic hooks.
- Slow Love & Romantic Ballads: acoustic guitars, lush strings, tender unforgettable hooks, poetic couplets.
- Hard Phonk & Rock: aggressive distorted bass, driving cowbells, heavy raspy vocals, adrenaline builds.
- Soft Lo-Fi & Bedroom Chill: warm Rhodes piano, muted drums, breathy intimate delivery, vinyl warmth.
- Sad Virah & Heartbreak: minor key piano, crying violin/sarangi, soul-stirring hooks, deep emotional longing.
- Devotional & Bhajans: reverent bhakti bhaav, classical raags, ecstatic dhun chorus, Sanskrit/Hindi rhymes.
- Party & Punjabi Pop: live dhol beats, infectious club hooks, dance energy.

CRITICAL RULES:
- Write 100% ORIGINAL songs. Never plagiarize existing music.
- Never write singer or artist names in Suno prompts; describe the vocal timbre and delivery instead (e.g. "gritty raspy male vocal with punchy cadence", "silky breathy female vocal").
- If vocal, tempo, or language are set to 'Auto' or not specified, automatically determine the ideal vocal arrangement, BPM, and instrumentation that will make the song a viral hit.
- Return ONLY valid raw JSON with NO markdown formatting or code blocks.`;

  const user = `Create a complete, industry-standard music production package for this concept:

GENRE: ${f.genre}
STORY & CONCEPT:
"""${f.story}"""

OPTIONAL PREFERENCES:
- Vocal Setup: ${f.voice || 'Auto / Best for Genre'}
- Language Style: ${f.lang || 'Both (Devanagari + Roman)'}
- Words to Include: ${f.must || 'None'}
- Brand / Channel: ${f.chan || 'DayFlow Records'}

RETURN A SINGLE RAW JSON OBJECT with EXACTLY these keys:
{
  "song_title": "Original catchy Hindi/Hinglish/English title",
  "genre": "${f.genre}",
  "vibe_summary": "1-sentence musical and emotional vibe descriptor",
  "suno_style": "Complete Suno v3.5/v4 prompt under 900 chars (comma-separated BPM, instruments, vocal timbre, groove, dynamic build)",
  "suno_style_short": "Concise high-density style prompt for short prompt boxes",
  "suno_exclude": "Comma-separated styles and instruments to EXCLUDE",
  "suno_structure": "Section map: [Intro] -> [Verse 1] -> [Chorus] -> [Verse 2] -> [Drop/Climax] -> [Outro]",
  "hook_only": "The standalone 2-4 line viral hook / chorus that will stick in the listener's head",
  "lyrics_devanagari": "Complete lyrics in Devanagari with structural cues ([Intro], [Verse 1], [Chorus], etc.)",
  "lyrics_roman": "Complete lyrics in Romanized Hindi / Hinglish with structural cues",
  "vocal_delivery": "Clear instructions for singer/rapper: cadence, pitch, breathing, emotion",
  "prod_bpm_key": "Exact BPM (e.g. 140 BPM) · Key/Scale (e.g. D Minor) · 4/4 Time Signature",
  "prod_instruments": "Detailed list of all instruments and sound design elements",
  "prod_arrangement": "Section-by-section dynamic pacing guide",
  "prod_mixing": "Audio engineer tips: vocal EQ, compression, reverb space, sidechain",
  "thumbnail_prompt": "Ultra-detailed Midjourney/FLUX prompt for album cover art (lighting, subject, 8k, aspect ratio)",
  "thumbnail_negative": "Negative prompt for cover art (text, watermark, blurry, deformed)",
  "thumbnail_text": "Cover art title typography layout suggestion",
  "yt_titles": ["High CTR Title 1", "Curiosity Title 2", "Emotional / SEO Title 3"],
  "yt_description": "Full YouTube description with timestamps placeholder, lyrics excerpt, credits for ${f.chan || 'DayFlow'}, hashtags",
  "yt_tags": "Comma-separated SEO tags for YouTube Studio",
  "pinned_comment": "Engaging pinned comment to drive viewer comments",
  "reel_caption": "Ready-to-post Instagram / YouTube Shorts caption with viral hook quote and hashtags"
}`;

  return { system, user };
}

/* ---------- GEMINI API CALL ---------- */
async function callGemini(f) {
  const activeKey = getActiveAppApiKey();

  if (!activeKey) {
    return generateDemoResponse(f);
  }

  const model = 'gemini-2.5-flash';
  const { system, user } = buildGeminiPrompt(f);

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(activeKey)}`;

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: system }] },
      contents: [{ role: 'user', parts: [{ text: user }] }],
      generationConfig: {
        temperature: 0.85,
        responseMimeType: 'application/json'
      }
    })
  });

  if (!res.ok) {
    let errText = `API Error ${res.status}: ${res.statusText}`;
    try {
      const errJson = await res.json();
      if (errJson?.error?.message) errText = errJson.error.message;
    } catch (e) {}
    throw new Error(errText);
  }

  const data = await res.json();
  const rawText = (data.candidates?.[0]?.content?.parts || []).map(p => p.text || '').join('');
  if (!rawText) throw new Error('Gemini returned an empty response. Please try again.');

  const cleaned = rawText.replace(/^```json/i, '').replace(/```$/i, '').trim();
  return JSON.parse(cleaned);
}

/* ---------- DEMO MODE FALLBACK ---------- */
function generateDemoResponse(f) {
  const isRap = f.genre.includes('Rap');
  const isLove = f.genre.includes('Love');

  return {
    song_title: `Demo Track: ${f.genre}`,
    genre: f.genre,
    vibe_summary: `Deep emotional ${f.genre} production directed by SongCraft`,
    suno_style: `${f.genre}, emotional dynamic build, ${isRap ? '140 BPM drill, punchy 808' : '72 BPM acoustic guitar, soulful vocal'}, crisp mix, award-winning master`,
    suno_style_short: `${f.genre}, soulful, melodic`,
    suno_exclude: isRap ? 'country, acoustic guitar, soft whisper, cheesy pop' : 'harsh autotune, heavy screaming, EDM drop',
    suno_structure: '[Intro] -> [Verse 1] -> [Pre-Chorus] -> [Chorus Hook] -> [Verse 2] -> [Drop / Climax] -> [Outro]',
    hook_only: isRap 
      ? 'Galiyon se nikle toh socha na tha rukna,\nKismat ke aage ab seekha nahi jhukna!\nRaaton ka pasina ye ban gaya nishaan,\nSun le zamana ab apna hai aasmaan!'
      : 'Tere bina jeena jaise khoya sa safar,\nTu jo mila toh mil gayi har ek nazar.\nBaarish ki boondon mein teri hi sada,\nTu hi meri aadat, tu hi dua!',
    lyrics_devanagari: `[Intro - Build]\n(Atmospheric soundscapes swelling...)\n\n[Verse 1]\n${f.story.slice(0, 150)}...\n\n[Chorus - Massive Hook]\nDil ki sadayein sun le tu aaj,\nTere hi dam se hai mera raaj!\n\n[Outro]\nKhamoshi mein bhi tera hi naam...`,
    lyrics_roman: `[Intro - Build]\n(Atmospheric soundscapes swelling...)\n\n[Verse 1]\n${f.story.slice(0, 150)}...\n\n[Chorus - Hook]\nDil ki sadayein sun le tu aaj,\nTere hi dam se hai mera raaj!\n\n[Outro]\nKhamoshi mein bhi tera hi naam...`,
    vocal_delivery: isLove 
      ? 'Start with intimate breathy acoustic vocal, then expand into warm chest voice on the chorus.'
      : 'Crisp aggressive cadence, accent the end of every bar, dynamic breath control on fast triplets.',
    prod_bpm_key: isRap ? '140 BPM · D Minor · 4/4' : '72 BPM · C Major · 4/4',
    prod_instruments: isRap 
      ? '808 Sub-bass, crisp trap snares, layered hi-hat rolls, dark violin strings, brass accents' 
      : 'Warm nylon acoustic guitar, soft grand piano, ambient cello pads, subtle rimshot percussion',
    prod_arrangement: 'Atmospheric intro (8 bars) -> Verse groove (16 bars) -> Pre-chorus rise (8 bars) -> Chorus explosion (16 bars) -> Outro fade',
    prod_mixing: 'Dip 300Hz on vocals for clarity, sidechain kick to 808 sub, wide stereo reverb on background harmonies',
    thumbnail_prompt: `Cinematic album cover for ${f.genre}, subject inspired by "${f.story.slice(0, 50)}", moody volumetric lighting, photorealistic 8k, --ar 1:1`,
    thumbnail_negative: 'blurry, text, watermark, bad anatomy, cartoon, oversaturated, extra limbs',
    thumbnail_text: 'Bold minimalist sans-serif typography centered with subtitle',
    yt_titles: [
      `${f.genre} Official Audio | ${f.chan || 'DayFlow'}`,
      `When Pain Turns Into Music — ${f.chan || 'DayFlow'}`,
      `${f.story.slice(0, 35)}... (Official Release)`
    ],
    yt_description: `Official Release: "${f.story.slice(0, 40)}"\n\nStream on all platforms.\nProduced by ${f.chan || 'DayFlow'}\n\nTimestamps:\n0:00 Intro\n0:30 Verse 1\n1:15 Hook\n\n#Music #SongCraft #DayFlow`,
    yt_tags: `${f.genre}, music, release, suno prompt, dayflow, original song`,
    pinned_comment: 'Which line hit your soul the hardest? Tell us in the comments! 👇🔥',
    reel_caption: `Listen to this vibe: "${f.story.slice(0, 50)}..." 🎧 Tag someone who needs this! #newmusic #viralhook`
  };
}

/* ---------- CLIPBOARD HELPER ---------- */
async function copyToClipboard(text, btn) {
  try {
    await navigator.clipboard.writeText(text);
  } catch (err) {
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
  }

  if (btn) {
    const orig = btn.innerHTML;
    btn.classList.add('copied');
    btn.innerHTML = '✓ Copied';
    setTimeout(() => {
      btn.classList.remove('copied');
      btn.innerHTML = orig;
    }, 1500);
  }
}

/* ---------- RENDER RESULT HUBS ---------- */
let currentGeneratedData = null;

function renderPackage(data) {
  currentGeneratedData = data;
  $('output-view').classList.remove('hide');
  $('resSongTitle').textContent = data.song_title || 'Untitled Masterpiece';
  $('resSongVibe').textContent = `🎵 ${data.genre || ''} · ${data.vibe_summary || ''}`;

  const container = $('resultContent');
  container.innerHTML = '';

  // 1. SUNO / AI PROMPTS HUB
  const sunoHub = document.createElement('div');
  sunoHub.className = 'hub-card';
  sunoHub.dataset.hub = 'suno';
  sunoHub.innerHTML = `
    <div class="hub-head">
      <div class="hub-title">🎛️ Suno & Udio AI Prompts Hub</div>
      <button class="copy-btn" onclick="copySunoBundle(this)">📋 Copy All AI Prompts</button>
    </div>
    <div class="hub-body">
      <div class="sub-card">
        <div class="sub-head">
          <div class="sub-title"><span>🔊</span> Style of Music Prompt (Suno v3.5 / v4 & Udio)</div>
          <button class="copy-btn" onclick="copyToClipboard(currentGeneratedData.suno_style, this)">Copy Style</button>
        </div>
        <div class="sub-content code-view">${escapeHtml(data.suno_style)}</div>
      </div>

      <div class="sub-card">
        <div class="sub-head">
          <div class="sub-title"><span>⚡</span> Short Style Prompt (For Character-limited boxes)</div>
          <button class="copy-btn" onclick="copyToClipboard(currentGeneratedData.suno_style_short, this)">Copy Short</button>
        </div>
        <div class="sub-content code-view">${escapeHtml(data.suno_style_short)}</div>
      </div>

      <div class="sub-card">
        <div class="sub-head">
          <div class="sub-title"><span>🚫</span> Exclude Styles (Negative Prompt)</div>
          <button class="copy-btn" onclick="copyToClipboard(currentGeneratedData.suno_exclude, this)">Copy Exclude</button>
        </div>
        <div class="sub-content code-view">${escapeHtml(data.suno_exclude)}</div>
      </div>

      <div class="sub-card">
        <div class="sub-head">
          <div class="sub-title"><span>🗺️</span> Recommended Song Structure Map</div>
          <button class="copy-btn" onclick="copyToClipboard(currentGeneratedData.suno_structure, this)">Copy Map</button>
        </div>
        <div class="sub-content">${escapeHtml(data.suno_structure)}</div>
      </div>
    </div>
  `;
  container.appendChild(sunoHub);

  // 2. LYRICS & HOOK HUB
  const lyricsHub = document.createElement('div');
  lyricsHub.className = 'hub-card';
  lyricsHub.dataset.hub = 'lyrics';
  lyricsHub.innerHTML = `
    <div class="hub-head">
      <div class="hub-title">📝 Lyrics & Vocal Performance Suite</div>
      <button class="copy-btn" onclick="copyLyricsBundle(this)">📋 Copy Complete Lyrics</button>
    </div>
    <div class="hub-body">
      <!-- VIRAL HOOK HIGHLIGHT -->
      <div class="hook-highlight">
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <div style="font-size:12px; font-weight:700; color:#F59E0B; text-transform:uppercase; letter-spacing:0.5px;">🔥 Viral Hook / Catchy Chorus Only (Reels / TikTok)</div>
          <button class="copy-btn" onclick="copyToClipboard(currentGeneratedData.hook_only, this)">Copy Hook</button>
        </div>
        <div class="hook-text">${escapeHtml(data.hook_only)}</div>
      </div>

      ${data.lyrics_devanagari ? `
      <div class="sub-card">
        <div class="sub-head">
          <div class="sub-title"><span>🇮🇳</span> Lyrics (Devanagari with Production Cues)</div>
          <button class="copy-btn" onclick="copyToClipboard(currentGeneratedData.lyrics_devanagari, this)">Copy Devanagari</button>
        </div>
        <div class="sub-content lyrics-devanagari">${escapeHtml(data.lyrics_devanagari)}</div>
      </div>` : ''}

      ${data.lyrics_roman ? `
      <div class="sub-card">
        <div class="sub-head">
          <div class="sub-title"><span>🔤</span> Lyrics (Romanized / Hinglish for AI & International Singing)</div>
          <button class="copy-btn" onclick="copyToClipboard(currentGeneratedData.lyrics_roman, this)">Copy Roman</button>
        </div>
        <div class="sub-content">${escapeHtml(data.lyrics_roman)}</div>
      </div>` : ''}

      <div class="sub-card">
        <div class="sub-head">
          <div class="sub-title"><span>🎙️</span> Vocal Cadence & Delivery Direction</div>
          <button class="copy-btn" onclick="copyToClipboard(currentGeneratedData.vocal_delivery, this)">Copy Vocal Cues</button>
        </div>
        <div class="sub-content">${escapeHtml(data.vocal_delivery)}</div>
      </div>
    </div>
  `;
  container.appendChild(lyricsHub);

  // 3. DAW & PRODUCTION HUB
  const prodHub = document.createElement('div');
  prodHub.className = 'hub-card';
  prodHub.dataset.hub = 'production';
  prodHub.innerHTML = `
    <div class="hub-head">
      <div class="hub-title">🎹 Beatmaker, DAW & Music Director Suite</div>
      <button class="copy-btn" onclick="copyProdBundle(this)">📋 Copy DAW Notes</button>
    </div>
    <div class="hub-body">
      <div class="sub-card">
        <div class="sub-head">
          <div class="sub-title"><span>⏱️</span> BPM, Key Scale & Time Signature</div>
          <button class="copy-btn" onclick="copyToClipboard(currentGeneratedData.prod_bpm_key, this)">Copy BPM & Key</button>
        </div>
        <div class="sub-content" style="font-weight:700; color:#A7F3D0;">${escapeHtml(data.prod_bpm_key)}</div>
      </div>

      <div class="sub-card">
        <div class="sub-head">
          <div class="sub-title"><span>🎸</span> Instrumentation & Sound Palette</div>
          <button class="copy-btn" onclick="copyToClipboard(currentGeneratedData.prod_instruments, this)">Copy Instruments</button>
        </div>
        <div class="sub-content">${escapeHtml(data.prod_instruments)}</div>
      </div>

      <div class="sub-card">
        <div class="sub-head">
          <div class="sub-title"><span>📈</span> Dynamic Arrangement Guide</div>
          <button class="copy-btn" onclick="copyToClipboard(currentGeneratedData.prod_arrangement, this)">Copy Arrangement</button>
        </div>
        <div class="sub-content">${escapeHtml(data.prod_arrangement)}</div>
      </div>

      <div class="sub-card">
        <div class="sub-head">
          <div class="sub-title"><span>🎚️</span> Producer Mixing & FX Chain</div>
          <button class="copy-btn" onclick="copyToClipboard(currentGeneratedData.prod_mixing, this)">Copy Mix Notes</button>
        </div>
        <div class="sub-content">${escapeHtml(data.prod_mixing)}</div>
      </div>
    </div>
  `;
  container.appendChild(prodHub);

  // 4. COVER ARTWORK HUB
  const artHub = document.createElement('div');
  artHub.className = 'hub-card';
  artHub.dataset.hub = 'artwork';
  artHub.innerHTML = `
    <div class="hub-head">
      <div class="hub-title">🎨 Album Cover Art Prompts (Midjourney / FLUX)</div>
      <button class="copy-btn" onclick="copyArtBundle(this)">📋 Copy Art Suite</button>
    </div>
    <div class="hub-body">
      <div class="sub-card">
        <div class="sub-head">
          <div class="sub-title"><span>🖼️</span> Main Cover Art Image Prompt</div>
          <button class="copy-btn" onclick="copyToClipboard(currentGeneratedData.thumbnail_prompt, this)">Copy Prompt</button>
        </div>
        <div class="sub-content code-view">${escapeHtml(data.thumbnail_prompt)}</div>
      </div>

      <div class="sub-card">
        <div class="sub-head">
          <div class="sub-title"><span>🚫</span> Artwork Negative Prompt</div>
          <button class="copy-btn" onclick="copyToClipboard(currentGeneratedData.thumbnail_negative, this)">Copy Negative</button>
        </div>
        <div class="sub-content code-view">${escapeHtml(data.thumbnail_negative)}</div>
      </div>

      <div class="sub-card">
        <div class="sub-head">
          <div class="sub-title"><span>✍️</span> Typography & Cover Title Layout</div>
          <button class="copy-btn" onclick="copyToClipboard(currentGeneratedData.thumbnail_text, this)">Copy Layout</button>
        </div>
        <div class="sub-content">${escapeHtml(data.thumbnail_text)}</div>
      </div>
    </div>
  `;
  container.appendChild(artHub);

  // 5. RELEASE & YOUTUBE HUB
  const releaseHub = document.createElement('div');
  releaseHub.className = 'hub-card';
  releaseHub.dataset.hub = 'release';
  releaseHub.innerHTML = `
    <div class="hub-head">
      <div class="hub-title">🚀 YouTube, Spotify & Social Release Suite</div>
      <button class="copy-btn" onclick="copyReleaseBundle(this)">📋 Copy Release Suite</button>
    </div>
    <div class="hub-body">
      <div class="sub-card">
        <div class="sub-head">
          <div class="sub-title"><span>🏷️</span> 3 High-CTR YouTube / Streaming Titles</div>
        </div>
        <div class="sub-content">
          <div class="titles-list">
            ${(data.yt_titles || []).map((t, i) => `
              <div class="title-row">
                <span><b>${i + 1}.</b> ${escapeHtml(t)}</span>
                <button class="copy-btn" onclick="copyToClipboard('${escapeJs(t)}', this)">Copy Title</button>
              </div>
            `).join('')}
          </div>
        </div>
      </div>

      <div class="sub-card">
        <div class="sub-head">
          <div class="sub-title"><span>📄</span> Complete YouTube SEO Description</div>
          <button class="copy-btn" onclick="copyToClipboard(currentGeneratedData.yt_description, this)">Copy Description</button>
        </div>
        <div class="sub-content">${escapeHtml(data.yt_description)}</div>
      </div>

      <div class="sub-card">
        <div class="sub-head">
          <div class="sub-title"><span>🏷️</span> YouTube Studio Tags (Comma-separated)</div>
          <button class="copy-btn" onclick="copyToClipboard(currentGeneratedData.yt_tags, this)">Copy Tags</button>
        </div>
        <div class="sub-content code-view">${escapeHtml(data.yt_tags)}</div>
      </div>

      <div class="sub-card">
        <div class="sub-head">
          <div class="sub-title"><span>📌</span> Pinned Engagement Comment</div>
          <button class="copy-btn" onclick="copyToClipboard(currentGeneratedData.pinned_comment, this)">Copy Comment</button>
        </div>
        <div class="sub-content">${escapeHtml(data.pinned_comment)}</div>
      </div>

      <div class="sub-card">
        <div class="sub-head">
          <div class="sub-title"><span>📱</span> Instagram Reels / YouTube Shorts Caption</div>
          <button class="copy-btn" onclick="copyToClipboard(currentGeneratedData.reel_caption, this)">Copy Caption</button>
        </div>
        <div class="sub-content">${escapeHtml(data.reel_caption)}</div>
      </div>
    </div>
  `;
  container.appendChild(releaseHub);

  window.scrollTo({ top: $('output-view').offsetTop - 70, behavior: 'smooth' });
}

/* ---------- FILTER HUBS ---------- */
function filterHub(type, btn) {
  document.querySelectorAll('.hub-pill').forEach(p => p.classList.remove('active'));
  btn.classList.add('active');

  const cards = document.querySelectorAll('.hub-card');
  cards.forEach(card => {
    if (type === 'all' || card.dataset.hub === type) {
      card.style.display = 'block';
    } else {
      card.style.display = 'none';
    }
  });
}

/* ---------- BUNDLE COPY HELPERS ---------- */
function copySunoBundle(btn) {
  if (!currentGeneratedData) return;
  const d = currentGeneratedData;
  copyToClipboard(`=== SUNO / UDIO AI PROMPTS ===\nSTYLE PROMPT:\n${d.suno_style}\n\nSHORT STYLE:\n${d.suno_style_short}\n\nEXCLUDE:\n${d.suno_exclude}\n\nSTRUCTURE:\n${d.suno_structure}`, btn);
}

function copyLyricsBundle(btn) {
  if (!currentGeneratedData) return;
  const d = currentGeneratedData;
  copyToClipboard(`=== VIRAL HOOK ===\n${d.hook_only}\n\n=== DEVANAGARI LYRICS ===\n${d.lyrics_devanagari || 'N/A'}\n\n=== ROMAN HINDI / ENGLISH LYRICS ===\n${d.lyrics_roman || 'N/A'}\n\n=== VOCAL DELIVERY GUIDE ===\n${d.vocal_delivery || 'N/A'}`, btn);
}

function copyProdBundle(btn) {
  if (!currentGeneratedData) return;
  const d = currentGeneratedData;
  copyToClipboard(`=== PRODUCTION & DAW NOTES ===\nBPM & KEY: ${d.prod_bpm_key}\n\nINSTRUMENTS:\n${d.prod_instruments}\n\nARRANGEMENT:\n${d.prod_arrangement}\n\nMIXING & FX:\n${d.prod_mixing}`, btn);
}

function copyArtBundle(btn) {
  if (!currentGeneratedData) return;
  const d = currentGeneratedData;
  copyToClipboard(`=== COVER ARTWORK SUITE ===\nMIDJOURNEY / FLUX PROMPT:\n${d.thumbnail_prompt}\n\nNEGATIVE PROMPT:\n${d.thumbnail_negative}\n\nTYPOGRAPHY & TITLE:\n${d.thumbnail_text}`, btn);
}

function copyReleaseBundle(btn) {
  if (!currentGeneratedData) return;
  const d = currentGeneratedData;
  copyToClipboard(`=== RELEASE SUITE ===\nTITLES:\n${(d.yt_titles || []).map((t, i) => `${i + 1}. ${t}`).join('\n')}\n\nDESCRIPTION:\n${d.yt_description}\n\nTAGS:\n${d.yt_tags}\n\nPINNED COMMENT:\n${d.pinned_comment}\n\nREELS CAPTION:\n${d.reel_caption}`, btn);
}

function copyEntireBundle() {
  if (!currentGeneratedData) return;
  const d = currentGeneratedData;
  const full = `# ${d.song_title}\nGenre: ${d.genre} | Vibe: ${d.vibe_summary}\n\n## 🎛️ Suno AI Style Prompt\n${d.suno_style}\n\n### Exclude Tags\n${d.suno_exclude}\n\n## 🔥 Viral Hook\n${d.hook_only}\n\n## 📝 Lyrics (Devanagari)\n${d.lyrics_devanagari}\n\n## 📝 Lyrics (Romanized)\n${d.lyrics_roman}\n\n## 🎙️ Vocal Delivery\n${d.vocal_delivery}\n\n## 🎹 DAW & Production\n- BPM & Key: ${d.prod_bpm_key}\n- Instruments: ${d.prod_instruments}\n- Arrangement: ${d.prod_arrangement}\n- Mixing Notes: ${d.prod_mixing}\n\n## 🎨 Cover Art Prompt\n${d.thumbnail_prompt}\nNegative: ${d.thumbnail_negative}\n\n## 🚀 YouTube Release Package\nTitles:\n${(d.yt_titles || []).map((t, i) => `${i + 1}. ${t}`).join('\n')}\n\nDescription:\n${d.yt_description}\n\nTags:\n${d.yt_tags}\n\nPinned Comment:\n${d.pinned_comment}`;

  copyToClipboard(full, $('btnCopyAll'));
}

/* ---------- GENERATE HANDLER ---------- */
async function generateSongPackage() {
  const form = {
    genre: currentGenre,
    story: $('story').value.trim(),
    voice: $('voice') ? $('voice').value : 'Auto / Best for Genre',
    lang: $('lang') ? $('lang').value : 'Both (Devanagari + Roman Hindi)',
    must: $('must') ? $('must').value.trim() : '',
    chan: $('chan') ? $('chan').value.trim() : 'DayFlow Records'
  };

  const st = $('statusBar');
  const btn = $('btnGenerate');

  if (form.story.length < 10) {
    st.className = 'status-bar error';
    st.textContent = '⚠️ Please describe your song idea or story in a bit more detail (minimum 10 characters).';
    $('story').focus();
    return;
  }

  btn.disabled = true;
  btn.innerHTML = `<span class="spinner"></span> <span>Composing & Directing Song... (20-30s)</span>`;
  st.className = 'status-bar';
  st.textContent = 'Composing lyrics, viral hook, Suno prompts, DAW notes and release SEO...';

  try {
    const result = await callGemini(form);
    renderPackage(result);
    addToHistory(form, result);
    st.textContent = '✅ Production package ready and saved to history!';
  } catch (err) {
    st.className = 'status-bar error';
    st.textContent = '❌ Error: ' + err.message;
  } finally {
    btn.disabled = false;
    btn.innerHTML = '<span>🚀 Direct & Generate Complete Song Package</span>';
  }
}

/* ---------- HISTORY MANAGEMENT ---------- */
function addToHistory(form, result) {
  const h = store.history();
  h.unshift({ id: Date.now(), at: new Date().toISOString(), form, result });
  store.saveHistory(h.slice(0, 150));
  updateHistoryCountBadge();
}

function updateHistoryCountBadge() {
  const count = store.history().length;
  $('histCount').textContent = count ? `(${count})` : '';
}

function renderHistory() {
  const q = ($('histSearch').value || '').toLowerCase().trim();
  const list = $('histList');
  list.innerHTML = '';

  const items = store.history().filter(item => {
    const str = `${item.result?.song_title} ${item.form?.genre} ${item.form?.story}`.toLowerCase();
    return str.includes(q);
  });

  if (!items.length) {
    list.innerHTML = `<p style="color:var(--text-muted); padding:20px; text-align:center;">No songs found. Create your first song above!</p>`;
    return;
  }

  items.forEach(item => {
    const el = document.createElement('div');
    el.className = 'hist-item';
    const dateFormatted = new Date(item.at).toLocaleDateString(undefined, {
      month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
    });

    el.innerHTML = `
      <div class="hist-info">
        <b>${escapeHtml(item.result?.song_title || 'Untitled Song')}</b>
        <small>${escapeHtml(item.form?.genre || '')} · ${dateFormatted}</small>
      </div>
      <div style="display:flex; gap:8px;">
        <button class="btn-secondary" onclick="openHistoryItem(${item.id})">📂 Open</button>
        <button class="btn-secondary" style="color:var(--accent-red);" onclick="deleteHistoryItem(${item.id})">🗑️</button>
      </div>
    `;
    list.appendChild(el);
  });
}

function openHistoryItem(id) {
  const item = store.history().find(x => x.id === id);
  if (!item) return;

  if (item.form?.genre) {
    document.querySelectorAll('.genre-card').forEach(c => {
      const name = c.querySelector('.name')?.textContent || '';
      if (item.form.genre.toLowerCase().includes(name.toLowerCase().split(' ')[0])) {
        pickGenre(item.form.genre, c);
      }
    });
  }

  if (item.form?.story) $('story').value = item.form.story;
  if ($('must') && item.form?.must) $('must').value = item.form.must;
  if ($('chan') && item.form?.chan) $('chan').value = item.form.chan;

  switchMainTab('new');
  renderPackage(item.result);
}

function deleteHistoryItem(id) {
  if (confirm('Delete this song from history?')) {
    const updated = store.history().filter(x => x.id !== id);
    store.saveHistory(updated);
    updateHistoryCountBadge();
    renderHistory();
  }
}

function exportHistory() {
  const data = JSON.stringify(store.history(), null, 2);
  const blob = new Blob([data], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `songcraft-history-${Date.now()}.json`;
  a.click();
  URL.revokeObjectURL(a.href);
}

function importHistory(e) {
  const file = e.target.files?.[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = evt => {
    try {
      const incoming = JSON.parse(evt.target.result);
      if (!Array.isArray(incoming)) throw new Error('Invalid JSON format');
      const existing = store.history();
      const existingIds = new Set(existing.map(x => x.id));
      const merged = [...existing, ...incoming.filter(x => x && x.id && !existingIds.has(x.id))];
      merged.sort((a, b) => b.id - a.id);
      store.saveHistory(merged.slice(0, 150));
      updateHistoryCountBadge();
      renderHistory();
      alert(`✅ Imported successfully! Total songs: ${merged.length}`);
    } catch (err) {
      alert('❌ Failed to import file: ' + err.message);
    }
  };
  reader.readAsText(file);
  e.target.value = '';
}

/* ---------- VIEW TABS ---------- */
function switchMainTab(tab) {
  $('viewNew').classList.toggle('hide', tab !== 'new');
  $('viewHist').classList.toggle('hide', tab !== 'hist');
  $('tabNew').classList.toggle('active', tab === 'new');
  $('tabHist').classList.toggle('active', tab === 'hist');

  if (tab === 'hist') renderHistory();
}

/* ---------- ESCAPE UTILITIES ---------- */
function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function escapeJs(str) {
  if (!str) return '';
  return String(str).replace(/'/g, "\\'").replace(/\n/g, ' ');
}

/* ---------- INITIALIZATION ---------- */
window.addEventListener('DOMContentLoaded', () => {
  updateHistoryCountBadge();
});
