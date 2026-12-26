#!/bin/bash
# telefon.sh <apk>: sanal telefonu açar, denemeyi çalıştırır, çıktıyı cikti/ altına yazar
mkdir -p cikti; exec > >(tee cikti/kosu.txt) 2>&1
sudo rm -rf /usr/share/dotnet /opt/ghc /usr/local/share/powershell & nproc; free -g | head -2; ls -l /dev/kvm
echo 'KERNEL=="kvm", GROUP="kvm", MODE="0666", OPTIONS+="static_node=kvm"' | sudo tee /etc/udev/rules.d/99-kvm.rules
sudo udevadm control --reload-rules; sudo udevadm trigger --name-match=kvm; sleep 1; sudo chmod 666 /dev/kvm; ls -l /dev/kvm
export PATH=$ANDROID_HOME/cmdline-tools/latest/bin:$ANDROID_HOME/emulator:$ANDROID_HOME/platform-tools:$PATH
IMG="system-images;android-${SURUM:-35};google_apis;x86_64"
yes 2>/dev/null | sdkmanager --install emulator platform-tools "$IMG" | tail -3; date
echo no | avdmanager create avd -n t -d pixel_6 -k "$IMG"; sed -i '/disk.dataPartition.size/d' $(find ~ -name config.ini -path '*t.avd*' | head -1); echo 'disk.dataPartition.size=3G' >> $(find ~ -name config.ini -path '*t.avd*' | head -1); df -h / | tail -1; export ANDROID_AVD_HOME=${ANDROID_AVD_HOME:-$(dirname $(find ~ -name t.avd -maxdepth 5 | head -1))}; echo avd $ANDROID_AVD_HOME
emulator -accel-check
nohup emulator -avd t -no-window -no-audio -no-boot-anim -no-snapshot -gpu swiftshader_indirect -memory 3072 -cores $(nproc) -timezone Europe/Istanbul >cikti/emu.txt 2>&1 &
for i in $(seq 48); do sleep 5; [ "$(timeout 5 adb shell getprop sys.boot_completed 2>/dev/null | tr -d '\r')" = 1 ] && break; done; date; adb devices; tail -5 cikti/emu.txt
[ "$(timeout 5 adb shell getprop sys.boot_completed | tr -d '\r')" = 1 ] || { echo AÇILMADI; exit 1; }
adb shell settings put secure immersive_mode_confirmations confirmed
# açılıştan sonraki yoğunluk geçsin: yük düşene kadar en çok 100 sn bekle
sleep 10; for i in $(seq 18); do y=$(timeout 5 adb shell cat /proc/loadavg | cut -d. -f1); [ "${y:-9}" -lt 5 ] && break; sleep 5; done; echo yük $(timeout 5 adb shell cat /proc/loadavg)
timeout 1700 python3 -u deneme/dene.py $1; s=$?; sleep 1; exit $s
