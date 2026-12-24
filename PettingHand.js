// PettingHand — Vencord user plugin (CommonJS canon, same format as GifStickerPanel.js)
// Middle-click (scroll wheel) on a user's avatar in a call / voice channel / stream
// spawns a hand that "pets" the avatar with a short animation, then disappears.
// Install: this file goes into ~/.config/Vencord/plugins/PettingHand.js, then restart Discord.
const { Plugin } = require("vencord");

const STYLE_ID = "petting-hand-style";
const HAND_ID = "petting-hand";
const HAND_EMOJI = "🤚";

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

function isAvatar(el) {
    if (!el || typeof el.closest !== "function") return null;
    return el.closest('[class*="avatar"], [class*="Avatar"]');
}

function isInCallContext(avatar) {
    return Boolean(
        avatar.closest(
            '[class*="call"], [class*="Call"], [class*="stream"], [class*="Stream"], [class*="voice"], [class*="Voice"]'
        )
    );
}

function ensureStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = CSS;
    if (document.head) document.head.appendChild(style);
}

function spawnHand(centerX, centerY, size) {
    const existing = document.getElementById(HAND_ID);
    if (existing) existing.remove();

    const hand = document.createElement("div");
    hand.id = HAND_ID;
    hand.textContent = HAND_EMOJI;
    hand.style.left = centerX + "px";
    hand.style.top = (centerY - Math.max(40, size * 0.7)) + "px";
    hand.style.fontSize = Math.max(44, Math.min(110, size * 1.15)) + "px";
    document.body.appendChild(hand);

    setTimeout(function () { hand.remove(); }, 1100);
}

module.exports = class PettingHand extends Plugin {
    getName() { return "PettingHand"; }
    getDescription() { return "Middle-click a user's avatar in a call to summon a hand that pets them"; }
    getVersion() { return "1.0.0"; }

    start() {
        var self = this;
        try { console.info("[PettingHand] plugin start"); } catch (e) {}
        this.mousedown = function (e) {
            if (e.button !== 1) return; // 1 = middle (scroll wheel) button
            var avatar = isAvatar(e.target);
            if (!avatar || !isInCallContext(avatar)) return;

            e.preventDefault();
            if (e.stopPropagation) e.stopPropagation();

            ensureStyle();
            var rect = avatar.getBoundingClientRect();
            spawnHand(
                rect.left + rect.width / 2,
                rect.top + rect.height / 2,
                Math.max(rect.width, rect.height)
            );
        };
        document.addEventListener("mousedown", this.mousedown, true);
    }

    stop() {
        try { console.info("[PettingHand] plugin stop"); } catch (e) {}
        if (this.mousedown) document.removeEventListener("mousedown", this.mousedown, true);
        var style = document.getElementById(STYLE_ID);
        if (style) style.remove();
        var hand = document.getElementById(HAND_ID);
        if (hand) hand.remove();
    }
};
