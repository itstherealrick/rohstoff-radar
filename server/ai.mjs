// KI-gestützte Einordnung und Zusammenfassung der Nachrichten über die Claude-API.
// Aktiv, sobald Zugangsdaten vorhanden sind (Umgebungsvariable ANTHROPIC_API_KEY oder
// ANTHROPIC_AUTH_TOKEN). Ohne Zugangsdaten bleibt die regelbasierte Einordnung im Frontend aktiv.
//
// - analyzePending(): ordnet neue Meldungen ein (Rohstoffe, Unternehmen, Kategorie, Preisrichtung,
//   Kurzfassung). Grundlage sind Überschrift, Textauszug des Feeds und – wenn abrufbar – der Artikeltext.
// - getBriefing(): Lagebild der letzten 7 Tage (gesamt und je Rohstoff), höchstens alle paar Stunden neu.
// Ergebnisse werden an den Meldungen gespeichert (news.json) bzw. in server/.cache/ai.json.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Anthropic from '@anthropic-ai/sdk';
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod';
import { z } from 'zod';
import { newsItems, saveNews } from './news.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CATALOG_FILE = path.resolve(__dirname, '../shared/catalog.json');
const CACHE_DIR = path.resolve(__dirname, '.cache');
const CACHE_FILE = path.join(CACHE_DIR, 'ai.json');
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) RohstoffRadar/0.2';

const MODEL = process.env.AI_MODEL || 'claude-opus-5-5';
const BATCH_SIZE = 20;
const MAX_PER_RUN = Number(process.env.AI_MAX_PER_RUN || 200);
const BRIEFING_HOURS = Number(process.env.AI_BRIEFING_HOURS || 6);
const FETCH_ARTICLES = process.env.AI_FETCH_ARTICLES !== '0';
// Serverseitige Ausweichmodelle bei einer Ablehnung durch Sicherheitsfilter (nur Modelle, die das unterstützen)
const FALLBACK_BETA = 'server-side-fallback-2026-07-01';
const SUPPORTS_FALLBACK = /^claude-(opus-5|fable-5|sonnet-5-5)/.test(MODEL);

export const CATEGORIES = [
  'Exportkontrolle', 'Angebotsstörung', 'Handelspolitik', 'Industriepolitik', 'Neues Angebot',
  'Nachfrage', 'Technologie', 'Preis/Markt', 'Übernahme/Finanzierung', 'Allgemein',
];

const state = { running: false, lastRun: null, lastError: null, analyzedThisSession: 0, disabledReason: null };
let cache = { briefing: null };
try {
  cache = { ...cache, ...JSON.parse(fs.readFileSync(CACHE_FILE, 'utf8')) };
} catch { /* noch kein Cache */ }

export function aiEnabled() {
  return Boolean(process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN) && !state.disabledReason;
}

let client = null;
function getClient() {
  client ??= new Anthropic();
  return client;
}

function catalog() {
  return JSON.parse(fs.readFileSync(CATALOG_FILE, 'utf8'));
}

function persistCache() {
  try {
    fs.mkdirSync(CACHE_DIR, { recursive: true });
    fs.writeFileSync(CACHE_FILE, JSON.stringify(cache));
  } catch (e) { console.error('[ki] Cache konnte nicht gespeichert werden', e); }
}

// ---------------------------------------------------------------- Artikeltext

