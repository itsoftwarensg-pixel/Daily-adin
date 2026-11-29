"use client";

import { useEffect } from "react";

export default function RecordView({ id }: { id: number }) {
  useEffect(() => {
    void fetch(`/api/article-view/${id}`, { method: "POST", keepalive: true }).catch(() => {});
  }, [id]);
  return null;
}
