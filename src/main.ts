import './style.css';
import { API_URL, CATEGORY_ORDER, HIDDEN_PATTERNS, EMAIL, VIDEO_RULES, categoryLabel, compact } from './data/videoRules';

type MediaSource = 'vimeo' | 'cloudflare';
interface Video { id: string | number; name?: string; title?: string; description?: string; category?: string; tags?: string[]; width?: number; height?: number; source?: MediaSource; poster?: string; thumbnail_url?: string; [key: string]: unknown }
interface PortfolioItem extends Video { name: string; cat: string; _order: number; _idx: number; source: MediaSource }
const $ = <T extends HTMLElement>(selector: string) => document.querySelector<T>(selector)!;
const esc = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]!));
function safeDescription(value: string) {
  return esc(value).replace(/(https?:\/\/[^\s<]+)/g, (url) => {
    try { const parsed = new URL(url); if (!['http:', 'https:'].includes(parsed.protocol)) return url; return `<a href="${esc(parsed.href)}" target="_blank" rel="noopener noreferrer">${url}</a>`; }
    catch { return url; }
  });
}
const fieldsOf = (v: Video) => [v.id, v.name, v.title, v.uri, v.link].map(compact).filter(Boolean);
const hiddenNorm = HIDDEN_PATTERNS.map(compact).filter(Boolean);
const rulesNorm = VIDEO_RULES.map(rule => ({ ...rule, matchNorm: compact(rule.match) }));
const isHidden = (v: Video) => hiddenNorm.some(pattern => fieldsOf(v).some(field => field === pattern || field.includes(pattern)));
const orderedCategories = (items: PortfolioItem[]) => [...new Set(items.map(v => v.cat))].sort((a, b) => {
  const order = CATEGORY_ORDER.map(x => x.toLowerCase()); const ia = order.indexOf(a.toLowerCase()), ib = order.indexOf(b.toLowerCase());
  return (ia < 0 ? 999 : ia) - (ib < 0 ? 999 : ib) || a.localeCompare(b, undefined, { sensitivity: 'base' });
});

let activeCategory = '';
let view: 'index' | 'grid' = 'index';
let items: PortfolioItem[] = [];
const works = $('#works');
const videoDialog = $('#video-dialog') as HTMLDialogElement;
const videoContent = videoDialog.querySelector<HTMLElement>('.dialog-content')!;
const playerUrl = (v: PortfolioItem) => v.source === 'cloudflare'
  ? v.customerCode
    ? `https://customer-${encodeURIComponent(String(v.customerCode))}.cloudflarestream.com/${encodeURIComponent(String(v.id))}/iframe?autoplay=true`
    : `https://videodelivery.net/${encodeURIComponent(String(v.id))}/iframe?autoplay=true`
  : `https://player.vimeo.com/video/${encodeURIComponent(String(v.id))}?title=0&byline=0&portrait=0&dnt=1&autoplay=1`;
const posterFor = (v: PortfolioItem) => v.thumbnail_url || v.poster || (v.source === 'cloudflare'
  ? `https://videodelivery.net/${encodeURIComponent(String(v.id))}/thumbnails/thumbnail.jpg`
  : '');
function videoAspect(v: Video) {
  if (v.width && v.height) return { value: v.width / v.height, css: `${v.width} / ${v.height}`, label: `${v.width} / ${v.height}` };
  const vertical = /(?:1080\s*[x×]\s*1920|9\s*[:/]\s*16|vertical|portrait)/i.test(`${v.name || ''} ${v.title || ''} ${v.id}`);
  return vertical ? { value: 9 / 16, css: '9 / 16', label: '9 / 16' } : { value: 16 / 9, css: '16 / 9', label: '16 / 9' };
}
function openVideo(v: PortfolioItem) {
  const aspect = videoAspect(v);
  videoContent.innerHTML = `<div class="modal-player" data-ratio="${aspect.value}" style="aspect-ratio:${esc(aspect.css)}"><iframe src="${esc(playerUrl(v))}" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen title="${esc(v.name)}"></iframe></div><div class="modal-copy"><span class="mono">${esc(categoryLabel(v.cat))} / ${esc(aspect.label)}</span><h2>${esc(v.name)}</h2>${v.description ? `<p>${safeDescription(v.description.trim())}</p>` : ''}</div>`;
  videoDialog.showModal();
  fitVideoDialog();
}
function fitVideoDialog() {
  if (!videoDialog.open) return;
  const player = videoContent.querySelector<HTMLElement>('.modal-player');
  const iframe = player?.querySelector<HTMLIFrameElement>('iframe');
  if (!player || !iframe) return;
  const ratio = Number(player.dataset.ratio) || 16 / 9;
  const width = Math.min(window.innerWidth * 0.9, 860, window.innerHeight * 0.82 * ratio);
  const height = width / ratio;
  iframe.style.width = `${width}px`;
  iframe.style.height = `${height}px`;
}
window.addEventListener('resize', fitVideoDialog);
videoDialog.addEventListener('close', () => { videoContent.replaceChildren(); });
videoDialog.querySelector('.dialog-close')!.addEventListener('click', () => videoDialog.close());
videoDialog.addEventListener('click', e => { if (e.target === videoDialog) videoDialog.close(); });

