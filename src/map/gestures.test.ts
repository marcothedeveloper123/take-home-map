// @vitest-environment jsdom
import { beforeEach, describe, expect, it, type Mock, vi } from "vitest";
import { type Hands, listen } from "./gestures.ts";

let map: HTMLElement;
let land: HTMLElement;
let picked: ReturnType<typeof vi.fn<() => void>>;
let hands: { [K in keyof Hands]: Mock<Hands[K]> };

beforeEach(() => {
  document.body.innerHTML = "<div id='map'><i></i></div>";
  map = document.getElementById("map")!;
  land = map.querySelector("i")!;
  picked = vi.fn<() => void>();
  map.addEventListener("click", picked);
  hands = { grab: vi.fn<Hands["grab"]>(), move: vi.fn<Hands["move"]>(), zoom: vi.fn<Hands["zoom"]>(), twice: vi.fn<Hands["twice"]>() };
  listen(map, hands);
});

/** Sends an event and says whether the browser was told to keep out of it. */
function send(type: string, more: object = {}, target: EventTarget = land) {
  const e = Object.assign(new Event(type, { bubbles: true, cancelable: true }), more);
  target.dispatchEvent(e);
  return e.defaultPrevented;
}
const touch = (type: string, ...at: [number, number][]) => send(type, { touches: at.map(([clientX, clientY]) => ({ clientX, clientY, target: land })) });
const click = () => send("click", { detail: 1 });

describe("fingers on the map", () => {
  it("moves the map with one finger, and picks nothing", () => {
    touch("touchstart", [100, 100]);
    expect(touch("touchmove", [100, 40])).toBe(true);
    expect(hands.move).toHaveBeenCalledWith([[100, 100]], [[100, 40]]);
    touch("touchend");
    click();
    expect(picked).not.toHaveBeenCalled();
  });
  it("zooms with two fingers, keeps the browser from zooming the page, and picks nothing", () => {
    touch("touchstart", [100, 100]);
    expect(touch("touchstart", [100, 100], [200, 100])).toBe(true);
    expect(touch("touchmove", [80, 100], [220, 100])).toBe(true);
    expect(hands.move).toHaveBeenCalledWith([[100, 100], [200, 100]], [[80, 100], [220, 100]]);
    touch("touchend", [80, 100]);
    touch("touchend");
    click();
    expect(picked).not.toHaveBeenCalled();
  });
  it("lets a tap through, even from an unsteady finger", () => {
    touch("touchstart", [100, 100]);
    touch("touchmove", [103, 102]);
    expect(touch("touchend")).toBe(false);
    click();
    expect(picked).toHaveBeenCalledOnce();
    expect(hands.move).not.toHaveBeenCalled();
  });
  it("tells a double tap from two taps apart", () => {
    for (const at of [[100, 100], [104, 98]] as [number, number][]) {
      touch("touchstart", at);
      touch("touchend");
    }
    expect(hands.twice).toHaveBeenCalledWith([104, 98]);
    touch("touchstart", [300, 300]);
    touch("touchend");
    expect(hands.twice).toHaveBeenCalledOnce();
  });
});

describe("mouse and trackpad", () => {
  it("zooms with Ctrl or Command and the wheel, and leaves a plain wheel to the page", () => {
    expect(send("wheel", { deltaY: -10, deltaMode: 0, ctrlKey: false, metaKey: false })).toBe(false);
    expect(send("wheel", { deltaY: -10, deltaMode: 0, metaKey: true, clientX: 5, clientY: 6 })).toBe(true);
    expect(hands.zoom).toHaveBeenCalledExactlyOnceWith(Math.exp(0.1), [5, 6]);
  });
  it("follows a pinch in Safari", () => {
    send("gesturestart", { scale: 1, clientX: 5, clientY: 6 });
    expect(send("gesturechange", { scale: 1.5, clientX: 5, clientY: 6 })).toBe(true);
    expect(hands.zoom).toHaveBeenCalledWith(1.5, [5, 6]);
  });
  it("drags the map without picking, and still takes a click", () => {
    const mouse = { pointerType: "mouse", button: 0 };
    send("pointerdown", { ...mouse, clientX: 10, clientY: 10 });
    send("pointermove", { ...mouse, clientX: 40, clientY: 10 }, window);
    send("pointerup", mouse, window);
    click();
    expect(hands.move).toHaveBeenCalledWith([[10, 10]], [[40, 10]]);
    expect(picked).not.toHaveBeenCalled();
  });
});
