"use client"

import { useEffect } from "react"

const SELECTOR = "[data-animate]"

/**
 * Single shared IntersectionObserver: adds `in-view` to any `[data-animate]`
 * element when ≥15% of it is visible. Re-scans DOM mutations so client-rendered
 * trees (modals, lists) still participate without extra hooks per component.
 */
export function AnimateInViewProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (reduced) {
      document.querySelectorAll(SELECTOR).forEach((el) => {
        el.classList.add("in-view")
      })
      return
    }

    const observed = new WeakSet<Element>()

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view")
          }
        }
      },
      { threshold: 0.15, root: null, rootMargin: "0px" }
    )

    function observeIfNeeded(el: Element) {
      if (!(el instanceof Element)) return
      if (!el.matches(SELECTOR)) return
      if (observed.has(el)) return
      observed.add(el)
      io.observe(el)
    }

    function scan(root: ParentNode) {
      root.querySelectorAll(SELECTOR).forEach(observeIfNeeded)
    }

    scan(document.body)

    const mo = new MutationObserver((records) => {
      for (const record of records) {
        record.addedNodes.forEach((node) => {
          if (node.nodeType !== Node.ELEMENT_NODE) return
          const el = node as Element
          observeIfNeeded(el)
          el.querySelectorAll(SELECTOR).forEach(observeIfNeeded)
        })
      }
    })

    mo.observe(document.body, { childList: true, subtree: true })

    return () => {
      io.disconnect()
      mo.disconnect()
    }
  }, [])

  return <>{children}</>
}
