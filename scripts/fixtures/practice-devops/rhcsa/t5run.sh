R=$HOME/c3alma/root; cp fx/* $R/fx/
unshare -r --mount-proc -f --pid chroot $R /bin/bash /fx/t5.sh 2>&1
