#!/bin/bash
# Uso de tokens de la sesión actual, o de la actual y la anterior con --prev
set -e

CURRENT="${OPENCODE_SESSION_ID:-}"
LIST=$(opencode session list)

[ -z "$CURRENT" ] && CURRENT=$(echo "$LIST" | head -1 | cut -f1)

SESSIONS=("$CURRENT")
if [ "$1" = "--prev" ] || [ "$1" = "-p" ]; then
    POS=$(echo "$LIST" | grep -n "^$CURRENT" | cut -d: -f1 || true)
    PREV=$(echo "$LIST" | sed -n "$(( ${POS:-0} + 1 ))p" | cut -f1)
    [ -n "$PREV" ] && SESSIONS+=("$PREV")
fi

for SID in "${SESSIONS[@]}"; do
    echo "== $SID =="
    opencode session export "$SID" | node -e '
let s = "";
process.stdin.on("data", d => s += d).on("end", () => {
    const msgs = JSON.parse(s).messages.filter(m => m.type === "assistant");
    const total = { input: 0, output: 0, reasoning: 0, cacheRead: 0, cacheWrite: 0, cost: 0 };
    for (const m of msgs) {
        const t = m.tokens || {};
        total.input += t.input || 0;
        total.output += t.output || 0;
        total.reasoning += t.reasoning || 0;
        total.cacheRead += t.cache?.read || 0;
        total.cacheWrite += t.cache?.write || 0;
        total.cost += m.cost || 0;
        console.log(new Date(m.time.created).toLocaleTimeString(), m.model.id, JSON.stringify(t), "cost:", m.cost);
    }
    console.log("TOTAL", JSON.stringify(total));
});'
done
