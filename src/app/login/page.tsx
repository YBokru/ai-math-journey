"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "signup">("signup");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setLoading(true);

    try {
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        router.push("/setup");
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;

        // Load the parent's existing child profile if one exists
        if (data.user) {
          const { data: parent } = await supabase
            .from("parents")
            .select("id")
            .eq("auth_user_id", data.user.id)
            .single();

          if (parent) {
            const { data: student } = await supabase
              .from("students")
              .select("id, nickname")
              .eq("parent_id", parent.id)
              .limit(1)
              .single();

            if (student) {
              localStorage.setItem("activeStudentId", student.id);
              localStorage.setItem("activeStudentName", student.nickname);
              router.push("/");
              return;
            }
          }
        }
        router.push("/setup");
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Authentication failed.";
      setErrorMsg(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-b from-sky-50 to-white p-6 flex items-center justify-center">
      <div className="w-full max-w-md bg-white p-8 rounded-3xl shadow-md border-2 border-sky-100 space-y-6">
        <div className="text-center space-y-1">
          <h1 className="text-2xl font-extrabold text-indigo-700">
            {mode === "signup" ? "Create Parent Account" : "Parent Sign In"}
          </h1>
          <p className="text-sm text-slate-600">
            Keep your child&apos;s math progress private and saved across
            devices.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1">
              Parent Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="parent@example.com"
              className="w-full p-3 rounded-xl border-2 border-sky-100 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1">
              Password (6+ characters)
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full p-3 rounded-xl border-2 border-sky-100 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          {errorMsg && (
            <p className="text-sm font-semibold text-red-600 bg-red-50 p-3 rounded-xl border border-red-200">
              {errorMsg}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-xl bg-indigo-600 text-white font-extrabold hover:bg-indigo-700 transition cursor-pointer disabled:opacity-50"
          >
            {loading
              ? "Please wait..."
              : mode === "signup"
                ? "Create Account →"
                : "Sign In →"}
          </button>
        </form>

        <div className="text-center text-sm text-slate-600">
          {mode === "signup" ? (
            <>
              Already have an account?{" "}
              <button
                type="button"
                onClick={() => setMode("login")}
                className="font-bold text-indigo-600 hover:underline cursor-pointer"
              >
                Sign In
              </button>
            </>
          ) : (
            <>
              New family?{" "}
              <button
                type="button"
                onClick={() => setMode("signup")}
                className="font-bold text-indigo-600 hover:underline cursor-pointer"
              >
                Create Parent Account
              </button>
            </>
          )}
        </div>
      </div>
    </main>
  );
}
