// Local browser preview only. The panel uses local fixtures, so this is never called.
export async function invoke() {
  throw new Error('The local preview uses fixtures and does not call Forge resolvers.');
}
