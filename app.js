const defaultCharImg = "data:image/svg+xml;charset=UTF-8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#8b9bb4" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" style="background:rgba(255,255,255,0.05); padding: 40px;"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>');

const AppState = {
  currentStep: 0,
  seedIdea: '',
  outline: null,
  draft: '',
  characters: [],
  scenes: [],
  comicData: null,
  comicStyle: 'Manga'
};

const steps = [
  'Seed Idea',
  'Story Outline',
  'Full Draft',
  'Characters',
  'Scene Art',
  'Final Comic'
];

const mockAI = async (ms) => new Promise(resolve => setTimeout(resolve, ms));

const randomImg = (w = 800, h = 400) => `https://picsum.photos/seed/${Math.random().toString(36).substring(2, 10)}/${w}/${h}`;

const getStyleFilter = () => {
  switch(AppState.comicStyle) {
    case 'Manga': return 'grayscale(100%) contrast(150%)';
    case 'Noir': return 'grayscale(100%) sepia(30%) contrast(180%) brightness(70%)';
    case 'Watercolor': return 'saturate(150%) contrast(90%) brightness(110%) blur(0.5px)';
    case 'Western Superhero': return 'saturate(200%) contrast(120%)';
    default: return 'none';
  }
};

function renderHeader() {
  return `
    <header>
      <h1>Comic Strip Creator</h1>
      <p class="subtitle">Turn your ideas into illustrated stories</p>
    </header>
    <div class="steps">
      ${steps.map((_, i) => `<div class="step-dot ${i === AppState.currentStep ? 'active' : ''}"></div>`).join('')}
    </div>
  `;
}

function renderSeedInput() {
  const defaultSeeds = [
    "A strange locker that leads to another dimension",
    "An invisible club at school",
    "A science fair mix-up with alien tech",
    "A town that suddenly lost internet forever"
  ];
  
  return `
    <div class="glass-panel">
      <h2>Step 1: Style & Seed Idea</h2>
      
      <p style="margin: 1rem 0 0.5rem 0; color: var(--text-main); font-weight: 500;">Choose a Style:</p>
      <div class="style-selector">
        ${['Manga', 'Western Superhero', 'Noir', 'Watercolor'].map(s => 
          `<div class="style-chip ${AppState.comicStyle === s ? 'active' : ''}" onclick="setStyle('${s}')">${s}</div>`
        ).join('')}
      </div>

      <p style="margin: 1rem 0 0.5rem 0; color: var(--text-main); font-weight: 500;">Start with a simple concept. Try:</p>
      <div class="seed-prompts">
        ${defaultSeeds.map(seed => `<div class="seed-chip" onclick="setSeed('${seed}')">${seed}</div>`).join('')}
      </div>

      <textarea id="seedText" rows="3" placeholder="Or type your own idea here..." oninput="this.style.height = ''; this.style.height = this.scrollHeight + 'px'">${AppState.seedIdea}</textarea>
      
      <button id="nextBtn" onclick="generateOutline()">Generate Story Outline</button>
    </div>
  `;
}

window.setStyle = (style) => {
  AppState.comicStyle = style;
  render();
};

window.setSeed = (text) => {
  document.getElementById('seedText').value = text;
};