function extractText(html) {
  const body = html
    .replace(/<(script|style|noscript|svg|nav|header|footer|aside|form)[\s\S]*?<\/\1>/gi, ' ');
  const paras = [...body.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)]
    .map((m) => m[1].replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"')
      .replace(/&#39;|&rsquo;|&lsquo;/g, "'").replace(/&[a-z#0-9]+;/gi, ' ').replace(/\s+/g, ' ').trim())
    .filter((p) => p.length > 60);
  return paras.join(' ').slice(0, 2500);
}

async function fetchArticle(it) {
  it.articleTried = true;
  try {
    const res = await fetch(it.url, { headers: { 'User-Agent': UA, Accept: 'text/html' }, signal: AbortSignal.timeout(8_000), redirect: 'follow' });
    if (!res.ok || !(res.headers.get('content-type') || '').includes('html')) return;
    const text = extractText((await res.text()).slice(0, 1_500_000));
    if (text.length > 300) it.articleText = text;
  } catch { /* Artikel nicht abrufbar – Überschrift und Auszug genügen */ }
}

async function fetchArticles(items) {
  const queue = items.filter((it) => it.url && !it.articleTried);
  const worker = async () => { while (queue.length) await fetchArticle(queue.shift()); };
  await Promise.all(Array.from({ length: 4 }, worker));
}

// ---------------------------------------------------------------- Einordnung einzelner Meldungen

const AnalysisSchema = z.object({
  items: z.array(z.object({
    id: z.string(),
    commodities: z.array(z.string()),
    companies: z.array(z.string()),
    category: z.enum(CATEGORIES),
    direction: z.enum(['steigend', 'fallend', 'neutral']),
    confidence: z.enum(['hoch', 'mittel', 'niedrig']),
    summary: z.string(),
    reasoning: z.string(),
  })),
});

function systemPrompt(cat) {
  return [
    'Du ordnest Nachrichten für das Analysewerkzeug „Rohstoff-Radar“ ein. Es behandelt kritische und strategische Rohstoffe und die Unternehmen entlang ihrer Wertschöpfungsketten. Die Leser sind Privatpersonen, die verstehen wollen, wie sich eine Meldung auf Angebot, Nachfrage und Preise dieser Rohstoffe auswirken kann.',
    '',
    'Du erhältst je Meldung eine Kennung, die Überschrift, die Quelle, das Datum und – soweit vorhanden – einen Textauszug oder den Anfang des Artikeltexts. Stütze dich nur auf diesen Text. Wenn er für eine Aussage nicht ausreicht, wähle „neutral“ und eine niedrige Sicherheit, statt etwas zu vermuten.',
    '',
    'Gib für jede Meldung zurück:',
    '- id: die Kennung der Meldung, unverändert.',
    '- commodities: die Kennungen der Rohstoffe aus der Liste unten, um die es in der Meldung wirklich geht (leer, wenn keiner betroffen ist). Eine bloße Erwähnung am Rand zählt nicht.',
    '- companies: die Kennungen der Unternehmen aus der Liste unten, die in der Meldung eine Rolle spielen (leer, wenn keines).',
    `- category: genau eine von: ${CATEGORIES.join(', ')}.`,
    '- direction: die zu erwartende Wirkung auf den Preis des betroffenen Rohstoffs selbst – „steigend“ (Angebot wird knapper oder Nachfrage wächst), „fallend“ (mehr Angebot, schwächere Nachfrage, Ersatz durch andere Materialien) oder „neutral“ (keine klare oder keine direkte Wirkung). Kursbewegungen einzelner Aktien oder ETFs sind für sich kein Signal für den Rohstoffpreis. Berichtet eine Meldung über eine bereits eingetretene Preisbewegung, gib deren Richtung an.',
    '- confidence: wie sicher die Einordnung auf Grundlage des vorliegenden Texts ist („hoch“, „mittel“, „niedrig“).',
    '- summary: ein bis zwei deutsche Sätze, die sagen, was passiert ist. Auch englische Meldungen fasst du auf Deutsch zusammen.',
    '- reasoning: ein deutscher Satz, der den Wirkungsweg begründet (zum Beispiel „Exportquote verknappt das Angebot außerhalb des Kongo“).',
    '',
    'Gib jede Meldung genau einmal zurück, in der Reihenfolge der Eingabe. Du gibst keine Anlageempfehlungen.',
    '',
    'Rohstoffe (Kennung: Name):',
    ...cat.commodities.map((c) => `- ${c.id}: ${c.name}`),
    '',
    'Unternehmen (Kennung: Name, Börsenkürzel):',
    ...cat.companies.map((c) => `- ${c.id}: ${c.name} (${c.ticker})`),
  ].join('\n');
}

function itemBlock(it) {
  const body = it.articleText || it.snippet || '';
  return [
    `<meldung id="${it.id}">`,
    `Überschrift: ${it.title}`,
    `Quelle: ${it.source ?? 'unbekannt'} · Datum: ${it.published.slice(0, 10)} · Sprache: ${it.lang}`,
    body ? `Text: ${body}` : 'Text: (nur Überschrift verfügbar)',
    '</meldung>',
  ].join('\n');
}

async function callParse(params) {
  const base = { model: MODEL, max_tokens: 16000, ...params };
  const body = SUPPORTS_FALLBACK ? { ...base, betas: [FALLBACK_BETA], fallbacks: 'default' } : base;
  return getClient().beta.messages.parse(body);
}

async function analyzeBatch(batch, cat) {
  const response = await callParse({
    system: [{ type: 'text', text: systemPrompt(cat), cache_control: { type: 'ephemeral' } }],
    output_config: { effort: 'low', format: betaZodOutputFormat(AnalysisSchema) },
    messages: [{ role: 'user', content: `Ordne die folgenden ${batch.length} Meldungen ein.\n\n${batch.map(itemBlock).join('\n\n')}` }],
  });
  if (response.stop_reason === 'refusal') throw new Error('Anfrage von der API abgelehnt (refusal)');
  if (response.stop_reason === 'max_tokens') throw new Error('Antwort abgeschnitten (max_tokens)');
  const parsed = response.parsed_output;
  if (!parsed) throw new Error('Antwort entsprach nicht dem erwarteten Format');
  const commodityIds = new Set(cat.commodities.map((c) => c.id));
  const companyIds = new Set(cat.companies.map((c) => c.id));
  const byId = new Map(batch.map((it) => [it.id, it]));
  const at = new Date().toISOString();
  let n = 0;
  for (const a of parsed.items) {
    const it = byId.get(a.id);
    if (!it) continue;
    it.ai = {
      commodities: a.commodities.filter((id) => commodityIds.has(id)),
      companies: a.companies.filter((id) => companyIds.has(id)),
      category: a.category,
      direction: a.direction === 'steigend' ? 1 : a.direction === 'fallend' ? -1 : 0,
      confidence: a.confidence,
      summary: a.summary,
      reasoning: a.reasoning,
      basis: it.articleText ? 'Artikeltext' : it.snippet ? 'Textauszug' : 'Überschrift',
      model: response.model,
      at,
    };
    n++;
  }
  return n;
}

function describeError(err) {
  if (err instanceof Anthropic.AuthenticationError) return 'Zugangsdaten ungültig (401) – bitte ANTHROPIC_API_KEY prüfen';
  if (err instanceof Anthropic.PermissionDeniedError) return 'Zugriff verweigert (403) – Schlüssel hat keine Berechtigung für dieses Modell';
  if (err instanceof Anthropic.NotFoundError) return `Modell „${MODEL}“ nicht gefunden (404) – bitte AI_MODEL prüfen`;
  if (err instanceof Anthropic.RateLimitError) return 'Anfragelimit erreicht (429) – nächster Versuch beim nächsten Abruf';
  if (err instanceof Anthropic.BadRequestError) return `Anfrage abgelehnt (400): ${err.message}`;
  if (err instanceof Anthropic.APIConnectionError) return 'Claude-API nicht erreichbar (Netzwerk)';
  if (err instanceof Anthropic.APIError) return `API-Fehler ${err.status}: ${err.message}`;
  return String(err?.message || err);
}

/** Ordnet Meldungen ohne KI-Einordnung ein (neueste zuerst). Wird nach jedem News-Abruf aufgerufen. */
export async function analyzePending() {
  if (!aiEnabled() || state.running) return;
  state.running = true;
  try {
    const cat = catalog();
    const pending = newsItems().filter((it) => !it.ai)
      .sort((a, b) => new Date(b.published) - new Date(a.published)).slice(0, MAX_PER_RUN);
    let done = 0;
    for (let i = 0; i < pending.length; i += BATCH_SIZE) {
      const batch = pending.slice(i, i + BATCH_SIZE);
      if (FETCH_ARTICLES) await fetchArticles(batch);
      try {
        done += await analyzeBatch(batch, cat);
        state.lastError = null;
      } catch (err) {
        state.lastError = { at: new Date().toISOString(), message: describeError(err) };
        console.error('[ki]', state.lastError.message);
        // Bei ungültigen Zugangsdaten oder falschem Modell nicht bei jedem Abruf erneut versuchen
        if (err instanceof Anthropic.AuthenticationError || err instanceof Anthropic.PermissionDeniedError || err instanceof Anthropic.NotFoundError) {
          state.disabledReason = state.lastError.message;
        }
        break;
      }
      saveNews();
    }
    state.analyzedThisSession += done;
    state.lastRun = new Date().toISOString();
    if (done) console.log(`[ki] ${done} Meldungen eingeordnet (${MODEL})`);
    if (done || !cache.briefing) await refreshBriefing(false);
  } finally {
    state.running = false;
  }
}

// ---------------------------------------------------------------- Lagebild

const BriefingSchema = z.object({
  overall: z.string(),
  commodities: z.array(z.object({
    id: z.string(),
    summary: z.string(),
    direction: z.enum(['steigend', 'fallend', 'neutral']),
    keyItemIds: z.array(z.string()),
  })),
});

let briefingRunning = null;

async function refreshBriefing(force) {
  if (!aiEnabled()) return;
  if (briefingRunning) return briefingRunning;
  const age = cache.briefing ? Date.now() - new Date(cache.briefing.generatedAt).getTime() : Infinity;
  if (!force && age < BRIEFING_HOURS * 3_600_000) return;
  briefingRunning = (async () => {
    const cat = catalog();
    const since = Date.now() - 7 * 86_400_000;
    const items = newsItems().filter((it) => it.ai && new Date(it.published).getTime() >= since && it.ai.commodities.length)
      .sort((a, b) => new Date(b.published) - new Date(a.published)).slice(0, 300);
    if (items.length < 5) return;
    const lines = items.map((it) =>
      `[${it.id}] ${it.published.slice(0, 10)} · ${it.source ?? '?'} · ${it.ai.commodities.join(',')} · ${it.ai.category} · ${it.ai.direction === 1 ? 'steigend' : it.ai.direction === -1 ? 'fallend' : 'neutral'} · ${it.title} — ${it.ai.summary}`);
    try {
      const response = await callParse({
        system: [
          'Du schreibst das Lagebild für das Analysewerkzeug „Rohstoff-Radar“ (kritische und strategische Rohstoffe). Grundlage sind ausschließlich die bereits eingeordneten Meldungen der letzten sieben Tage, die du erhältst. Erfinde nichts hinzu und nenne keine Zahlen, die nicht in den Meldungen stehen.',
          '',
          'Gib zurück:',
          '- overall: drei bis fünf deutsche Sätze zur Gesamtlage – die wichtigsten Entwicklungen der Woche und was sie verbindet.',
          '- commodities: je Rohstoff mit nennenswerter Nachrichtenlage ein Eintrag mit id (Kennung aus der Liste), summary (zwei bis drei deutsche Sätze: was passiert ist und was es für Angebot, Nachfrage und Preis bedeutet), direction (überwiegende Preiswirkung der Meldungen: „steigend“, „fallend“ oder „neutral“ bei gemischter oder dünner Lage) und keyItemIds (die Kennungen von bis zu drei Meldungen, auf die sich die Zusammenfassung vor allem stützt). Rohstoffe mit weniger als zwei Meldungen lässt du weg.',
          '',
          'Schreibe nüchtern und konkret, für Privatpersonen ohne Fachvokabular. Du gibst keine Anlageempfehlungen und keine Kursprognosen.',
          '',
          'Rohstoffe (Kennung: Name):',
          ...cat.commodities.map((c) => `- ${c.id}: ${c.name}`),
        ].join('\n'),
        output_config: { effort: 'medium', format: betaZodOutputFormat(BriefingSchema) },
        messages: [{ role: 'user', content: `Meldungen der letzten sieben Tage (Kennung in eckigen Klammern):\n\n${lines.join('\n')}` }],
      });
      if (response.stop_reason === 'refusal' || !response.parsed_output) throw new Error('kein verwertbares Lagebild erhalten');
      const ids = new Set(cat.commodities.map((c) => c.id));
      const itemIds = new Set(items.map((it) => it.id));
      cache.briefing = {
        generatedAt: new Date().toISOString(),
        model: response.model,
        itemCount: items.length,
        overall: response.parsed_output.overall,
        commodities: response.parsed_output.commodities.filter((c) => ids.has(c.id)).map((c) => ({
          id: c.id, summary: c.summary,
          direction: c.direction === 'steigend' ? 1 : c.direction === 'fallend' ? -1 : 0,
          keyItemIds: c.keyItemIds.filter((id) => itemIds.has(id)).slice(0, 3),
        })),
      };
      persistCache();
      console.log(`[ki] Lagebild aktualisiert (${items.length} Meldungen)`);
    } catch (err) {
      state.lastError = { at: new Date().toISOString(), message: `Lagebild: ${describeError(err)}` };
      console.error('[ki]', state.lastError.message);
    }
  })().finally(() => { briefingRunning = null; });
  return briefingRunning;
}

export async function getBriefing({ refresh = false } = {}) {
  if (refresh) await refreshBriefing(true);
  return { enabled: aiEnabled(), briefing: cache.briefing };
}

export function getAiStatus() {
  const items = newsItems();
  const analyzed = items.filter((it) => it.ai);
  return {
    enabled: aiEnabled(),
    configured: Boolean(process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN),
    model: MODEL,
    analyzed: analyzed.length,
    pending: items.length - analyzed.length,
    basis: {
      Artikeltext: analyzed.filter((it) => it.ai.basis === 'Artikeltext').length,
      Textauszug: analyzed.filter((it) => it.ai.basis === 'Textauszug').length,
      Überschrift: analyzed.filter((it) => it.ai.basis === 'Überschrift').length,
    },
    running: state.running,
    lastRun: state.lastRun,
    lastError: state.lastError,
    disabledReason: state.disabledReason,
    briefingAt: cache.briefing?.generatedAt ?? null,
  };
}
