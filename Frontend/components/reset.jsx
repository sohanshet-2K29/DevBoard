import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function Reset() {
  const [step, setStep] = useState("email");
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newpassword, setNewPassword] = useState("");

  const sendOtp = async (e) => {
    e.preventDefault();

    try {
      const { data } = await axios.post("/api/sendotp", {
        email,
      });

      if (data.success) {
        setStep("otp");
      } else {
        alert(data.message);
      }
    } catch (err) {
      console.error("OTP sending failed:", err);
      alert(err.response?.data?.message || "Unable to send OTP. Please try again.");
    }
  };

  const verifyOtp = async (e) => {
    e.preventDefault();

    if (!/^\d{6}$/.test(otp)) {
      alert("Enter a valid 6-digit OTP");
      return;
    }

    try {
      const { data } = await axios.post("/api/verifyotp", {
        email,
        otp,
      });

      if (data.success) {
        setOtp("");
        setStep("password");
      } else {
        alert(data.message);
      }
    } catch (err) {
      console.error("OTP verification failed:", err);
      alert(err.response?.data?.message || "Unable to verify OTP. Please try again.");
    }
  };

  const resetPassword = async (e) => {
    e.preventDefault();

    if (newpassword.length < 8) {
      alert("Password must be at least 8 characters long");
      return;
    }

    try {
      const { data } = await axios.post("/api/resetpass", {
        email,
        newpassword,
      });

      if (data.success) {
        alert("Password updated successfully");
        navigate("/login", { replace: true });
      } else {
        alert(data.message);
      }
    } catch (err) {
      console.error("Password reset failed:", err);
      alert(err.response?.data?.message || "Unable to reset password. Please try again.");
    }
  };

  return (
    <main className="min-h-[calc(100vh-5rem)] bg-linear-to-br from-purple-50 via-white to-orange-50 px-4 py-12">
      <div className="mx-auto max-w-lg">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-purple-600 text-2xl text-white shadow-lg shadow-purple-200">
            <span aria-hidden="true">🔒</span>
          </div>

          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-purple-600">
            Account recovery
          </p>

          <h1 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
            {step === "email" && "Reset your password"}
            {step === "otp" && "Verify your identity"}
            {step === "password" && "Create a new password"}
          </h1>

          <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-gray-500">
            {step === "email" && "Enter your email and we’ll send you a secure verification code."}
            {step === "otp" && "Check your inbox and enter the code we sent you."}
            {step === "password" && "Choose a strong password to keep your account secure."}
          </p>
        </div>

        <form
          className="flex w-full flex-col gap-5 rounded-2xl border border-gray-100 bg-white p-6 shadow-xl shadow-purple-100 sm:p-8"
          onSubmit={
            step === "email"
              ? sendOtp
              : step === "otp"
              ? verifyOtp
              : resetPassword
          }
        >
          {step === "email" && (
            <label className="flex flex-col gap-2 text-sm font-medium text-gray-700">
              Email address
              <input
                type="email"
                placeholder="you@example.com"
                className="rounded-lg border border-gray-200 bg-gray-50 p-3.5 text-black outline-none transition placeholder:text-gray-400 focus:border-purple-500 focus:bg-white focus:ring-2 focus:ring-purple-100"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </label>
          )}

          {step === "otp" && (
            <label className="flex flex-col gap-2 text-sm font-medium text-gray-700">
              Verification code
              <input
                type="text"
                inputMode="numeric"
                placeholder="Enter OTP"
                maxLength={6}
                className="rounded-lg border border-gray-200 bg-gray-50 p-3.5 text-center text-lg tracking-[0.35em] text-black outline-none transition placeholder:tracking-normal placeholder:text-gray-400 focus:border-purple-500 focus:bg-white focus:ring-2 focus:ring-purple-100"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                required
              />
            </label>
          )}

          {step === "password" && (
            <label className="flex flex-col gap-2 text-sm font-medium text-gray-700">
              New password
              <input
                type="password"
                placeholder="Enter a new password"
                minLength={8}
                className="rounded-lg border border-gray-200 bg-gray-50 p-3.5 text-black outline-none transition placeholder:text-gray-400 focus:border-purple-500 focus:bg-white focus:ring-2 focus:ring-purple-100"
                value={newpassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
            </label>
          )}

          <button
            type="submit"
            className="rounded-lg bg-purple-600 py-3 font-semibold text-white shadow-md shadow-purple-200 transition hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2"
          >
            {step === "email"
              ? "Send OTP"
              : step === "otp"
              ? "Verify OTP"
              : "Reset Password"}
          </button>
        </form>
      </div>
    </main>
  );
}