"use client";

import { useEffect } from "react";
import { markNotificationsSeenAction } from "@/actions/notifications";

/** Marks the notifications as read once the list has been shown. */
export function MarkSeen() {
  useEffect(() => {
    void markNotificationsSeenAction();
  }, []);
  return null;
}