window.generateOutline = async () => {
  const seed = document.getElementById('seedText').value;
  if (!seed.trim()) return alert('Please enter an idea!');
  
  AppState.seedIdea = seed;
  // Reset everything downstream so it regenerates fresh
  AppState.outline = null;
  AppState.draft = '';
  AppState.characters = [];
  AppState.scenes = [];

  const btn = document.getElementById('nextBtn');
  btn.disabled = true;
  btn.innerHTML = '<span class="loader"></span> Generating...';

  await mockAI(2000);

  const outlineVariants = [
    [
      { title: "Beginning", text: `We meet our heroes in a quiet town where nothing ever happens—until '${AppState.seedIdea}' changes everything overnight.` },
      { title: "Middle", text: "Clues begin to surface. The characters dig deeper, forming unlikely alliances and stumbling into danger at every turn." },
      { title: "Climax", text: "A shocking betrayal forces the heroes into a desperate final gamble. Everything they've worked for hangs by a thread." },
      { title: "Resolution", text: "The dust settles. The world is changed, and so are the characters—wiser, stronger, and forever bonded by their ordeal." }
    ],
    [
      { title: "Beginning", text: `An ordinary day is shattered when '${AppState.seedIdea}' appears without warning. Two unlikely friends are the first to notice.` },
      { title: "Middle", text: "They investigate in secret, uncovering a hidden world beneath the surface. Each discovery raises more questions than answers." },
      { title: "Climax", text: "The truth is revealed, and it's bigger than anyone imagined. Our heroes must make an impossible choice to save what matters most." },
      { title: "Resolution", text: "Peace returns, but it's a new kind of normal. The adventure has left its mark on everyone involved." }
    ],
    [
      { title: "Beginning", text: `Rumors about '${AppState.seedIdea}' have circulated for weeks. Most people laugh them off—until the first incident is caught on camera.` },
      { title: "Middle", text: "A small group of misfits decides to investigate. They face ridicule, but press on—and uncover something extraordinary." },
      { title: "Climax", text: "Dark forces move to suppress the truth. The group is cornered, and only their wits and courage can see them through." },
      { title: "Resolution", text: "The secret is out. The world will never be the same, but our heroes have proven that curiosity and bravery can change history." }
    ]
  ];
  
  AppState.outline = outlineVariants[Math.floor(Math.random() * outlineVariants.length)];
  
  AppState.currentStep = 1;
  render();
};

function renderOutline() {
  return `
    <div class="glass-panel">
      <h2>Step 2: Chapter Outline</h2>
      <p style="margin: 1rem 0; color: var(--text-muted);">Based on: "${AppState.seedIdea}"</p>
      
      <div class="outline-chapters">
        ${AppState.outline.map((ch, i) => `
          <div class="chapter">
            <h3>${ch.title}</h3>
            <textarea style="background: rgba(0,0,0,0.3); border: 1px solid var(--panel-border); color: var(--text-main); width: 100%; padding: 0.5rem; border-radius: 4px; font-family: var(--font-family); resize: none; overflow: hidden;" rows="3" onchange="AppState.outline[${i}].text = this.value" oninput="this.style.height = ''; this.style.height = this.scrollHeight + 'px'">${ch.text}</textarea>
          </div>
        `).join('')}
      </div>
      
      <div style="display: flex; gap: 1rem;">
        <button onclick="AppState.currentStep=0; render()" style="background: transparent; border: 1px solid var(--panel-border);">Back</button>
        <button id="nextBtn" onclick="generateDraft()">Write Full Draft</button>
      </div>
    </div>
  `;
}

window.generateDraft = async () => {
  const btn = document.getElementById('nextBtn');
  btn.disabled = true;
  btn.innerHTML = '<span class="loader"></span> Drafting...';

  await mockAI(2500);
  
  const templates = [
    `The story begins with a subtle shift in the atmosphere. Based on your idea: "${AppState.seedIdea}", everything felt completely normal until the incident occurred. \n\nChapter 1 dives deep into the ordinary life of our main characters. They go about their day, completely unaware of the looming change. Shadows stretch across the town as evening approaches.\n\nSuddenly, it happens. A crackling sound echoes through the air, and a strange glow emanates from an unexpected place. The characters are drawn to it, unable to resist their curiosity. \n\nAs they investigate, they realize the world as they know it is forever altered. They must band together, discovering hidden strengths and facing their deepest fears in order to understand what comes next.\n\nTheir journey will be fraught with danger, unexpected alliances, and mysterious forces beyond their comprehension...`,
    
    `It was a day like any other, until "${AppState.seedIdea}" became a reality. \n\nThe rumors had been circulating for weeks, but our protagonist never paid them much attention. Life was simple, predictable, and safe. That illusion shattered instantly.\n\nAt first, the signs were subtle—a flicker of the lights, a cold breeze in a sealed room. But soon, the undeniable truth stood before them. \n\nWith no one else to turn to, they realize they are the only ones who can solve this mystery. Old rivalries must be put aside, and strange new powers must be mastered.\n\nThe fate of their world hangs in the balance as they take their first step into the unknown.`,
    
    `Legends spoke of such an event, but nobody believed it. But when "${AppState.seedIdea}" actually happened, the town descended into chaos. \n\nOur heroes were separated from their families when the sky changed colors. The streets were filled with confusion and panic. \n\nAmidst the turmoil, they discovered an ancient relic that seemed to pulse with the same energy that caused the disaster. It was a clue, perhaps the only one they had. \n\nWith determination in their hearts, they set out to find answers. The path ahead is dangerous, filled with adversaries who want the relic for themselves.\n\nThis is a story of courage, friendship, and the ultimate test of survival.`
  ];
  
  AppState.draft = templates[Math.floor(Math.random() * templates.length)];
  AppState.currentStep = 2;
  render();
};

