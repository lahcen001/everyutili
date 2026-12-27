"use client";

import { useMessages } from "next-intl";
import * as React from "react";

import { getToolBySlug } from "@/config/tools";

/** Translated tool name by slug, for client components. */
export function useToolLabel(): (slug: string) => string {
  const messages = useMessages() as { tools?: Record<string, { shortName?: string }> };
  return React.useCallback((slug) => messages.tools?.[slug]?.shortName ?? getToolBySlug(slug)?.shortName ?? slug, [messages]);
}
