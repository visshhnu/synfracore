#!/bin/bash
# essential tools + scripting checks (run inside AlmaLinux 10.3 rootfs as namespace root)
set -u
cd /tmp && rm -rf t && mkdir t && cd t
echo "--1 redirection order"; ls /nope > a.log 2>&1; wc -l < a.log; ls /nope 2>&1 > b.log | wc -l; wc -l < b.log
echo "--2 grep"; printf 'ERROR one\nerror two\nWARN three\n#comment\n\nERRORS x\n' > f; grep -c '^ERROR' f; grep -ci 'error' f; grep -vc -E '^(#|$)' f; grep -cw 'ERROR' f
echo "--3 links"; echo hi > orig; ln orig hard; ln -s orig soft; stat -c '%h %i' orig hard; rm orig; cat hard; cat soft 2>&1 | head -1
echo "--4 tar"; mkdir -p d/sub; echo x > d/sub/f; tar -czf a.tgz d; tar -cjf a.tbz d; tar -tzf a.tgz | head -3; file a.tgz a.tbz 2>/dev/null | cut -c1-60; mkdir out; tar -xzf a.tgz -C out; ls out/d/sub
echo "--5 gzip"; echo data > g.txt; gzip g.txt; ls g.txt* ; gunzip g.txt.gz; ls g.txt*; bzip2 -k g.txt; ls g.txt*
echo "--6 chmod"; touch p; chmod 640 p; stat -c %A p; chmod u+x,g-r,o+r p; stat -c %A p; chmod 2770 d; stat -c %A d; chmod 1777 d; stat -c %A d
echo "--7 umask"; (umask 027; touch u1; mkdir u2; stat -c '%a %n' u1 u2)
echo "--8 find perm"; touch s; chmod 4755 s; find . -perm -4000 -type f
echo "--9 test/if"; f(){ if [ -f "$1" ] && [ -s "$1" ]; then echo nonempty; elif [ -e "$1" ]; then echo empty-or-other; else echo missing; fi; }; touch e; f e; f hard; f zz
echo "--10 args"; cat > a.sh <<'X'
#!/bin/bash
echo "n=$# first=$1 all=$@"
for x in "$@"; do echo "[$x]"; done
shift; echo "after shift: $1"
X
bash a.sh "a b" c d
echo "--11 exit status"; grep -q nomatch f; echo "rc=$?"; false || echo or-ran; true && echo and-ran
echo "--12 cmd subst"; n=$(wc -l < f); echo "lines=$n"; for u in $(printf 'x\ny\n'); do echo "u=$u"; done
echo "--13 while read"; printf 'alice:1001\nbob:1002\n' > users; while IFS=: read -r name id; do echo "$name->$id"; done < users
echo "--14 [[ ]] and numeric"; x=10; [ "$x" -gt 9 ] && echo gt; [[ abc == a* ]] && echo glob; [ "10" \> "9" ] && echo strgt || echo strnot
echo "--15 tee append"; echo one | tee -a log >/dev/null; echo two >> log; cat log
