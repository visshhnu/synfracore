set -e
D=$HOME/c3alma; mkdir -p $D; cd $D
[ -f alma.tar.xz ] || curl -fsSL -o alma.tar.xz https://raw.githubusercontent.com/AlmaLinux/container-images/319b1c7681d3f02b3225667cc198734bc46769f0/default/amd64/almalinux-10-default-amd64.tar.xz
sha256sum alma.tar.xz
mkdir -p root && unshare -r tar -xJf alma.tar.xz -C root 2>&1 | tail -2
cp /etc/resolv.conf root/etc/resolv.conf
cat root/etc/os-release | head -4
unshare -r --mount-proc -f --pid chroot root /bin/bash -c 'dnf -y -q --setopt=tsflags= install man-db man-pages lvm2 firewalld NetworkManager policycoreutils-python-utils tuned flatpak cronie at chrony autofs nfs-utils xfsprogs dosfstools e2fsprogs openssh-clients openssh-server tar gzip bzip2 sudo shadow-utils procps-ng psmisc util-linux parted acl systemd selinux-policy-targeted grub2-tools 2>&1 | tail -5; rpm -q systemd firewalld NetworkManager lvm2 tuned flatpak dnf | head -10'
