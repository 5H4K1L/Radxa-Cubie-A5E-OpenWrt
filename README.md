# Radxa Cubie A5E — OpenWrt

OpenWrt builds for the **Radxa Cubie A5E (1 GB RAM)** based on the official
OpenWrt SNAPSHOT `sunxi/cortexa53` target, device profile `radxa_cubie-a5e`.

The board-specific 1 GB DRAM timing and U-Boot patches come from
[5H4K1L/Radxa-Cubie-A5E-ImmortalWrt](https://github.com/5H4K1L/Radxa-Cubie-A5E-ImmortalWrt),
where they were boot-tested on the 1 GB board:

- TPR6 = `0x3a000000`
- TPR10 = `0x882f3333`
- TPR11 = `0xe6e6e2e3`
- TPR12 = `0x38383031`

Do not apply these values to other RAM variants without testing.

## Status

1. **U-Boot first** — `.github/workflows/uboot.yml` builds TF-A (BL31) and a
   standalone U-Boot with the 1 GB DRAM timing, verifies the four TPR values
   in the generated `.config`, and uploads `u-boot-sunxi-with-spl.bin` as a
   workflow artifact.
2. Full OpenWrt image, ext4 sdcard only, with the all-in-one package set
   below baked in. Rootfs partition is 512 MB (resize to the full SD card
   after flashing if wanted).

Note: official OpenWrt SNAPSHOT has no AIC8800 Wi-Fi driver package, so
onboard Wi-Fi is not expected in the OpenWrt image unless a driver is added
later. Ethernet is the primary interface.

## Baked-in packages

Everything is built into the image; no post-flash `apk add` needed:

- **LuCI** + **Vantage theme/app**
  ([anothaDev/luci-theme-vantage](https://github.com/anothaDev/luci-theme-vantage),
  GPL-3.0, added as a pinned extra feed in the workflow and built from
  source; its signed apk repository key/feed are also included in the image
  so Vantage can be updated later with `apk upgrade`)
- LuCI apps: firewall, package manager, statistics, ttyd terminal,
  Cloudflare Tunnel, SQM
- **Tailscale** (+ kmod-tun), **AdGuard Home**, **cloudflared**
- **SQM QoS** (cake: `kmod-sched-cake`, `kmod-ifb`, `sqm-scripts`)
- Base network: dnsmasq, firewall4, PPPoE (`ppp-mod-pppoe`)
- Network tools: tcpdump, iperf3, speedtest-go, ethtool, curl, wget-ssl,
  rsync, openssh-sftp-server
- Utilities: nano, htop, btop, openssl-util, usbutils
- Monitoring: collectd (cpu/interface/iwinfo/load/memory/network/rrdtool)
  + rrdtool1
- Storage: block-mount, e2fsprogs, resize2fs, parted, losetup

Personal configuration (PPPoE credentials, root password, Tailscale
identity, AdGuard settings) is **not** in the image — restore it from a
config backup after flashing.

## Network defaults

First boot (`files/etc/uci-defaults/99-cubie-network`) configures:

- **WAN `eth1`** — DHCP client. Plug it into the main Xiaomi router's LAN;
  it gets a `192.168.10.x` lease and the board is reachable from the
  Xiaomi network.
- **LAN `br-lan` (`eth0`)** — `192.168.1.1/24` for direct access.
- **SSH (22) and LuCI (80/443) allowed from the WAN side**, so the board
  can be managed from the Xiaomi network.

> Warning: because management is open on the WAN side, do not plug `eth1`
> straight into an untrusted network or the open internet without removing
> the `Allow-SSH-from-WAN` / `Allow-LuCI-from-WAN` firewall rules first.

## License

OpenWrt, U-Boot and TF-A retain their respective licenses.
