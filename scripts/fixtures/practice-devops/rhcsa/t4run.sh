R=$HOME/c3alma/root; cp fx/* $R/fx/
unshare -r --mount-proc -f --pid chroot $R /bin/bash /fx/t4.sh 2>&1
echo "== native user dir-x test"; cd /tmp; rm -rf px; mkdir -p px/d; echo s > px/d/f; chmod 644 px/d; cat px/d/f 2>&1; ls px/d 2>&1 | head -2; chmod 711 px/d; cat px/d/f; ls px/d 2>&1; chmod 755 px/d
setfacl -m u:nobody:r px/d/f && getfacl -p px/d/f 2>/dev/null | grep -E "user:nobody|mask"; ls -l px/d/f | cut -c1-11