function renderDraft() {
  return `
    <div class="glass-panel">
      <h2>Step 3: Story Draft</h2>
      <div class="editor-container">
        <div>
          <textarea id="draftText" rows="18" style="background: rgba(0,0,0,0.3); border: 1px solid var(--panel-border); color: var(--text-main); width: 100%; padding: 1rem; border-radius: 4px; font-family: var(--font-family); resize: none; overflow: hidden; font-size: 1.05rem; line-height: 1.5;" oninput="this.style.height = ''; this.style.height = this.scrollHeight + 'px'">${AppState.draft}</textarea>
          <div style="display: flex; gap: 1rem; margin-top: 1rem;">
            <button onclick="AppState.currentStep=1; render()" style="background: transparent; border: 1px solid var(--panel-border);">Back</button>
            <button id="extractCharsBtn" onclick="goToCharacters(this)">Extract Characters</button>
          </div>
        </div>
        <div class="ai-chat">
          <h3 style="margin-bottom: 1rem;">AI Co-Writer</h3>
          <div class="chat-messages" id="chatMsgs">
            <div class="message ai">Hi! I can help expand the climax or add more dialogue. What should we change?</div>
          </div>
          <div style="display: flex; gap: 0.5rem;">
            <input type="text" id="chatInput" placeholder="Ask for revisions..." style="margin:0;">
            <button onclick="sendChat()" style="padding: 0.5rem 1rem;">Send</button>
          </div>
        </div>
      </div>
    </div>
  `;
}

window.sendChat = async () => {
  const input = document.getElementById('chatInput');
  const msgs = document.getElementById('chatMsgs');
  if (!input.value.trim()) return;
  
  msgs.innerHTML += `<div class="message user">${input.value}</div>`;
  const val = input.value;
  input.value = '';
  msgs.scrollTop = msgs.scrollHeight;
  
  await mockAI(1500);
  msgs.innerHTML += `<div class="message ai">I've updated the draft to include your suggestion about "${val}". Let me know what you think!</div>`;
  msgs.scrollTop = msgs.scrollHeight;
  document.getElementById('draftText').value += "\n\n" + "[AI added content based on: " + val + "]";
};

window.goToCharacters = async (btn) => {
  AppState.draft = document.getElementById('draftText').value;
  AppState.characters = []; // always regenerate

  if(btn) {
    const oldText = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = '<span class="loader"></span> Extracting Characters...';
    await mockAI(2000);
    btn.disabled = false;
    btn.innerHTML = oldText;
  }

  // Dynamically pick character names/descriptions
  const heroPool = [
    { name: "Kai", desc: "A resourceful teenager with a knack for solving puzzles." },
    { name: "Luna", desc: "A fearless explorer who never backs down from a challenge." },
    { name: "Marcus", desc: "A quiet bookworm who discovers hidden courage inside." },
    { name: "Zara", desc: "A street-smart artist who sees the world differently." }
  ];
  const sidekickPool = [
    { name: "Finn", desc: "A loyal friend with a sharp sense of humor." },
    { name: "Riley", desc: "The skeptic of the group—needs proof before believing anything." },
    { name: "Jax", desc: "An excitable inventor always carrying a gadget or two." },
    { name: "Nova", desc: "A quiet observer who notices things everyone else misses." }
  ];
  const hero = heroPool[Math.floor(Math.random() * heroPool.length)];
  const sidekick = sidekickPool[Math.floor(Math.random() * sidekickPool.length)];

  AppState.characters = [
    { name: hero.name, desc: hero.desc, img: defaultCharImg },
    { name: sidekick.name, desc: sidekick.desc, img: defaultCharImg }
  ];
  
  AppState.currentStep = 3;
  render();
};

