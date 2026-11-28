"use client";

import { useEffect } from "react";
import { enableSmoothScroll } from "../../hooks/smoothScroll";

/** Mounted once in the website layout: smooth wheel and trackpad scrolling for every marketing page. */
export function SmoothScroll() {
  useEffect(() => enableSmoothScroll(), []);
  return null;
}
