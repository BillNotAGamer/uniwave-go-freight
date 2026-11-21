import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { getCurrentSession, redirect } = vi.hoisted(() => ({
  getCurrentSession: vi.fn(),
  redirect: vi.fn((destination: string) => { throw new Error(`redirect:${destination}`); }),
}));

vi.mock("@/lib/auth/session", () => ({ getCurrentSession }));
vi.mock("next/navigation", () => ({ redirect, useRouter: () => ({}) }));
vi.mock("@/lib/auth/client", () => ({ authClient: {} }));

import LoginPage from "./page";

describe("login route authentication boundary", () => {
  beforeEach(() => vi.clearAllMocks());

  it("redirects an existing active session before rendering the form", async () => {
    getCurrentSession.mockResolvedValue({ user: { id: "local-session-fixture" } });
    await expect(LoginPage()).rejects.toThrow("redirect:/dashboard");
    expect(redirect).toHaveBeenCalledExactlyOnceWith("/dashboard");
  });

  it("renders the public form without a session or financial data", async () => {
    getCurrentSession.mockResolvedValue(null);
    const html = renderToStaticMarkup(await LoginPage());
    expect(redirect).not.toHaveBeenCalled();
    expect(html).toContain('autoComplete="username"');
    expect(html).toContain('autoComplete="current-password"');
    expect(html).toContain("Self-registration is disabled.");
    expect(html).not.toMatch(/Buying Rate|Gross Profit|Tax Configuration|Audit Log/);
  });
});