function render() {
  const filtered = items.filter(v => v.cat === activeCategory);
  $('#work-count').textContent = String(filtered.length).padStart(2, '0');
  const filters = $('#filters');
  filters.innerHTML = orderedCategories(items).map(cat => `<button type="button" class="tab" data-cat="${esc(cat)}" aria-pressed="${String(cat === activeCategory)}">${esc(categoryLabel(cat))}<sup>${String(items.filter(v => v.cat === cat).length).padStart(2, '0')}</sup></button>`).join('');
  if (!filtered.length) { works.innerHTML = '<p class="status">No works in this category yet.</p>'; return; }
  works.innerHTML = view === 'index' ? `<div class="index-table"><div class="index-head"><span>Index</span><span>Title</span><span>Format</span><span>Open</span></div>${filtered.map((v, i) => {
    const aspect = videoAspect(v);
    const poster = posterFor(v);
    return `<button type="button" class="index-row" data-index="${i}"><span class="mono row-index">${String(i + 1).padStart(3, '0')}</span><strong>${esc(v.name)}</strong><span class="mono format">${esc(aspect.label.replace(' / ', ':'))}</span><span class="row-action">View ↗</span>${poster ? `<span class="hover-poster" style="aspect-ratio:${esc(aspect.css)}"><img src="${esc(poster)}" alt="" loading="lazy"></span>` : ''}</button>`;
  }).join('')}</div>` : `<div class="video-grid">${filtered.map((v, i) => {
    const aspect = videoAspect(v);
    const poster = posterFor(v);
    return `<button type="button" class="video-card" data-index="${i}" aria-label="Open ${esc(v.name)}"><span class="grid-poster" style="aspect-ratio:${esc(aspect.css)}">${poster ? `<img src="${esc(poster)}" alt="" loading="lazy">` : '<span class="mono">NO POSTER</span>'}</span><span class="card-caption"><strong>${esc(v.name)}</strong><span class="mono">${esc(aspect.label.replace(' / ', ':'))}</span><span class="row-action">View ↗</span></span></button>`;
  }).join('')}</div>`;
  works.querySelectorAll<HTMLButtonElement>('[data-index]').forEach(button => button.addEventListener('click', () => openVideo(filtered[Number(button.dataset.index)])));
}
$('#filters').addEventListener('click', e => { const button = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-cat]'); if (button) { activeCategory = button.dataset.cat || ''; render(); } });
document.querySelectorAll<HTMLButtonElement>('[data-view]').forEach(button => button.addEventListener('click', () => { view = button.dataset.view as 'index' | 'grid'; document.querySelectorAll('[data-view]').forEach(b => b.setAttribute('aria-pressed', String(b === button))); render(); }));

async function loadVideos() {
  try {
    const response = await fetch(API_URL); if (!response.ok) throw new Error(`Worker returned ${response.status}`);
    const raw: unknown = await response.json(); if (!Array.isArray(raw)) throw new Error('Unexpected Worker response');
    items = (raw as Video[]).filter(v => !isHidden(v)).map((v, idx) => {
      const source = (v.source === 'cloudflare' ? 'cloudflare' : 'vimeo') as MediaSource;
      const rawName = String(v.name || v.title || 'Untitled').trim();
      const fields = fieldsOf({ ...v, name: rawName }); const rule = rulesNorm.find(r => fields.some(f => f === r.matchNorm || f.includes(r.matchNorm)));
      return { ...v, source, name: rule?.title || rawName, description: rule?.description !== undefined ? rule.description : v.description, cat: v.category || v.tags?.[0] || 'OTHER_PROJECTS', _order: rule?.order ?? 999, _idx: idx };
    }).sort((a, b) => a._order - b._order || a._idx - b._idx);
    const categories = orderedCategories(items); activeCategory = categories[0] || '';
    render();
    if (!items.length) works.innerHTML = '<p class="status">No portfolio works are available yet.</p>';
  } catch (error) {
    console.error('Portfolio feed failed', error);
    works.innerHTML = '<p class="status">Works could not be loaded right now. Please try again later.</p>';
    $('#filters').innerHTML = '';
  }
}

const mailLink = $('#mail-link') as HTMLAnchorElement;
mailLink.href = `mailto:${EMAIL}`;
mailLink.textContent = `${EMAIL} ↗`;
$('#year').textContent = String(new Date().getFullYear());
void loadVideos();

