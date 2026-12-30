import { beforeEach, describe, expect, it } from "vitest";
import { setLang } from "./i18n";
import { type ServerStatus, addServer, renameServer, renderServers, serverName, serverTooltip } from "./servers";

const screen: ServerStatus = { address: "redescreen.com", online: 334, stale: false, icon: null };
const hero: ServerStatus = { address: "https://heroidle.com.br/online", online: 57, stale: false, icon: "https://heroidle.com.br/p/icone.png" };

function item(): HTMLElement {
  const root = document.createElement("div");
  root.innerHTML = '<span id="online-word">online</span>';
  return root;
}

function icons(root: HTMLElement): (string | null)[] {
  return Array.from(root.querySelectorAll(".server-icon"), (icon) => icon.getAttribute("src"));
}

describe("renderServers", () => {
  beforeEach(() => setLang("pt"));

  it("draws every server before a single word", () => {
    const root = item();
    renderServers(root, [screen, hero], {});
    expect(root.textContent).toBe("33457online");
    expect(icons(root)).toEqual(["/screen-icon.png", "https://heroidle.com.br/p/icone.png"]);
  });

  it("keeps the elements when only numbers change", () => {
    const root = item();
    renderServers(root, [screen, hero], {});
    const before = Array.from(root.querySelectorAll(".server"));
    renderServers(root, [{ ...screen, online: 335 }, hero], {});
    expect(Array.from(root.querySelectorAll(".server"))).toEqual(before);
    expect(root.querySelector(".server-online")!.textContent).toBe("335");
  });

  it("follows a new order and drops who left", () => {
    const root = item();
    renderServers(root, [screen, hero], {});
    renderServers(root, [hero, screen], {});
    expect(root.textContent).toBe("57334online");
    renderServers(root, [hero], {});
    expect(root.textContent).toBe("57online");
    renderServers(root, [], {});
    expect(root.hidden).toBe(true);
  });

  it("hides every icon when that piece is off", () => {
    const root = item();
    renderServers(root, [screen, hero], { "screen.icon": false });
    expect(Array.from(root.querySelectorAll(".server-icon"), (icon) => icon.hasAttribute("data-part-off"))).toEqual([true, true]);
  });

  it("uses the plain icon when a server has none or its own does not open", () => {
    const root = item();
    renderServers(root, [{ ...screen, address: "outro.com" }, hero], {});
    root.querySelectorAll(".server-icon")[1].dispatchEvent(new Event("error"));
    expect(icons(root)).toEqual(["/server-icon.svg", "/server-icon.svg"]);
    renderServers(root, [{ ...screen, address: "outro.com" }, hero], {});
    expect(icons(root)[1]).toBe("/server-icon.svg");
  });
});

describe("server texts", () => {
  beforeEach(() => setLang("pt"));

  it("names a server by its host", () => {
    expect(serverName("https://heroidle.com.br/online?x=1")).toBe("heroidle.com.br");
    expect(serverName("1.2.3.4:25570")).toBe("1.2.3.4:25570");
  });

  it("says when a server is silent", () => {
    expect(serverTooltip(hero)).toBe("heroidle.com.br: 57 online");
    expect(serverTooltip({ ...hero, stale: true })).toBe("heroidle.com.br: sem resposta, o último número foi 57");
    expect(serverTooltip({ ...hero, online: null, stale: true })).toBe("heroidle.com.br: sem resposta");
  });
});

describe("server list", () => {
  const list = [{ address: "a", on: false }, { address: "b", on: true }];

  it("adds, renames and removes by clearing the address", () => {
    expect(addServer(list, " c ")).toEqual([...list, { address: "c", on: true }]);
    expect(addServer(list, "  ")).toEqual(list);
    expect(renameServer(list, 0, "z")).toEqual([{ address: "z", on: false }, list[1]]);
    expect(renameServer(list, 0, " ")).toEqual([list[1]]);
  });
});
