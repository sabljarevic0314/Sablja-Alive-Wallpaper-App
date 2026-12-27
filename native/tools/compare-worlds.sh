#!/bin/bash
# Draws every world with and without the shape sheet (masks.rs) in several sizes; the pictures must match.
#   tools/compare-worlds.sh OUTDIR
cd "$(dirname "$0")/.." || exit 1
X=./target/release/sablja-alive-wallpaper.exe; O="$1"; mkdir -p "$O"
EV='setTimeout(()=>E.setInput({x:900,y:500,inside:true,down:true,click:true}),500);for(const t of [1000,5000])setTimeout(()=>E.bigEvent(),t)'
# the sizes run at the same time
one() {
  local i=$1 size=$2 scale=$3 secs=$4 ev=$5 e=() a b
  [ "$ev" = y ] && e=("--eval=$EV")
  $X --shot=all --out="$O/a$i" --icons=tools/icons-1920.json --size=$size --scale=$scale --seconds=$secs "${e[@]}" > "$O.a$i.txt" & a=$!
  $X --shot=all --out="$O/b$i" --icons=tools/icons-1920.json --size=$size --scale=$scale --seconds=$secs "${e[@]}" --nomasks > "$O.b$i.txt" & b=$!
  echo "== $size scale $scale ${secs}s events=$ev"
  wait $a || echo "  FAILED: run a$i"
  wait $b || echo "  FAILED: run b$i"
  grep -hiE "error|fail|unknown|crash" "$O.a$i.txt" "$O.b$i.txt"
  ../node_modules/electron/dist/electron.exe tools/diff.js --a="$O/a$i" --b="$O/b$i" --out="$O/d$i" | grep png | sort -t' ' -k1 | awk '{ if ($NF+0 > 0.02) print "  DIFFERENT", $0; else ok++ } END { print "  matching:", ok+0 }'
}
one 1 1920x1080 1 4 n    > "$O.1.out" 2>&1 < /dev/null &
one 2 2560x1440 0.75 7 y > "$O.2.out" 2>&1 < /dev/null &
one 3 3840x2160 0.5 3 n  > "$O.3.out" 2>&1 < /dev/null &
wait
cat "$O.1.out" "$O.2.out" "$O.3.out"
