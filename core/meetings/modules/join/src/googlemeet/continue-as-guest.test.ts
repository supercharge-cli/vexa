/**
 * Meet's guest gate: "Continue as guest" appears before the name field.
 * Run: npx tsx src/googlemeet/continue-as-guest.test.ts
 */

import { clickContinueAsGuest } from "./join";
import { googleContinueAsGuestSelectors, googleNameInputSelectors } from "./selectors";

function mockPage(visible: string[]) {
  const clicks: string[] = [];
  const handle = (sel: string) => ({ click: async () => { clicks.push(sel); } });
  const page: any = {
    clicks,
    waitForTimeout: async () => {},
    locator: (sel: string) => ({
      first: () => ({
        isVisible: async () => visible.includes(sel),
        elementHandle: async () => (visible.includes(sel) ? handle(sel) : null),
      }),
    }),
  };
  return page;
}

async function main() {
  const guestSel = googleContinueAsGuestSelectors[0];
  const nameSel = googleNameInputSelectors[0];
  const click = async (handle: { click: () => Promise<void> }) => { await handle.click(); };

  const gate = mockPage([guestSel]);
  const clicked = await clickContinueAsGuest(gate, click as any, 500);
  if (!clicked || gate.clicks[0] !== guestSel) {
    throw new Error(`expected one click on ${guestSel}, got ${JSON.stringify(gate.clicks)} clicked=${clicked}`);
  }

  const lobby = mockPage([nameSel]);
  const skipped = await clickContinueAsGuest(lobby, click as any, 500);
  if (skipped || lobby.clicks.length !== 0) {
    throw new Error(`name field must skip the guest click, got ${JSON.stringify(lobby.clicks)} skipped=${skipped}`);
  }

  const empty = mockPage([]);
  const none = await clickContinueAsGuest(empty, click as any, 400);
  if (none) throw new Error("empty page must not report a click");

  console.log("continue-as-guest: click, skip when name is present, give up when neither is");
}

main();
