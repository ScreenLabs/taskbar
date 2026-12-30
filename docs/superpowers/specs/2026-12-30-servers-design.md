# Servers item

## Intent

The bar shows how many players are on Screen. The owner wants Hero Idle's count beside it, and wants
to choose the servers himself, from Settings, instead of editing `config.toml`.

## Decided with the owner

- One bar item, "Servidores", with a list of servers that sit and move together.
- Hero Idle gets a public address, `https://heroidle.com.br/online`, published right away. It says the
  number and the icon, never who is online.

## Approaches

1. **One item with a list (chosen).** Any number of servers, one place to edit them.
2. A second fixed item for Hero Idle. Each has its own place on the bar, but a third server needs code.
3. Reading Hero Idle through a logged-in session. No server change, but it needs an account on every
   PC that runs the bar; left out.

## Design

- Config `[[servers]]` with `address` and `on`. Default: `redescreen.com` and
  `https://heroidle.com.br/online`. An old `screen_host` becomes the first server and leaves the file.
  Entries that cannot be read are skipped without touching other settings; repeated or empty
  addresses are dropped. An empty list hides the item.
- `http://` or `https://` is a web address: the answer is JSON with the number in `online`,
  `players.online` or `players`, or only the number. `icon` or `favicon` is a `data:image/` or an
  address, which may be relative.
- Anything else is a Minecraft address: a domain, an IP, with or without a port. A given port skips
  the SRV lookup.
- Servers are asked side by side, so a slow one does not hold the others. One that does not answer
  keeps its last number, faded.
- Changing the list asks again at once. An answer for a server that has already left is ignored.
- On the bar: icon and number of each server, then one "online" for all. The existing pieces
  (`screen.icon`, `screen.word`) hold for every server.
- In Settings, clicking Servidores shows a row per server (address, current number, on/off, remove)
  and a field to add one.
- The item is still called `screen` in `order`, `show` and `parts`, so nobody loses their setup.

## Plan

1. `servers.rs`: address parsing, web answer, statuses. `mcping.rs`: explicit port. `config.rs`: list
   and migration.
2. `lib.rs`: poller with a wake-up, `servers` in the snapshot and as an event.
3. Bar: `renderServers`. Settings: the list editor. Texts in both languages.
4. README, CHANGELOG, both suites, and a look at the real app.
