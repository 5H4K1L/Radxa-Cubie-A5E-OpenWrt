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
2. Full OpenWrt image (LuCI, Tailscale + kmod-tun + ca-bundle baked in) —
   next step, after the U-Boot milestone is verified.

Note: official OpenWrt SNAPSHOT has no AIC8800 Wi-Fi driver package, so
onboard Wi-Fi is not expected in the OpenWrt image unless a driver is added
later. Ethernet is the primary interface.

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
