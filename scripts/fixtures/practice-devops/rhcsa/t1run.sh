R=$HOME/c3alma/root; mkdir -p $R/fx; cp fx/* $R/fx/
unshare -r --mount-proc -f --pid chroot $R /bin/bash /fx/t1.sh 2>&1
