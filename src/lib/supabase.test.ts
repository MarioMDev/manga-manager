import { describe, it, expect, vi, beforeEach } from "vitest";

beforeEach(() => {
  vi.resetModules();
});

describe("supabase", () => {
  it("exports null and isConfigured false when env vars are missing", async () => {
    const mod = await import("./supabase");
    expect(mod.supabase).toBeNull();
    expect(mod.isConfigured()).toBe(false);
  });

  it("creates client and isConfigured true when env vars are set", async () => {
    vi.stubEnv("PUBLIC_SUPABASE_URL", "https://test.supabase.co");
    vi.stubEnv("PUBLIC_SUPABASE_ANON_KEY", "test-key");
    const mod = await import("./supabase");
    expect(mod.supabase).not.toBeNull();
    expect(mod.isConfigured()).toBe(true);
  });
});
