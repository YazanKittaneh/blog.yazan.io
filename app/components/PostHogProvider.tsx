"use client"

import posthog from "posthog-js"
import { useEffect, useRef } from "react"
import { usePathname } from "next/navigation"

export function PostHogProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const lastPage = useRef<string | null>(null)

  useEffect(() => {
    const key = process.env.NEXT_PUBLIC_POSTHOG_KEY
    if (!key || !pathname || lastPage.current === pathname) return
    if (!lastPage.current) {
      posthog.init(key, {
        api_host: "/ingest",
        ui_host: "https://us.posthog.com",
        capture_pageview: false,
        capture_pageleave: false,
        autocapture: false,
        disable_session_recording: true,
        person_profiles: "never",
        before_send: (event) => {
          if (event?.properties) {
            for (const field of ["$current_url", "$referrer", "$initial_referrer"]) {
              const url = event.properties[field]
              if (typeof url === "string") event.properties[field] = url.split(/[?#]/)[0]
            }
          }
          return event
        },
      })
    }
    lastPage.current = pathname
    posthog.capture("$pageview", { $current_url: window.location.origin + pathname })
  }, [pathname])

  return <>{children}</>
}
