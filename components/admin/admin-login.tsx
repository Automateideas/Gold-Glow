"use client";

import * as React from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Wordmark } from "@/components/logo";
import { loginAction, type LoginState } from "@/app/admin/actions";

export function AdminLogin() {
  const [state, formAction, pending] = React.useActionState<LoginState, FormData>(loginAction, {});

  return (
    <div className="grid min-h-screen grid-rows-[auto_1fr] lg:grid-cols-2 lg:grid-rows-1">
      <div className="flex items-center bg-primary px-6 py-10 text-white sm:px-12 lg:px-16">
        <Wordmark className="w-full max-w-xs lg:max-w-none" />
      </div>
      <div className="flex flex-col justify-center px-6 py-12 sm:px-12 lg:px-20">
        <div className="w-full max-w-sm">
          <h1 className="display text-5xl">Sign in to admin</h1>
          <form action={formAction} className="mt-9 grid gap-5">
            <div className="grid gap-2">
              <Label htmlFor="username">Admin ID</Label>
              <Input
                id="username"
                name="username"
                type="text"
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                required
                className="h-12 text-base"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                className="h-12 text-base"
              />
            </div>
            {state.error && (
              <p role="alert" className="text-destructive">
                {state.error}
              </p>
            )}
            <Button type="submit" size="lg" disabled={pending} className="justify-self-start">
              {pending && <Loader2 className="h-4 w-4 animate-spin" />} Sign in
            </Button>
          </form>
          <Link href="/" className="mt-8 inline-block underline underline-offset-4">
            Back to site
          </Link>
        </div>
      </div>
    </div>
  );
}
