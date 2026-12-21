import { invoke } from '@forge/bridge';
import { PREVIEW_STATE, resolveFixture } from '../fixtures';

// Local fixture mode. Set to false once the backend scaffold and resolvers are live.
export const USE_LOCAL_FIXTURES = true;

// Short delay so the loading state is visible while using fixtures.
const FIXTURE_DELAY_MS = 350;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Calls a tool resolver through the same tool key as the Rovo agent and MCP.
// Never sends accountId; the backend reads identity from the platform context.
export async function callTool(toolKey, input = {}) {
  if (!USE_LOCAL_FIXTURES) {
    return invoke(toolKey, input);
  }

  await sleep(FIXTURE_DELAY_MS);

  if (PREVIEW_STATE === 'thrown') {
    throw new Error(`Network request failed while calling ${toolKey}.`);
  }

  return resolveFixture(toolKey, input, PREVIEW_STATE);
}