function renderCharacters() {
  return `
    <div class="glass-panel">
      <h2>Step 4: Character References</h2>
      <p style="margin: 1rem 0; color: var(--text-muted);">Consistent visual references for your cast.</p>
      
      <div class="gallery">
        ${AppState.characters.map(c => `
          <div class="gallery-item">
            <img src="${c.img}" alt="${c.name}">
            <div class="info">
              <strong>${c.name}</strong><br>
              <small style="color: var(--text-muted)">${c.desc}</small>
            </div>
          </div>
        `).join('')}
        <div class="gallery-item" style="display:flex; align-items:center; justify-content:center; cursor:pointer; background: rgba(255,255,255,0.05);" onclick="openCharacterModal()">
          <div style="text-align:center;">
            <div style="font-size:2rem; color:var(--text-muted);">+</div>
            <div style="color:var(--text-muted);">Add Character</div>
          </div>
        </div>
      </div>
      
      <div style="display: flex; gap: 1rem;">
        <button onclick="AppState.currentStep=2; render()" style="background: transparent; border: 1px solid var(--panel-border);">Back</button>
        <button onclick="goToScenes()">Generate Scene Art</button>
      </div>
    </div>
  `;
}

window.goToScenes = async () => {
  AppState.currentStep = 4;
  AppState.scenes = []; // always regenerate fresh

  const btn = event.target;
  const oldText = btn.innerHTML;
  btn.disabled = true;
  btn.innerHTML = '<span class="loader"></span> Generating Scenes...';
  await mockAI(2500);

  const charNames = AppState.characters.map(c => c.name);
  const c1 = charNames[0] || 'Hero';
  const c2 = charNames[1] || 'Friend';

  const bubblePositions = [
    "bottom: 20%; left: 10%;",
    "top: 15%; right: 10%;",
    "top: 25%; left: 35%;",
    "top: 10%; left: 10%;",
    "bottom: 25%; right: 10%;"
  ];

  const sceneSets = [
    [
      { caption: `${c1} stumbles upon something strange.`, dialogue: `${c1}: What is this?` },
      { caption: `${c2} arrives and examines the discovery.`, dialogue: `${c2}: Don't touch it!` },
      { caption: "A blinding flash of light erupts.", dialogue: "Both: WHOA!!" },
      { caption: "They find themselves in a world unlike any other.", dialogue: `${c1}: Where are we?` },
      { caption: `${c2} spots something moving in the distance.`, dialogue: `${c2}: We're not alone...` }
    ],
    [
      { caption: `${c1} receives a mysterious message.`, dialogue: `${c1}: Who sent this?` },
      { caption: `${c2} deciphers a hidden code in the message.`, dialogue: `${c2}: It's coordinates!` },
      { caption: "They follow the trail to an abandoned building.", dialogue: `${c1}: This is it.` },
      { caption: "Inside, they find a machine humming with energy.", dialogue: `${c2}: Should we activate it?` },
      { caption: "The machine roars to life, changing everything.", dialogue: `${c1}: There's no going back now.` }
    ],
    [
      { caption: "The town is eerily quiet this morning.", dialogue: `${c1}: Something feels wrong.` },
      { caption: `${c2} discovers that everyone has vanished.`, dialogue: `${c2}: Where is everyone?!` },
      { caption: "They find a glowing symbol on the ground.", dialogue: `${c1}: I've seen this before...` },
      { caption: "A portal appears before their eyes.", dialogue: "Both: No way..." },
      { caption: `${c1} and ${c2} step through together.`, dialogue: `${c2}: Whatever happens, we stick together.` }
    ]
  ];

  const chosen = sceneSets[Math.floor(Math.random() * sceneSets.length)];

  AppState.scenes = chosen.map((s, i) => ({
    id: i + 1,
    caption: s.caption,
    dialogue: s.dialogue,
    bubblePos: bubblePositions[i],
    img: randomImg(800, 500)
  }));

  btn.disabled = false;
  btn.innerHTML = oldText;
  render();
};

