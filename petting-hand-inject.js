// PETTING-HAND-INJECT v3 (works on any DOM — no class-name dependency)
// Middle-click anywhere in a call/voice area -> a hand appears at the pointer
// (centered on the avatar if we find one in the ancestor chain).
;(function () {
    try {
        var HAND_ID = "petting-hand";
        var STYLE_ID = "petting-hand-style";

        var CSS =
            "@keyframes pettingHandPet{0%{opacity:0;transform:translate(-50%,-70%) rotate(-8deg)}10%{opacity:1;transform:translate(-50%,-84%) rotate(-4deg)}28%{transform:translate(-50%,-28%) rotate(3deg)}48%{transform:translate(-50%,-80%) rotate(-5deg)}66%{transform:translate(-50%,-18%) rotate(4deg)}84%{transform:translate(-50%,-78%) rotate(-3deg)}100%{opacity:0;transform:translate(-50%,-38%) rotate(0deg)}}" +
            "#" + HAND_ID + "{position:fixed;z-index:2147483646;pointer-events:none;line-height:1;font-size:84px;filter:drop-shadow(0 2px 8px rgba(0,0,0,.55));will-change:transform,opacity;animation:pettingHandPet 950ms cubic-bezier(0.34,1.56,0.64,1) both}";

        function ensureStyle() {
            if (document.getElementById(STYLE_ID)) return;
            var s = document.createElement("style");
            s.id = STYLE_ID;
            s.textContent = CSS;
            if (document.head) document.head.appendChild(s);
        }

        function cls(el) {
            if (!el) return "";
            if (typeof el.className === "string" && el.className) return el.className;
            if (el.id) return "#" + el.id;
            if (el.tagName) return "<" + el.tagName.toLowerCase() + ">";
            return "";
        }
        function chain(target) {
            var out = [], cur = target, i = 0;
            while (cur && i < 9) { var c = cls(cur); if (c) out.push(c); cur = cur.parentElement; i++; }
            return out.join(" | ");
        }

        // Any element whose own class/id or any ancestor up to 12 levels suggests an avatar.
        function findAvatarInChain(target) {
            var cur = target, i = 0;
            while (cur && i < 13) {
                var c = typeof cur.className === "string" ? cur.className : "";
                if (c && (c.indexOf("avatar") !== -1 || c.indexOf("Avatar") !== -1)) return cur;
                if (cur.getAttribute && (cur.getAttribute("data-user-id") || cur.getAttribute("aria-label"))) return cur;
                if (cur.tagName === "IMG" && cur.src && (cur.src.indexOf("/avatars/") !== -1 || cur.src.indexOf("/embed/avatars") !== -1)) return cur;
                cur = cur.parentElement;
                i++;
            }
            return null;
        }

        function inCallishContext(target) {
            var cur = target, i = 0;
            while (cur && i < 20) {
                var c = typeof cur.className === "string" ? cur.className : "";
                if (c) {
                    var low = c.toLowerCase();
                    if (low.indexOf("call") !== -1 || low.indexOf("voice") !== -1 || low.indexOf("stream") !== -1 || low.indexOf("rtc") !== -1 || low.indexOf("speaking") !== -1) return true;
                }
                cur = cur.parentElement;
                i++;
            }
            return false;
        }

        function spawnHand(cx, cy, size) {
            var old = document.getElementById(HAND_ID);
            if (old) old.remove();
            var hand = document.createElement("div");
            hand.id = HAND_ID;
            hand.textContent = "\uD83E\uDD1A";
            hand.style.left = cx + "px";
            hand.style.top = (cy - Math.max(40, size * 0.7)) + "px";
            hand.style.fontSize = Math.max(44, Math.min(110, size * 1.15)) + "px";
            document.body.appendChild(hand);
            setTimeout(function () { hand.remove(); }, 1100);
        }

        function onMouseDown(e) {
            try {
                if (e.button !== 1) return;
                var t = e.target || e.srcElement;
                if (!t) return;
                try { console.info("[PettingHand] mid target: " + chain(t) + " | inCall=" + inCallishContext(t)); } catch (_) {}
                var avatar = findAvatarInChain(t);
                var cx = e.clientX, cy = e.clientY, size = 96;
                if (avatar) {
                    var r = avatar.getBoundingClientRect();
                    cx = r.left + r.width / 2;
                    cy = r.top + r.height / 2;
                    size = Math.max(r.width, r.height);
                }
                var inCall = inCallishContext(t);
                // Always pet, whether or not we proved "call context" — just works.
                e.preventDefault();
                if (e.stopPropagation) e.stopPropagation();
                ensureStyle();
                spawnHand(cx, cy, size);
            } catch (err) {
                try { console.error("[PettingHand] handler error", err); } catch (_) {}
            }
        }

        var done = function () {
            try { console.info("[PettingHand] injected v3: middle-click petting active"); } catch (_) {}
            document.addEventListener("mousedown", onMouseDown, true);
        };
        if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", done, { once: true });
        else done();
    } catch (e) {
        try { console.error("[PettingHand] inject bootstrap failed", e); } catch (_) {}
    }
})();
// PETTING-HAND-INJECT-END
