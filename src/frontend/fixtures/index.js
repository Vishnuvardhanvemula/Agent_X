// Local fixtures for the panel, shaped like the shared.md return shape.
// They let the frontend run before the backend resolvers are live.
// Set USE_LOCAL_FIXTURES to false in utils/client.js when the backend lands.
import contextFixture from './get-context.json';
import itemWarm from './get-item-insight.json';
import itemEmpty from './get-item-insight.empty.json';
import itemPartial from './get-item-insight.partial.json';
import itemLong from './get-item-insight.long.json';
import itemError from './get-item-insight.error.json';
import summaryWarm from './get-project-summary.json';
import summaryEmpty from './get-project-summary.empty.json';
import summaryLong from './get-project-summary.long.json';
import summaryError from './get-project-summary.error.json';
import refreshFixture from './refresh-insight.json';
import applyFixture from './apply-change.json';

const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;

// Preview states: warm | cold | error | summary-error | partial | stale | long | thrown
export const PREVIEW_STATES = ['warm', 'cold', 'error', 'summary-error', 'partial', 'stale', 'long', 'thrown'];

const readUrlState = () => {
  try {
    if (typeof window === 'undefined' || !window.location) return null;
    const value = new URLSearchParams(window.location.search).get('state');
    return PREVIEW_STATES.includes(value) ? value : null;
  } catch (err) {
    return null;
  }
};

export const PREVIEW_STATE = readUrlState() || 'warm';

const nowIso = () => new Date().toISOString();
const agoIso = (ms) => new Date(Date.now() - ms).toISOString();
const withAsOf = (fixture, asOf) => ({ ...fixture, asOf });

export function resolveFixture(toolKey, input = {}, state = PREVIEW_STATE) {
  if (toolKey === 'get-context') {
    return withAsOf(contextFixture, nowIso());
  }

  if (toolKey === 'refresh-insight') {
    const scope = input.issueKey ? 'item' : 'project';
    return {
      ...refreshFixture,
      summary: input.issueKey
        ? `Refresh queued for ${input.issueKey} and project ${input.projectKey}.`
        : `Refresh queued for project ${input.projectKey}.`,
      data: { ...refreshFixture.data, scope },
      asOf: nowIso(),
    };
  }

  if (toolKey === 'apply-change') {
    return {
      ...applyFixture,
      summary: `Applied the recommended change to ${input.issueKey} and recorded it in the audit log.`,
      data: { ...applyFixture.data, issueKey: input.issueKey },
      asOf: nowIso(),
    };
  }

  if (toolKey === 'get-item-insight') {
    if (state === 'error') return itemError;
    if (state === 'cold') return withAsOf(itemEmpty, nowIso());
    if (state === 'partial') return withAsOf(itemPartial, agoIso(2 * MINUTE));
    if (state === 'long') return withAsOf(itemLong, agoIso(4 * MINUTE));
    if (state === 'stale') return withAsOf(itemWarm, agoIso(30 * HOUR));
    return withAsOf(itemWarm, agoIso(4 * MINUTE));
  }

  if (toolKey === 'get-project-summary') {
    if (state === 'cold') return withAsOf(summaryEmpty, nowIso());
    if (state === 'summary-error') return summaryError;
    if (state === 'long') return withAsOf(summaryLong, agoIso(4 * MINUTE));
    if (state === 'stale') return withAsOf(summaryWarm, agoIso(30 * HOUR));
    return withAsOf(summaryWarm, agoIso(4 * MINUTE));
  }

  return { ok: false, error: `Unknown tool: ${toolKey}` };
}
