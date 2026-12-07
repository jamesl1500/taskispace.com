import { NextResponse } from "next/server";

type JsonInit = Omit<ResponseInit, "headers"> & { headers?: HeadersInit };

export function jsonNoStore<T>(body: T, init?: JsonInit) {
  const headers = new Headers(init?.headers);
  headers.set("Cache-Control", "no-store");
  return NextResponse.json(body, { ...init, headers });
}
