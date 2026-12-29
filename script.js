const emojiOptions = ['😀', '😎', '🚀', '💻', '🎨', '🌟', '🔥', '👨‍💻', '👩‍💻', '🌈', '❤️'];
let selectedEmoji = emojiOptions[0];
let emojis = [];
let likedIds = new Set();

// DOM Elements
const emojiContainer = document.getElementById('emojiContainer');
const emojiToggle = document.getElementById('emojiToggle');
const emojiPanel = document.getElementById('emojiPanel');
const emojiOptionsContainer = document.getElementById('emojiOptions');
const addEmojiBtn = document.getElementById('addEmojiBtn');
const addEmojiText = document.getElementById('addEmojiText');
const clearEmojisBtn = document.getElementById('clearEmojisBtn');
const featuredContainer = document.getElementById('featuredContainer');
const projectsContainer = document.getElementById('projectsContainer');
const projectTemplate = document.getElementById('projectTemplate');
const themeToggle = document.getElementById('themeToggle');
const motionToggle = document.getElementById('motionToggle');

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const illustrations = [];

// Initialize
function init() {
  loadLikes();
  renderProjects();
  loadEmojis();
  emojis.forEach(renderEmoji);
  setupEmojiSelector();
  themeToggle.addEventListener('click', toggleTheme);
  updateMotionToggle();
  motionToggle.addEventListener('click', toggleMotion);
  reducedMotion.addEventListener('change', updateIllustrations);
  endHeroEntrance();
}

// Storage Functions
function readStorage(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    // Storage is blocked: same as having nothing saved.
    return null;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Storage is blocked or full: the change still lasts until the page is closed.
  }
}

function readList(key) {
  try {
    const list = JSON.parse(readStorage(key));
    return Array.isArray(list) ? list : [];
  } catch {
    // Corrupt value: ignore it, the next save replaces it.
    return [];
  }
}

// Theme Functions (the saved theme is applied in index.html, before first paint)
function toggleTheme() {
  const currentTheme = document.documentElement.getAttribute('data-theme');
  const newTheme = currentTheme === 'light' ? 'dark' : 'light';

  document.documentElement.setAttribute('data-theme', newTheme);
  writeStorage('welcome.theme', newTheme);
}

// Motion Functions (the saved choice is applied in index.html; styles.css stops the emojis)
function isPaused() {
  return document.documentElement.getAttribute('data-motion') === 'paused';
}

function toggleMotion() {
  const newMotion = isPaused() ? 'playing' : 'paused';

  document.documentElement.setAttribute('data-motion', newMotion);
  writeStorage('welcome.motion', newMotion);
  updateMotionToggle();
  updateIllustrations();
}

function updateMotionToggle() {
  motionToggle.setAttribute('aria-pressed', isPaused());
}

// Runs once the still image has loaded, so images far below don't download anything early.
function setupIllustration(image, movingUrl) {
  // Keeping both files loaded lets the image swap without a blank moment.
  const still = new Image();
  still.src = image.src;
  const illustration = { image, still, moving: new Image(), movingUrl };
  illustrations.push(illustration);
  updateIllustration(illustration);
}

function updateIllustrations() {
  illustrations.forEach(updateIllustration);
}

async function updateIllustration({ image, still, moving, movingUrl }) {
  if (!canMove()) {
    image.src = still.src;
    return;
  }

  if (!moving.src) moving.src = movingUrl;
  try {
    await moving.decode();
  } catch {
    // The moving file didn't load: the still image stays.
    return;
  }
  // The visitor may have paused while it was loading.
  if (canMove()) image.src = moving.src;
}

function canMove() {
  return !isPaused() && !reducedMotion.matches;
}

// Without its class, the entrance can't play again when printing or when reduced motion is turned off.
async function endHeroEntrance() {
  const hero = document.querySelector('.hero');
  await Promise.allSettled(hero.getAnimations({ subtree: true }).map(animation => animation.finished));
  hero.classList.remove('entering');
}

// Emoji Functions
function loadEmojis() {
  // The old key is only a fallback: once the new one exists, even as an empty list, it wins.
  const key = readStorage('welcome.emojis') === null ? 'backgroundEmojis' : 'welcome.emojis';
  // Nothing saved, or storage is blocked: keep this session's emojis.
  if (readStorage(key) === null) return;
  emojis = readList(key).filter(isValidEmoji);
}

function isValidEmoji(item) {
  return item !== null
    && typeof item === 'object'
    && emojiOptions.includes(item.emoji)
    && isPercent(item.x)
    && isPercent(item.y);
}

function isPercent(value) {
  return Number.isFinite(value) && value >= 0 && value <= 100;
}

