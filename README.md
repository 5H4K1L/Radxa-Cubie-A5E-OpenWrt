<div align="center">

# Radxa Cubie A5E — OpenWrt

**All-in-one OpenWrt firmware for the Radxa Cubie A5E (1 GB)**
*Wired-only main router · LuCI + Vantage · Tailscale · AdGuard Home · SQM/cake*

[![Latest release](https://img.shields.io/github/v/release/5H4K1L/Radxa-Cubie-A5E-OpenWrt?style=flat-square&color=C8EC2E&labelColor=1a1a1a)](https://github.com/5H4K1L/Radxa-Cubie-A5E-OpenWrt/releases)
[![Build](https://img.shields.io/github/actions/workflow/status/5H4K1L/Radxa-Cubie-A5E-OpenWrt/build.yml?style=flat-square&color=C8EC2E&labelColor=1a1a1a&label=build)](https://github.com/5H4K1L/Radxa-Cubie-A5E-OpenWrt/actions)
[![Target](https://img.shields.io/badge/target-sunxi%2Fcortexa53-C8EC2E?style=flat-square&labelColor=1a1a1a)](#hardware)
[![RAM](https://img.shields.io/badge/RAM-1%20GB-C8EC2E?style=flat-square&labelColor=1a1a1a)](#the-1-gb-dram-timing)

[**⬇ Download the latest image**](https://github.com/5H4K1L/Radxa-Cubie-A5E-OpenWrt/releases/latest)

</div>

---

## Overview

Custom [OpenWrt](https://openwrt.org) **SNAPSHOT** builds for the
**Radxa Cubie A5E** single-board computer, based on the official
`sunxi/cortexa53` target and the `radxa_cubie-a5e` device profile.

The board runs as a **wired-only main router**: it dials PPPoE, filters DNS,
shapes traffic and stays reachable over Tailscale, while a separate access
point provides Wi-Fi. Everything needed is baked into the image — flash it,
restore your config backup, and it is ready. No post-flash package hunting.

> **Status:** build #17 was flashed and boot-tested on real hardware
> (including working AIC8800 Wi-Fi in that build). The latest build (#18)
> deliberately removes the Wi-Fi driver and adds the tools below; it built
> successfully but has not been hardware-tested yet.

## Highlights

| | |
|---|---|
| 🖥️ **LuCI + Vantage** | Dark, modern admin UI ([luci-theme-vantage](https://github.com/anothaDev/luci-theme-vantage), GPL-3.0), built from source with its signed update feed included |
| 🔐 **Tailscale** | Reach the router from anywhere, even behind CGNAT — device-based firewall zone preconfigured |
| 🛡️ **AdGuard Home** | Network-wide ad/tracker blocking on DNS port 53, one click from LuCI *Services* |
| 🚦 **SQM / cake** | Bufferbloat control pre-enabled (83/84 Mbps), kernel modules baked in |
| ☁️ **Cloudflare Tunnel** | `cloudflared` + LuCI app ready for your own token |
| 📊 **Monitoring** | vnStat + nlbwmon bandwidth accounting, collectd statistics graphs, watchcat auto-recovery |
| 🧠 **zram** | 256 MB compressed swap in RAM — kind to the 1 GB board and the SD card |
| 🧰 **Tools included** | tcpdump, iperf3, speedtest-go, dig, mtr, tmux, TCP BBR, htop/btop, rsync, SFTP |

## Hardware

| | Radxa Cubie A5E (this build) |
|---|---|
| SoC | Allwinner A527, octa-core Cortex-A55 |
| RAM | **1 GB** (custom DRAM timing, see below) |
| Storage | microSD — ext4 + squashfs images, 512 MB rootfs partition |
| Ethernet | 2 × Gigabit (`eth0` LAN, `eth1` WAN) |
| Wi-Fi | **Not included** in the latest build — wired-only by design |

> Official OpenWrt **stable** does not ship this board yet; these builds
> track official **SNAPSHOT** (main), which does.

## Download, flash & update

Two images are built (sunxi has no separate `*-sysupgrade` file — the
sdcard image itself is what sysupgrade flashes):

| Image | Use |
|---|---|
| `openwrt-sunxi-cortexa53-radxa_cubie-a5e-ext4-sdcard.img.gz` | **First install / recovery** — write to microSD |
| `openwrt-sunxi-cortexa53-radxa_cubie-a5e-squashfs-sdcard.img.gz` | **Update** — LuCI *System → Backup / Flash Firmware*, keep settings |

**First install**

1. Grab the ext4 image from the
   [**latest release**](https://github.com/5H4K1L/Radxa-Cubie-A5E-OpenWrt/releases/latest)
   and verify it against `sha256sums.txt`.
2. Write it to a microSD card (e.g. with balenaEtcher, Rufus or `dd`).
3. Boot the board, then restore your config backup — personal settings
   (PPPoE credentials, root password, Tailscale identity, tunnel token) are **never** baked into the image.
4. Optional on ext4: resize the rootfs partition to fill the card
   (`parted` + `resize2fs` are included).

**Updating (sysupgrade)**

Once running, update without removing the SD card: download the
**squashfs** image from a newer release and flash it in LuCI
*System → Backup / Flash Firmware* with **Keep settings** checked
(or `sysupgrade <image>` over SSH). Settings survive; packages you
installed yourself afterwards do not — everything in the table above
is baked in, so normally nothing needs reinstalling.

**Switching from ext4 to squashfs (one time)**

Back up your config first (LuCI *System → Backup / Flash Firmware →
Generate archive*). Then either write the squashfs image to the SD
card once and restore the backup, or sysupgrade to it with
Keep settings. After that one switch, every update is a plain
sysupgrade. Squashfs also gives you a working factory reset; the
512 MB rootfs partition holds the system plus a writable overlay,
so no rootfs resizing is needed.

## Network defaults

First boot configures the board as a main router:

| Interface | Port | Default |
|---|---|---|
| WAN | `eth1` | DHCP client (switch to PPPoE in LuCI if your ISP needs it) |
| LAN | `eth0` (`br-lan`) | `192.168.11.1/24`, DHCP with gateway/DNS = router |
| DNS | — | AdGuard Home pre-configured on `53` (plain upstream `1.1.1.1`/`8.8.8.8`), dnsmasq on `5353`, DHCP fallback DNS `1.1.1.1`/`8.8.8.8` |
| IPv6 | LAN | RA/DHCPv6 off by default |
| Tailscale | `tailscale0` | Device-based firewall zone, ready after `tailscale up` |

> **DNS works out of the box:** AdGuard Home ships pre-configured
> (DNS on `53`, plain upstream `1.1.1.1` / `8.8.8.8`, dnsmasq on
> `5353` for DHCP/`.lan`) — no setup wizard on first boot, so a second
> router or LAN client gets working internet as soon as PPPoE/WAN is
> up. DHCP also hands out `1.1.1.1` / `8.8.8.8` as fallback DNS, so
> name resolution still works if AdGuard is stopped (some clients may
> use the fallback directly and bypass filtering). No AdGuard admin
> user is baked in — open `http://192.168.11.1:1234` after flashing
> and set an admin username/password right away.

> ⚠️ **Management access:** SSH (22) and LuCI (80/443) are allowed from the
> WAN side in the first-boot defaults, for easy setup behind another router.
> Do **not** plug `eth1` straight into an untrusted network or the open
> internet without first removing the `Allow-SSH-from-WAN` /
> `Allow-LuCI-from-WAN` firewall rules — and set a root password immediately.

## What's baked in

Everything below is in the image; no `apk add` needed after flashing.
Kernel modules are baked in on purpose — a custom SNAPSHOT has no matching
kmod feed, so they cannot be installed later.

<details>
<summary><b>Full package list</b></summary>

- **Admin UI:** LuCI (SSL), Vantage theme + app, firewall, package manager,
  statistics, ttyd terminal, Cloudflare Tunnel and SQM apps,
  AdGuard Home shortcut under *Services*
- **Core network:** dnsmasq, firewall4, PPPoE (`ppp-mod-pppoe`)
- **VPN / tunnel / DNS:** Tailscale + `kmod-tun`, AdGuard Home, cloudflared
- **QoS:** SQM scripts, `kmod-sched-cake`, `kmod-ifb`
- **Accounting & recovery:** vnstat2, nlbwmon, watchcat
- **Monitoring:** collectd (cpu/interface/load/memory/network) + rrdtool
- **Network tools:** tcpdump, iperf3, speedtest-go, ethtool, curl,
  wget-ssl, rsync, OpenSSH SFTP server, bind-dig, mtr, tmux, `kmod-tcp-bbr`
- **Utilities:** nano, htop, btop, openssl-util, usbutils
- **Storage:** block-mount, e2fsprogs, resize2fs, parted, losetup
- **Memory:** `kmod-zram` + `zram-swap` (256 MB), RAM tmpfs tuning
  (`/tmp` capped at 256 MB, `/var/log` 64 MB)

Post-flash defaults are baked in too (`94-postflash-defaults`): SQM
enabled, AdGuard/dnsmasq port split, DHCP gateway/DNS options, IPv6 RA
off, LuCI AdGuard shortcut and tmpfs tuning — so a reflash does not mean
redoing the setup by hand.

</details>

> **Note:** do not run a full `apk upgrade` on this custom SNAPSHOT —
> kernel/base packages will not match the public feed. Install individual
> userland packages instead.

## The 1 GB DRAM timing

The 1 GB variant needs board-specific DRAM timing in U-Boot, carried over
from
[5H4K1L/Radxa-Cubie-A5E-ImmortalWrt](https://github.com/5H4K1L/Radxa-Cubie-A5E-ImmortalWrt),
where it was boot-tested on the 1 GB board:

```text
TPR6  = 0x3a000000
TPR10 = 0x882f3333
TPR11 = 0xe6e6e2e3
TPR12 = 0x38383031
```

The workflow injects these values and **verifies all four** in the built
U-Boot before publishing a release. Do not apply them to other RAM
variants without testing.

## Building it yourself

Builds run on GitHub Actions — fork the repo and run the workflow, or
trigger it manually from the *Actions* tab:

| Workflow | What it does |
|---|---|
| [`build.yml`](.github/workflows/build.yml) | Clones official OpenWrt SNAPSHOT, injects the DRAM timing, applies [`configs/cubie-a5e.config`](configs/cubie-a5e.config) and the [`files/`](files) overlay, builds the ext4 + squashfs images and publishes a release |
| [`uboot.yml`](.github/workflows/uboot.yml) | Builds TF-A (BL31) + standalone U-Boot with the 1 GB timing, verifies the TPR values, uploads `u-boot-sunxi-with-spl.bin` |

```text
configs/            package selection (cubie-a5e.config)
files/              rootfs overlay — first-boot defaults, SQM config,
                    AdGuard shortcut, Vantage feed key, tmpfs tuning
patches/uboot/      1 GB DRAM timing patch
.github/workflows/  build + U-Boot workflows
```

## Related projects

- [**Radxa-Cubie-A5E-ImmortalWrt**](https://github.com/5H4K1L/Radxa-Cubie-A5E-ImmortalWrt)
  — ImmortalWrt build for the same board, with working 5 GHz Wi-Fi
- [**Kali-Cubie-A5E**](https://github.com/5H4K1L/Kali-Cubie-A5E)
  — headless Kali Linux CLI (arm64) SD-card image for the Cubie A5E

## Credits & license

- [OpenWrt](https://openwrt.org), U-Boot and TF-A retain their respective
  licenses.
- LuCI Vantage theme/app by
  [anothaDev](https://github.com/anothaDev/luci-theme-vantage) (GPL-3.0).
- DRAM timing and board bring-up from the
  [ImmortalWrt sibling repo](https://github.com/5H4K1L/Radxa-Cubie-A5E-ImmortalWrt).

Use at your own risk — this is a personal build for one specific board
variant, shared as-is.

<div align="center">


</div>
