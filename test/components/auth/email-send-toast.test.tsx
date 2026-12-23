import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { authDictionary } from "@/lib/i18n/auth.dictionary";
import { ApiError, DEFAULT_LANGUAGE } from "@/types";

const copy = authDictionary[DEFAULT_LANGUAGE];

const KEY = "3f0c1b1e-0000-4000-8000-000000000000";
const nav = vi.hoisted(() => ({ query: "", replace: vi.fn(), push: vi.fn() }));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: nav.push, replace: nav.replace }),
  useSearchParams: () => new URLSearchParams(nav.query),
}));

const actions = vi.hoisted(() => ({
  forgotPassword: { mutate: vi.fn(), isPending: false },
  resendVerifyEmail: { mutate: vi.fn(), isPending: false },
  verifyResetOtp: { mutate: vi.fn(), isPending: false },
}));
vi.mock("@/lib/services/auth.service", () => ({ useAuthActions: () => actions }));

vi.mock("sonner", () => ({ toast: { error: vi.fn(), success: vi.fn() } }));
import { toast } from "sonner";

import ForgotPass from "@/components/auth/forgot-pass";
import { ResendVerifyEmail } from "@/components/auth/resend-verify-email";
import { readResetSession, saveResetSession } from "@/lib/auth/reset-session";
import { VerifyOtp } from "@/components/auth/verify-otp";

type Options = { onSuccess: (raw: unknown) => void; onError: (e: Error) => void };
const lastOptions = (mutate: ReturnType<typeof vi.fn>) =>
  mutate.mock.calls.at(-1)![1] as Options;

const click = (name: string) =>
  fireEvent.click(screen.getByRole("button", { name }));

function sendForgot() {
  const { container } = render(<ForgotPass />);
  fireEvent.change(container.querySelector("#forgot-email")!, {
    target: { value: "a@b.co" },
  });
  click(copy.forgotPassword.submit);
  return lastOptions(actions.forgotPassword.mutate);
}

function sendVerifyLink() {
  const { container } = render(<ResendVerifyEmail />);
  fireEvent.change(container.querySelector("#resend-verify-email")!, {
    target: { value: "a@b.co" },
  });
  click(copy.verifyEmail.resendSubmit);
  return lastOptions(actions.resendVerifyEmail.mutate);
}

function resendForgot() {
  const first = sendForgot();
  act(() => first.onSuccess({ data: { ok: true, key: KEY } }));
  vi.mocked(toast.success).mockReset();
  passCooldown();
  click(copy.forgotPassword.resend);
  return lastOptions(actions.forgotPassword.mutate);
}

function resendOtp() {
  render(<VerifyOtp />);
  click(copy.verifyOtp.resendCode);
  return lastOptions(actions.forgotPassword.mutate);
}

/** Passes the 60s resend cooldown that starts with every sent code. */
const passCooldown = () => act(() => vi.advanceTimersByTime(61_000));