function renderScenes() {
  return `
    <div class="glass-panel">
      <h2>Step 5: Scene Artwork</h2>
      <p style="margin: 1rem 0; color: var(--text-muted);">Images generated based on your draft's key moments.</p>
      
      <div class="gallery">
        ${AppState.scenes.map((s, i) => `
          <div class="gallery-item" style="position:relative;">
            <div style="position:absolute; top:5px; left:5px; background:rgba(0,0,0,0.8); color:white; padding:2px 6px; border-radius:4px; font-size:0.75rem; z-index:10;">
              Panel ${i + 1}
            </div>
            <img src="${s.img}" alt="Scene" style="filter: ${getStyleFilter()}; width: 100%; height: 200px; object-fit: cover; display: block;">
            <div class="info">
              <small>${s.caption}</small>
            </div>
          </div>
        `).join('')}
        <div class="gallery-item" style="display:flex; align-items:center; justify-content:center; cursor:pointer; background: rgba(255,255,255,0.05); min-height:200px;" onclick="openSceneModal()">
          <div style="text-align:center;">
            <div style="font-size:2rem; color:var(--text-muted);">+</div>
            <div style="color:var(--text-muted);">Add Scene</div>
          </div>
        </div>
      </div>
      
      <div style="display: flex; gap: 1rem;">
        <button onclick="AppState.currentStep=3; render()" style="background: transparent; border: 1px solid var(--panel-border);">Back</button>
        <button onclick="goToComic()">Create Final Comic</button>
      </div>
    </div>
  `;
}

window.goToComic = () => {
  AppState.currentStep = 5;
  render();
};

function renderComic() {
  return `
    <div class="glass-panel">
      <h2>Step 6: Final Comic Strip</h2>
      <p style="margin: 1rem 0; color: var(--text-muted);">Your story, fully illustrated in ${AppState.comicStyle} style!</p>
      
      <div class="comic-strip">
        ${AppState.scenes.map((s, i) => `
          <div class="panel ${i % 3 === 2 ? 'panel-wide' : ''}">
            <img src="${s.img}" style="position:absolute; top:0; left:0; width:100%; height:100%; object-fit:cover; z-index:0; filter: ${getStyleFilter()}; pointer-events: none;">
            ${s.dialogue ? `
            <div class="speech-bubble" contenteditable="true" style="${s.bubblePos || 'top: 20px; left: 20px;'} outline: none; z-index: 10; position: absolute;">
              ${s.dialogue}
            </div>
            ` : ''}
            ${i % 3 === 2 || i === AppState.scenes.length - 1 ? `
            <div contenteditable="true" style="position:absolute; bottom:0; width:100%; background:rgba(0,0,0,0.8); color:white; padding:10px; font-size:0.9rem; outline: none; z-index: 10;">
              ${s.caption}
            </div>
            ` : ''}
          </div>
        `).join('')}
      </div>
      
      <div style="display: flex; gap: 1rem; margin-top: 2rem;">
        <button onclick="AppState.currentStep=4; render()" style="background: transparent; border: 1px solid var(--panel-border);">Back</button>
        <button onclick="alert('Saving and publishing feature coming soon!')">Publish Story</button>
        <button onclick="resetApp()" style="background: var(--success-color);">🎨 Create New Comic</button>
      </div>
    </div>
  `;
}

let modalHTML = '';

