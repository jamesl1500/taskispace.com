/**
 * Toolbox component
 * A floating toolbox for quick access to common actions
 * such as creating tasks, lists and conversations.
 *
 * @module components/layout/Toolbox
 */
"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import "@/styles/shared/_toolbox.scss";

export interface ToolboxItem {
  label: string;
  href: string;
  icon: string;
}

export const TOOLBOX_ITEMS: readonly ToolboxItem[] = [
  { label: "Create Task", href: "/tasks/new", icon: "✓" },
  { label: "Create List", href: "/workspaces", icon: "📋" },
  { label: "New Conversation", href: "/conversations/new", icon: "💬" },
  { label: "Add Friend", href: "/friends", icon: "👥" },
] as const;

export default function Toolbox() {
  const [isOpen, setIsOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const panelId = useId();

  // Close on Escape or when clicking outside the toolbox
  useEffect(() => {
    if (!isOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };
    const onPointerDown = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onPointerDown);
    };
  }, [isOpen]);

  return (
    <div ref={rootRef} className={`global-toolbox ${isOpen ? "toolbox-open" : ""}`}>
      <button
        type="button"
        className="toolbox-toggle-button"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={() => setIsOpen((open) => !open)}
      >
        <span className="toolbox-icon" aria-hidden="true">
          {isOpen ? "×" : "+"}
        </span>
        <span className="toolbox-text">{isOpen ? "Close" : "Toolbox"}</span>
      </button>

      <div id={panelId} className={`toolbox-content ${isOpen ? "open" : ""}`}>
        <h3>Quick Tools</h3>
        <div className="toolbox-items">
          {TOOLBOX_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="tool-item"
              onClick={() => setIsOpen(false)}
            >
              <span className="tool-icon" aria-hidden="true">
                {item.icon}
              </span>
              <span className="tool-label">{item.label}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