describe("email sending toasts", () => {
  afterEach(() => vi.useRealTimers());

  beforeEach(() => {
    vi.useFakeTimers();
    window.sessionStorage.clear();
    window.localStorage.clear();
    nav.query = `key=${KEY}`;
    nav.replace.mockReset();
    nav.push.mockReset();
    actions.verifyResetOtp.mutate.mockReset();
    actions.forgotPassword.mutate.mockReset();
    actions.resendVerifyEmail.mutate.mockReset();
    vi.mocked(toast.error).mockReset();
    vi.mocked(toast.success).mockReset();
  });

  describe.each([
    ["forgot password", sendForgot, copy.forgotPassword.sentToast],
    ["forgot password resend", resendForgot, copy.forgotPassword.resentToast],
    ["OTP resend", resendOtp, copy.verifyOtp.codeResent],
    ["verification link resend", sendVerifyLink, copy.verifyEmail.resendToast],
  ])("%s", (_name, send, successMessage) => {
    it("toasts on success", () => {
      const options = send();
      act(() => options.onSuccess({ data: { ok: true, key: KEY } }));
      expect(toast.success).toHaveBeenCalledExactlyOnceWith(successMessage);
      expect(toast.error).not.toHaveBeenCalled();
    });

    it.each([422, 500])("toasts exactly once on a %i failure", (status) => {
      const options = send();
      act(() => options.onError(new ApiError("Send failed", status)));
      expect(toast.error).toHaveBeenCalledExactlyOnceWith("Send failed");
      expect(toast.success).not.toHaveBeenCalled();
    });
  });

  it.each([
    ["forgot password", sendForgot],
    ["verification link resend", sendVerifyLink],
  ])("%s: shows an email 422 under the field only, without a toast", (_name, send) => {
    const options = send();
    const error = new ApiError("Validation failed", 422, {
      errors: [{ field: "email", message: "Vui lòng nhập email" }],
    } as never);
    act(() => options.onError(error));
    expect(screen.getByText("Vui lòng nhập email")).toBeInTheDocument();
    expect(toast.error).not.toHaveBeenCalled();
  });

  it("puts the key, not the email, in the OTP link and resends by key", () => {
    const options = sendForgot();
    act(() => options.onSuccess({ data: { ok: true, key: KEY } }));
    expect(
      screen.getByRole("link", { name: copy.forgotPassword.enterCode }),
    ).toHaveAttribute("href", `/verify-otp?key=${KEY}`);
    passCooldown();
    click(copy.forgotPassword.resend);
    expect(actions.forgotPassword.mutate.mock.calls.at(-1)![0]).toEqual({ key: KEY });
  });

  it("shows the stored email locked on the OTP page", () => {
    saveResetSession({ key: KEY, email: "a@b.co" });
    const { container } = render(<VerifyOtp />);
    expect(container.querySelector("#verify-email")).toBeDisabled();
    expect(container.querySelector("#verify-email")).toHaveValue("a@b.co");
  });

  it("does not show an email stored for another key", () => {
    saveResetSession({ key: "other", email: "a@b.co" });
    const { container } = render(<VerifyOtp />);
    expect(container.querySelector("#verify-email")).toBeNull();
    click(copy.verifyOtp.resendCode);
    expect(actions.forgotPassword.mutate.mock.calls.at(-1)![0]).toEqual({ key: KEY });
  });

  it.each(["", "key=broken", "email=a@b.co"])("sends query %j back to forgot-password", (query) => {
    nav.query = query;
    render(<VerifyOtp />);
    expect(nav.replace).toHaveBeenCalledWith("/forgot-password");
  });

  describe("verifying the code", () => {
    function submitCode() {
      const { container } = render(<VerifyOtp />);
      const first = container.querySelector('input[inputmode="numeric"]')!;
      fireEvent.paste(first, { clipboardData: { getData: () => "123456" } });
      fireEvent.submit(container.querySelector("form")!);
      return lastOptions(actions.verifyResetOtp.mutate);
    }

    it("calls the API and only moves on once the code is accepted", () => {
      const options = submitCode();
      expect(actions.verifyResetOtp.mutate.mock.calls[0][0]).toEqual({ key: KEY, otp: "123456" });
      expect(nav.push).not.toHaveBeenCalled();
      act(() => options.onSuccess({ data: { ok: true } }));
      expect(readResetSession()).toMatchObject({ key: KEY, otp: "123456" });
      expect(nav.push).toHaveBeenCalledWith("/reset-password");
    });

    it("shows a 422 on the code under the input only", () => {
      const options = submitCode();
      const error = new ApiError("Bad format", 422, {
        errors: [{ field: "otp", message: "Bad format" }],
      } as never);
      act(() => options.onError(error));
      expect(screen.getByText("Bad format")).toBeInTheDocument();
      expect(toast.error).not.toHaveBeenCalled();
    });

    it("toasts a wrong code (400) without an inline error and stays on the page", () => {
      const options = submitCode();
      act(() => options.onError(new ApiError("Wrong code", 400)));
      expect(toast.error).toHaveBeenCalledExactlyOnceWith("Wrong code");
      expect(screen.queryByText("Wrong code")).not.toBeInTheDocument();
      expect(nav.push).not.toHaveBeenCalled();
    });

    it("toasts when there were too many attempts", () => {
      const options = submitCode();
      act(() => options.onError(new ApiError("Too many", 429)));
      expect(toast.error).toHaveBeenCalledExactlyOnceWith("Too many");
      expect(nav.push).not.toHaveBeenCalled();
    });
  });

  describe("resending with the key flow", () => {
    const NEW_KEY = "3f0c1b1e-0000-4000-8000-00000000000f";
    const ok = (key: string) => ({ data: { ok: true, key } });
    const waiting = (s: number) => copy.verifyOtp.resendIn.replace("{s}", String(s));

    it("goes to the code step after resending from forgot-password", () => {
      const options = resendForgot();
      act(() => options.onSuccess(ok(KEY)));
      expect(nav.push).toHaveBeenCalledWith(`/verify-otp?key=${KEY}`);
    });

    it("keeps the cooldown of the last send on the OTP page and restarts it on resend", () => {
      saveResetSession({ key: KEY, email: "a@b.co", sentAt: Date.now() - 20_000 });
      render(<VerifyOtp />);
      expect(screen.getByRole("button", { name: waiting(40) })).toBeDisabled();
      act(() => vi.advanceTimersByTime(40_000));
      click(copy.verifyOtp.resendCode);
      act(() => lastOptions(actions.forgotPassword.mutate).onSuccess(ok(KEY)));
      act(() => vi.advanceTimersByTime(1000));
      expect(screen.getByRole("button", { name: waiting(59) })).toBeDisabled();
      expect(nav.replace).not.toHaveBeenCalled();
    });

    it("keeps the cooldown when the link is opened in another tab", () => {
      saveResetSession({ key: KEY, email: "a@b.co", sentAt: Date.now() - 20_000 });
      window.sessionStorage.clear(); // tab mới: không có sessionStorage của tab cũ
      render(<VerifyOtp />);
      expect(screen.getByRole("button", { name: waiting(40) })).toBeDisabled();
      expect(JSON.stringify({ ...window.localStorage })).not.toContain("a@b.co");
    });

    it("starts a new request with the email when the key expired", () => {
      saveResetSession({ key: KEY, email: "a@b.co", otp: "111111" });
      render(<VerifyOtp />);
      click(copy.verifyOtp.resendCode);
      act(() => lastOptions(actions.forgotPassword.mutate).onError(new ApiError("Expired", 400)));
      expect(toast.error).not.toHaveBeenCalled();
      expect(actions.forgotPassword.mutate.mock.calls.at(-1)![0]).toEqual({ email: "a@b.co" });
      act(() => lastOptions(actions.forgotPassword.mutate).onSuccess(ok(NEW_KEY)));
      expect(readResetSession()).toMatchObject({ key: NEW_KEY, email: "a@b.co", otp: undefined });
      expect(nav.replace).toHaveBeenCalledWith(`/verify-otp?key=${NEW_KEY}`);
      expect(toast.success).toHaveBeenCalledTimes(1);
    });

    it("returns to forgot-password when the key expired and no email is known", () => {
      render(<VerifyOtp />);
      click(copy.verifyOtp.resendCode);
      act(() => lastOptions(actions.forgotPassword.mutate).onError(new ApiError("Expired", 400)));
      expect(toast.error).toHaveBeenCalledExactlyOnceWith("Expired");
      expect(nav.replace).toHaveBeenCalledWith("/forgot-password");
    });

    it("does not retry on a 429", () => {
      saveResetSession({ key: KEY, email: "a@b.co" });
      render(<VerifyOtp />);
      click(copy.verifyOtp.resendCode);
      act(() => lastOptions(actions.forgotPassword.mutate).onError(new ApiError("Too many", 429)));
      expect(actions.forgotPassword.mutate).toHaveBeenCalledTimes(1);
      expect(toast.error).toHaveBeenCalledExactlyOnceWith("Too many");
    });
  });
});