window.openCharacterModal = () => {
  modalHTML = `
    <div class="modal-overlay" id="customModal">
      <div class="modal-content">
        <h3>Create New Character</h3>
        <input type="text" id="charName" placeholder="Character Name">
        <div style="display:flex; justify-content:space-between; margin-top:1rem; margin-bottom:0.5rem;">
          <label>Description</label>
          <button style="padding:0.2rem 0.5rem; font-size:0.8rem;" onclick="aiAssistDesc('charDesc')">✨ AI Assist</button>
        </div>
        <textarea id="charDesc" rows="3" placeholder="Describe their appearance..." oninput="this.style.height = ''; this.style.height = this.scrollHeight + 'px'"></textarea>
        
        <div class="modal-actions">
          <button class="btn-secondary" onclick="closeModal()">Cancel</button>
          <button onclick="saveCharacter()">Save Character</button>
        </div>
      </div>
    </div>
  `;
  render();
};

window.openSceneModal = () => {
  modalHTML = `
    <div class="modal-overlay" id="customModal">
      <div class="modal-content">
        <h3>Add New Scene</h3>
        <div style="display:flex; justify-content:space-between; margin-bottom:0.5rem;">
          <label>Scene Action / Caption</label>
          <button style="padding:0.2rem 0.5rem; font-size:0.8rem;" onclick="aiAssistDesc('sceneCaption')">✨ AI Assist</button>
        </div>
        <textarea id="sceneCaption" rows="3" placeholder="What happens in this scene?" oninput="this.style.height = ''; this.style.height = this.scrollHeight + 'px'"></textarea>
        
        <div style="margin-top:1rem; display:flex; gap:1rem;">
          <button style="flex:1" onclick="generateImage('scene')">✨ AI Generate Image</button>
          <div style="flex:1; position:relative;">
            <button style="width:100%" class="btn-secondary">Upload Image</button>
            <input type="file" onchange="handleFileUpload(event, 'scene')" style="position:absolute; top:0; left:0; width:100%; height:100%; opacity:0; cursor:pointer;">
          </div>
        </div>
        
        <div class="modal-actions">
          <button class="btn-secondary" onclick="closeModal()">Cancel</button>
          <button onclick="saveScene()">Save Scene</button>
        </div>
      </div>
    </div>
  `;
  render();
};

let tempImg = '';

window.aiAssistDesc = async (elementId) => {
  const el = document.getElementById(elementId);
  el.value = "Generating AI suggestion...";
  await mockAI(1000);
  el.value = elementId === 'charDesc' 
    ? "A mysterious figure wearing a dark cloak, with glowing red eyes and a mischievous smile."
    : "A sudden explosion of neon light illuminates the dark alleyway, revealing a hidden door.";
};

window.generateImage = async (type) => {
  await mockAI(1500);
  tempImg = randomImg(800, 500);
  alert("AI Image generated successfully!");
};

window.handleFileUpload = (e, type) => {
  const file = e.target.files[0];
  if (file) {
    tempImg = URL.createObjectURL(file);
    alert("Image uploaded!");
  }
};

window.saveCharacter = () => {
  const name = document.getElementById('charName').value || "Unknown";
  const desc = document.getElementById('charDesc').value;
  AppState.characters.push({ name, desc, img: defaultCharImg });
  closeModal();
};

window.saveScene = () => {
  const caption = document.getElementById('sceneCaption').value || "A new scene";
  AppState.scenes.push({ id: AppState.scenes.length + 1, caption, dialogue: "Type dialogue here...", bubblePos: "top: 20px; left: 20px;", img: tempImg || randomImg(800, 500) });
  closeModal();
};

window.closeModal = () => {
  modalHTML = '';
  tempImg = '';
  render();
};

window.resetApp = () => {
  AppState.currentStep = 0;
  AppState.seedIdea = '';
  AppState.outline = null;
  AppState.draft = '';
  AppState.characters = [];
  AppState.scenes = [];
  AppState.comicData = null;
  render();
};

function render() {
  const app = document.getElementById('app');
  let content = '';
  
  switch(AppState.currentStep) {
    case 0: content = renderSeedInput(); break;
    case 1: content = renderOutline(); break;
    case 2: content = renderDraft(); break;
    case 3: content = renderCharacters(); break;
    case 4: content = renderScenes(); break;
    case 5: content = renderComic(); break;
  }
  
  app.innerHTML = renderHeader() + content + modalHTML;
}

// Initial render
render();