function setupEmojiSelector() {
  emojiOptions.forEach(emoji => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'emoji-option';
    button.textContent = emoji;
    button.onclick = () => selectEmoji(emoji);
    emojiOptionsContainer.appendChild(button);
  });
  selectEmoji(selectedEmoji);

  emojiToggle.addEventListener('click', () => {
    emojiPanel.hidden = !emojiPanel.hidden;
    emojiToggle.setAttribute('aria-expanded', !emojiPanel.hidden);
  });

  addEmojiBtn.addEventListener('click', handleAddEmoji);
  clearEmojisBtn.addEventListener('click', handleClearEmojis);
}

function selectEmoji(emoji) {
  selectedEmoji = emoji;
  document.querySelectorAll('.emoji-option').forEach(btn => {
    btn.setAttribute('aria-pressed', btn.textContent === emoji);
  });
  addEmojiText.textContent = `Add ${emoji} to the background`;
}

function renderEmoji(emoji) {
  const div = document.createElement('div');
  div.className = 'emoji-element';
  div.textContent = emoji.emoji;
  div.style.left = `${emoji.x}%`;
  div.style.top = `${emoji.y}%`;
  emojiContainer.appendChild(div);
}

function handleAddEmoji() {
  const newEmoji = {
    emoji: selectedEmoji,
    x: Math.random() * 90 + 5,
    y: Math.random() * 90 + 5,
  };

  // Another tab may have saved emojis since this one loaded.
  loadEmojis();
  emojis.push(newEmoji);
  writeStorage('welcome.emojis', JSON.stringify(emojis));
  renderEmoji(newEmoji);
}

function handleClearEmojis() {
  emojis = [];
  writeStorage('welcome.emojis', JSON.stringify(emojis));
  emojiContainer.replaceChildren();
}

// Project Functions
function renderProjects() {
  initialProjects.forEach(project => {
    const container = project.featured ? featuredContainer : projectsContainer;
    container.appendChild(createProjectCard(project));
  });
}

function createProjectCard(project) {
  const projectCard = projectTemplate.content.cloneNode(true);

  projectCard.querySelector('.card-title').textContent = project.title;
  fillOrRemove(projectCard.querySelector('.project-credit'), project.credit);
  projectCard.querySelector('.project-summary').textContent = project.summary;
  fillOrRemove(projectCard.querySelector('.project-details'), project.details);

  const image = projectCard.querySelector('.project-image');
  if (project.image) {
    if (project.imageMoving) {
      image.addEventListener('load', () => setupIllustration(image, project.imageMoving), { once: true });
    }
    image.src = project.image;
    image.alt = project.imageAlt;
  } else {
    image.remove();
    projectCard.querySelector('.card').classList.add('no-image');
  }

  if (!project.isPrivate) {
    projectCard.querySelector('.private-label').remove();
  }

  const techContainer = projectCard.querySelector('.technologies');
  project.technologies.forEach(tech => {
    const badge = document.createElement('li');
    badge.className = 'technology-badge';
    badge.textContent = tech;
    techContainer.appendChild(badge);
  });

  const linksContainer = projectCard.querySelector('.project-links');
  (project.links || []).forEach(link => {
    const anchor = document.createElement('a');
    anchor.className = 'button button-primary';
    anchor.href = link.url;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    anchor.textContent = link.label;
    anchor.setAttribute('aria-label', `${link.label}: ${project.title}`);
    linksContainer.appendChild(anchor);
  });

  const likeBtn = projectCard.querySelector('.like-button');
  projectCard.querySelector('.like-project').textContent = project.title;
  updateLikeButton(likeBtn, project.id);
  likeBtn.addEventListener('click', () => handleLike(likeBtn, project.id));

  return projectCard;
}

function fillOrRemove(element, text) {
  if (text) {
    element.textContent = text;
  } else {
    element.remove();
  }
}

// Like Functions
function loadLikes() {
  // Nothing saved, or storage is blocked: keep this session's likes.
  if (readStorage('welcome.likes') === null) return;
  likedIds = new Set(readList('welcome.likes').filter(id => typeof id === 'string'));
}

function handleLike(likeBtn, projectId) {
  // Do what the button showed, on top of what other tabs saved since this one loaded.
  const wasLiked = likeBtn.getAttribute('aria-pressed') === 'true';
  loadLikes();
  if (wasLiked) {
    likedIds.delete(projectId);
  } else {
    likedIds.add(projectId);
  }
  writeStorage('welcome.likes', JSON.stringify([...likedIds]));
  updateLikeButton(likeBtn, projectId);
  if (!wasLiked && !reducedMotion.matches) {
    likeBtn.querySelector('.icon').animate({ transform: ['none', 'scale(1.4)', 'none'] }, { duration: 250, easing: 'ease-out' });
  }
}

function updateLikeButton(likeBtn, projectId) {
  const isLiked = likedIds.has(projectId);
  likeBtn.setAttribute('aria-pressed', isLiked);
  likeBtn.querySelector('.likes-count').textContent = isLiked ? 1 : 0;
}

// Initialize the application
document.addEventListener('DOMContentLoaded', init);
