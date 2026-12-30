import { formatNumber, texts } from "./i18n";
import { type Parts, partOn } from "./parts";

export interface Server {
  address: string;
  on: boolean;
}

export interface ServerStatus {
  address: string;
  online: number | null;
  stale: boolean;
  icon: string | null;
}

const NO_ICON = "/server-icon.svg";
const OWN_ICONS: Record<string, string> = { "redescreen.com": "/screen-icon.png" };

export function formatOnline(n: number | null): string {
  return n === null ? "—" : formatNumber(n);
}

export function serverName(address: string): string {
  return address.replace(/^https?:\/\//i, "").replace(/[/?#].*$/, "");
}

export function serverTooltip(status: ServerStatus): string {
  const name = serverName(status.address);
  if (status.stale) return texts().serverSilent(name, status.online === null ? null : formatNumber(status.online));
  return texts().serverOnline(name, formatOnline(status.online));
}

function serverElement(address: string): HTMLElement {
  const el = document.createElement("span");
  el.className = "server";
  el.dataset.address = address;
  const icon = document.createElement("img");
  icon.className = "server-icon";
  icon.dataset.part = "screen.icon";
  icon.alt = "";
  icon.addEventListener("error", () => {
    if (icon.getAttribute("src") !== NO_ICON) icon.src = NO_ICON;
  });
  const online = document.createElement("span");
  online.className = "num server-online";
  el.append(icon, online);
  return el;
}

export function renderServers(root: HTMLElement, statuses: ServerStatus[], parts: Parts) {
  root.hidden = statuses.length === 0;
  const word = root.querySelector("#online-word");
  const known = new Map(Array.from(root.querySelectorAll<HTMLElement>(".server"), (el) => [el.dataset.address, el]));
  const wanted = statuses.map(({ address }) => known.get(address) ?? serverElement(address));
  const current = Array.from(known.values());
  if (current.length !== wanted.length || wanted.some((el, i) => el !== current[i])) {
    current.forEach((el) => el.remove());
    root.prepend(...wanted);
    if (word) root.append(word);
  }
  statuses.forEach((status, i) => {
    const el = wanted[i];
    el.classList.toggle("stale", status.stale);
    el.title = serverTooltip(status);
    const icon = el.querySelector<HTMLImageElement>(".server-icon")!;
    icon.toggleAttribute("data-part-off", !partOn(parts, "screen.icon"));
    const source = status.icon ?? OWN_ICONS[status.address] ?? NO_ICON;
    if (el.dataset.icon !== source) {
      el.dataset.icon = source;
      icon.src = source;
    }
    const online = el.querySelector(".server-online")!;
    const text = formatOnline(status.online);
    if (online.textContent !== text) online.textContent = text;
  });
}

export function addServer(servers: Server[], address: string): Server[] {
  const clean = address.trim();
  return clean ? [...servers, { address: clean, on: true }] : servers;
}

export function renameServer(servers: Server[], index: number, address: string): Server[] {
  const clean = address.trim();
  return clean ? servers.map((server, i) => (i === index ? { ...server, address: clean } : server)) : servers.filter((_, i) => i !== index);
}
