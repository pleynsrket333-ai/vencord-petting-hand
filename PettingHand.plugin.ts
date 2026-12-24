// PettingHand — Vencord plugin
// Middle-click (scroll wheel click) on a user's avatar in a call / voice channel
// spawns a hand that "pets" the avatar with a little animation.
//
// Install: copy this file into <Vencord>/src/plugins/PettingHand.plugin.ts,
// rebuild/relaunch Vencord, then enable "PettingHand" in Plugin Settings.

import { definePlugin } from "@api/Plugin";

const STYLE_ID = "petting-hand-style";
const HAND_ID = "petting-hand";

const CSS = `
@keyframes pettingHandPet {
  0%   { opacity: 0; transform: translate(-50%, -70%) rotate(-8deg); }
  10%  { opacity: 1; transform: translate(-50%, -84%) rotate(-4deg); }
  28%  { transform: translate(-50%, -28%) rotate(3deg); }
  48%  { transform: translate(-50%, -80%) rotate(-5deg); }
  66%  { transform: translate(-50%, -18%) rotate(4deg); }
  84%  { transform: translate(-50%, -78%) rotate(-3deg); }
  100% { opacity: 0; transform: translate(-50%, -38%) rotate(0deg); }
}

#${HAND_ID} {
  position: fixed;
  z-index: 2147483646;
  pointer-events: none;
  line-height: 1;
  font-size: 84px;
  filter: drop-shadow(0 2px 8px rgba(0, 0, 0, 0.55));
  will-change: transform, opacity;
  animation: pettingHandPet 950ms cubic-bezier(0.34, 1.56, 0.64, 1) both;
}
`;

function isAvatar(el: EventTarget | null): Element | null {
    if (!el || !(el as Element).closest) return null;
    return (el as Element).closest('[class*="avatar"], [class*="Avatar"]');
}

function isInCallContext(avatar: Element): boolean {
    // Only trigger inside calls / streams / voice channel areas, so middle-click
    // on avatars elsewhere is left alone.
    return Boolean(
        avatar.closest(
            '[class*="call"], [class*="Call"], [class*="stream"], [class*="Stream"], [class*="voice"], [class*="Voice"]'
        )
    );
}

function spawnHand(centerX: number, centerY: number, size: number) {
    const existing = document.getElementById(HAND_ID);
    if (existing) existing.remove();

    const hand = document.createElement("div");
    hand.id = HAND_ID;
    hand.textContent = "🤚";
    hand.style.left = `${centerX}px`;
    // Start the hand above the avatar so it comes "down to pet" it.
    hand.style.top = `${centerY - Math.max(40, size * 0.7)}px`;
    hand.style.fontSize = `${Math.max(44, Math.min(110, size * 1.15))}px`;
    document.body.appendChild(hand);

    setTimeout(() => hand.remove(), 1100);
}

export default definePlugin({
    name: "PettingHand",
    description:
        "Middle-click a user's avatar in a call to summon a hand that pets them",
    authors: [{ name: "leonid" }],
    version: "1.0.0",

    start() {
        const style = document.createElement("style");
        style.id = STYLE_ID;
        style.textContent = CSS;
        document.head.appendChild(style);

        this.mousedown = (e: MouseEvent) => {
            if (e.button !== 1) return; // 1 = middle (scroll wheel) button
            const avatar = isAvatar(e.target);
            if (!avatar || !isInCallContext(avatar)) return;

            // Stop the browser's middle-click autoscroll from appearing.
            e.preventDefault();
            if (e.stopPropagation) e.stopPropagation();

            const rect = avatar.getBoundingClientRect();
            spawnHand(
                rect.left + rect.width / 2,
                rect.top + rect.height / 2,
                Math.max(rect.width, rect.height)
            );
        };

        // Capture phase so preventDefault happens before the page's handlers.
        document.addEventListener("mousedown", this.mousedown, true);
    },

    stop() {
        document.removeEventListener("mousedown", this.mousedown!, true);
        const style = document.getElementById(STYLE_ID);
        if (style) style.remove();
        const hand = document.getElementById(HAND_ID);
        if (hand) hand.remove();
    },
});
