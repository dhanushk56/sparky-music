"use client";

import { useEffect } from "react";

export default function ScrollReveal() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const selector = [
      ".feature-card",
      ".scroll-reveal-card",
      ".dash-card",
      ".guild-card",
      ".review-card",
      ".rating-summary",
      ".command-row",
      ".commands-table-wrap",
      ".policy-content",
      ".glass-card",
    ].join(",");

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -8% 0px" }
    );

    const observeCards = (root) => {
      if (root.matches?.(selector)) {
        root.classList.add("scroll-reveal");
        observer.observe(root);
      }
      root.querySelectorAll?.(selector).forEach((card) => {
        card.classList.add("scroll-reveal");
        observer.observe(card);
      });
    };

    observeCards(document);
    const mutations = new MutationObserver((records) => {
      records.forEach((record) => {
        record.addedNodes.forEach((node) => {
          if (node instanceof Element) observeCards(node);
        });
      });
    });
    mutations.observe(document.body, { childList: true, subtree: true });

    return () => {
      observer.disconnect();
      mutations.disconnect();
    };
  }, []);

  return null;
}
