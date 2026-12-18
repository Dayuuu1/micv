"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { newItem, newSection, uid } from "@/resume/defaults";
import type { ResumeBasics, ResumeData, ResumeItem, ResumeSection, ResumeSettings, SectionType } from "@/resume/types";

export interface EditorDoc {
  title: string;
  data: ResumeData;
  settings: ResumeSettings;
}

interface History {
  past: EditorDoc[];
  present: EditorDoc;
  future: EditorDoc[];
  lastKey: string;
  lastTime: number;
}

type Updater = (fn: (doc: EditorDoc) => EditorDoc, key?: string) => void;

function move<T extends { id: string }>(list: T[], id: string, dir: -1 | 1): T[] {
  const i = list.findIndex((x) => x.id === id);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= list.length) return list;
  const copy = list.slice();
  [copy[i], copy[j]] = [copy[j], copy[i]];
  return copy;
}

function createActions(update: Updater) {
  const data = (fn: (d: ResumeData) => ResumeData, key?: string) => update((doc) => ({ ...doc, data: fn(doc.data) }), key);
  const mapSection = (id: string, fn: (s: ResumeSection) => ResumeSection, key?: string) =>
    data((d) => ({ ...d, sections: d.sections.map((s) => (s.id === id ? fn(s) : s)) }), key);
  const mapItems = (sectionId: string, fn: (items: ResumeItem[]) => ResumeItem[], key?: string) =>
    mapSection(sectionId, (s) => ({ ...s, items: fn(s.items) }), key);

  return {
    setTitle: (title: string) => update((doc) => ({ ...doc, title }), "title"),
    setBasics: (patch: Partial<ResumeBasics>, key?: string) =>
      data((d) => ({ ...d, basics: { ...d.basics, ...patch } }), key),
    setSettings: (patch: Partial<ResumeSettings> | ((s: ResumeSettings) => ResumeSettings), key?: string) =>
      update(
        (doc) => ({ ...doc, settings: typeof patch === "function" ? patch(doc.settings) : { ...doc.settings, ...patch } }),
        key,
      ),
    replaceData: (next: ResumeData) => data(() => next),

    updateSection: (id: string, patch: Partial<ResumeSection>, key?: string) => mapSection(id, (s) => ({ ...s, ...patch }), key),
    moveSection: (id: string, dir: -1 | 1) => data((d) => ({ ...d, sections: move(d.sections, id, dir) })),
    removeSection: (id: string) => data((d) => ({ ...d, sections: d.sections.filter((s) => s.id !== id) })),
    addSection: (type: SectionType): string => {
      const section = newSection(type, type === "summary" ? [] : [newItem()]);
      data((d) => ({ ...d, sections: [...d.sections, section] }));
      return section.id;
    },

    updateItem: (sectionId: string, itemId: string, patch: Partial<ResumeItem>, key?: string) =>
      mapItems(sectionId, (items) => items.map((i) => (i.id === itemId ? { ...i, ...patch } : i)), key),
    addItem: (sectionId: string, partial?: Partial<ResumeItem>): string => {
      const item = newItem(partial);
      mapItems(sectionId, (items) => [...items, item]);
      return item.id;
    },
    moveItem: (sectionId: string, itemId: string, dir: -1 | 1) => mapItems(sectionId, (items) => move(items, itemId, dir)),
    removeItem: (sectionId: string, itemId: string) => mapItems(sectionId, (items) => items.filter((i) => i.id !== itemId)),
    duplicateItem: (sectionId: string, itemId: string) =>
      mapItems(sectionId, (items) => {
        const i = items.findIndex((x) => x.id === itemId);
        if (i < 0) return items;
        const copy = { ...items[i], id: uid() };
        return [...items.slice(0, i + 1), copy, ...items.slice(i + 1)];
      }),
  };
}

export type EditorActions = ReturnType<typeof createActions>;

/** Estado del documento con historial para deshacer/rehacer. */
export function useEditorDoc(initial: EditorDoc) {
  const [h, setH] = useState<History>({ past: [], present: initial, future: [], lastKey: "", lastTime: 0 });

  const update = useCallback<Updater>((fn, key = "") => {
    setH((s) => {
      const next = fn(s.present);
      if (next === s.present) return s;
      const now = Date.now();
      // Agrupa la escritura continua en un mismo campo como un solo paso
      const merge = key !== "" && key === s.lastKey && now - s.lastTime < 1200;
      return {
        past: merge ? s.past : [...s.past, s.present].slice(-100),
        present: next,
        future: [],
        lastKey: key,
        lastTime: now,
      };
    });
  }, []);

  const undo = useCallback(() => {
    setH((s) =>
      s.past.length
        ? { past: s.past.slice(0, -1), present: s.past[s.past.length - 1], future: [s.present, ...s.future], lastKey: "", lastTime: 0 }
        : s,
    );
  }, []);

  const redo = useCallback(() => {
    setH((s) =>
      s.future.length
        ? { past: [...s.past, s.present], present: s.future[0], future: s.future.slice(1), lastKey: "", lastTime: 0 }
        : s,
    );
  }, []);

  const actions = useMemo(() => createActions(update), [update]);

  return {
    doc: h.present,
    canUndo: h.past.length > 0,
    canRedo: h.future.length > 0,
    undo,
    redo,
    actions,
  };
}

export type SaveStatus = "saved" | "pending" | "saving" | "error";

/** Guarda automáticamente el documento (con retardo) y expone un guardado inmediato. */
export function useAutosave(resumeId: string, doc: EditorDoc) {
  const json = useMemo(() => JSON.stringify(doc), [doc]);
  const [savedJson, setSavedJson] = useState(json);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const jsonRef = useRef(json);
  const savedRef = useRef(json);
  const inflight = useRef<Promise<boolean> | null>(null);

  useEffect(() => {
    jsonRef.current = json;
  }, [json]);

  const saveNow = useCallback(async (): Promise<boolean> => {
    if (inflight.current) await inflight.current;
    const body = jsonRef.current;
    if (body === savedRef.current) return true;
    setSaving(true);
    const request = fetch(`/api/resumes/${resumeId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body,
    })
      .then(async (res) => {
        if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error ?? "Error al guardar");
        savedRef.current = body;
        setSavedJson(body);
        setFailed(false);
        return true;
      })
      .catch(() => {
        setFailed(true);
        return false;
      })
      .finally(() => {
        inflight.current = null;
        setSaving(false);
      });
    inflight.current = request;
    return request;
  }, [resumeId]);

  const dirty = json !== savedJson;

  useEffect(() => {
    if (!dirty) return;
    const timer = setTimeout(() => void saveNow(), failed ? 4000 : 900);
    return () => clearTimeout(timer);
  }, [json, dirty, failed, saveNow]);

  // Avisar antes de salir con cambios sin guardar
  useEffect(() => {
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (jsonRef.current !== savedRef.current) e.preventDefault();
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, []);

  const status: SaveStatus = saving ? "saving" : failed ? "error" : dirty ? "pending" : "saved";
  return { status, saveNow };
}
