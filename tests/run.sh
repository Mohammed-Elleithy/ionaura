#!/usr/bin/env bash
# Runs Ionaura's browser tests against a demo copy of the site (no database needed).
# Usage: bash tests/run.sh            (from the repo root, everything, slow)
#        SHARD=2/6 bash tests/run.sh  (only every 6th test, starting at the 2nd: used on GitHub so that the parts finish in time)
set -u
ROOT=$(cd "$(dirname "$0")/.." && pwd); export IONAURA_ROOT="$ROOT"
rm -rf /tmp/demo && cp -r "$ROOT" /tmp/demo && rm -rf /tmp/demo/.git
sed -i 's#supabaseUrl: "[^"]*"#supabaseUrl: "YOUR-URL"#' /tmp/demo/config.js
python3 "$ROOT/tools/expand.py" /tmp/demo/index.html
cp "$ROOT"/tests/t*.py /tmp/
(cd /tmp/demo && python3 -m http.server 8765 >/dev/null 2>&1 &) ; sleep 1
FAIL=0;K=0;SI=${SHARD:-1/1};SN=${SI#*/};SI=${SI%/*}
BAD="Traceback|PAGE |TypeError|ReferenceError|SyntaxError|Error:"
# A slow computer can make a step time out. Such a test gets ONE more try and is reported as RETRIED.
# Errors that come from the site itself (PAGE, TypeError, "Error: [...]") are never retried: they are real faults.
SITE="PAGE |TypeError|ReferenceError|SyntaxError|AssertionError: (Error: )?\["
show(){ echo "$out" | grep -E "Traceback|Error|PAGE|File \"/tmp/t" | cut -c1-400 | head -8; }
run(){ K=$((K+1)); [ $(( (K-1) % SN + 1 )) -eq "$SI" ] || return 0
  out=$(cd /tmp && timeout 1200 python3 "$@" 2>&1); if ! echo "$out" | grep -qE "$BAD"; then echo "ok   $*"; return 0; fi
  if ! echo "$out" | grep -qE "$SITE"; then echo "RETRIED $*"; show; out=$(cd /tmp && timeout 1200 python3 "$@" 2>&1); if ! echo "$out" | grep -qE "$BAD"; then echo "ok   $* (second try)"; return 0; fi; fi
  echo "FAIL $*"; show; FAIL=1; }
for ch in b1 b2 b3 b4 b5 b6 b7 b8 b9 b10 b11 b12 b13 b14 b15 c1 c2 c3 c4 c5 c6 c7 c8 c9 c10 c11 c12 p1 p2 p3 p4 p5 p6 p7 p8 p9; do run t8.py $ch; done
for s in 1/3 2/3 3/3; do run t40.py $s; done
node $ROOT/tests/quick.js || { echo "FAIL quick.js"; FAIL=1; }
node $ROOT/tests/quick_say.js | tail -3 | grep -q "^Error" && { echo "FAIL quick_say.js"; FAIL=1; }
node $ROOT/tests/calq.js && (cd $ROOT/tests && node calq_say.js) || { echo "FAIL calq.js"; FAIL=1; }
node $ROOT/tests/rows.js || { echo "FAIL rows.js"; FAIL=1; }
node $ROOT/tests/card.js || { echo "FAIL card.js"; FAIL=1; }
for t in t14 t18 t27 t28b t29 t31 t32 t33 t35 t36 t37 t39 t41 t43 t45 t47 t48 t49 t50 t51 t52 t54 t55 t56 t57 t58 t59 t60 t61 t62 t63 t64 t65 t66 t67 t68 t69 t70 t71 t72 t73 t74 t75 t76 t77 t78 t79 t80 t81 t82 t83 t84 t85 t86 t87 t88 t89 t90 t91 t92 t93 t94 t95 t96 t97 t98 t99 t100 t101 t102 t103 t104 t105 t106 t107 t108 t109 t110 t111 t112 t113 t114 t115 t116 t117 t118 t119 t120 t121 t122 t123 t124 t125 t126 t127 t128 t129 t130 t131 t143 t144 t145 t146 t147 t148 t149 t151 t153 t154 t155 t156 t157 t158 t159 t160 t161 t162 t163 t164 t165 t166 t167 t168 t169 t170 t171 t172 t173 t174 t175 t176 t177 t178 t179 t180 t190; do run $t.py; done
pkill -f "http.server 8765" || true
exit $FAIL
