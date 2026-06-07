import { describe, it, expect, vi, beforeEach } from "vitest";

// Need to reset modules between tests since network.ts has module-level side effects
beforeEach(() => {
  vi.resetModules();
});

describe("network", () => {
  it("isOnline returns false when navigator.onLine is false", async () => {
    vi.stubGlobal("navigator", { onLine: false });
    vi.stubGlobal("window", {
      addEventListener: vi.fn(),
    });
    const mod = await import("./network");
    expect(mod.isOnline()).toBe(false);
  });

  it("isOnline returns true when navigator.onLine is true", async () => {
    vi.stubGlobal("navigator", { onLine: true });
    vi.stubGlobal("window", {
      addEventListener: vi.fn(),
    });
    const mod = await import("./network");
    expect(mod.isOnline()).toBe(true);
  });

  it("registers event listeners on window", async () => {
    const addEventListener = vi.fn();
    vi.stubGlobal("navigator", { onLine: true });
    vi.stubGlobal("window", { addEventListener });
    await import("./network");
    expect(addEventListener).toHaveBeenCalledWith("online", expect.any(Function));
    expect(addEventListener).toHaveBeenCalledWith("offline", expect.any(Function));
  });

  it("onNetworkChange adds and removes listeners", async () => {
    vi.stubGlobal("navigator", { onLine: true });
    vi.stubGlobal("window", { addEventListener: vi.fn() });
    const mod = await import("./network");
    const fn = vi.fn();
    const unsub = mod.onNetworkChange(fn);
    expect(typeof unsub).toBe("function");
    unsub();
  });
});
