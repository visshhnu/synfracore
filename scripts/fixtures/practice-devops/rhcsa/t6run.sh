R=$HOME/c3alma/root; cp fx/* $R/fx/; unshare -r chroot $R /bin/bash /fx/t6.sh 2>&1
