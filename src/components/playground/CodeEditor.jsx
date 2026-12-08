"use client";

import { useEffect, useMemo, useRef } from "react";
import CodeMirror from "@uiw/react-codemirror";
import { javascript } from "@codemirror/lang-javascript";
import { EditorView, Decoration, keymap } from "@codemirror/view";
import { StateEffect, StateField } from "@codemirror/state";
import { HighlightStyle, syntaxHighlighting } from "@codemirror/language";
import { tags as t } from "@lezer/highlight";

/* ------------------------------------------------------------------ */
/* CodeEditor — CodeMirror 6 wrapper with the Madison palette.         */
/* Shows the engine's current line while stepping and marks error      */
/* lines. Theme tokens come from CSS vars, so it adapts to dark/light. */
/* ------------------------------------------------------------------ */

const setCurrentLine = StateEffect.define(); // number (1-based) | null
const setErrorLine = StateEffect.define(); // number | null

const lineField = StateField.define({
  create: () => ({ current: null, error: null }),
  update(value, tr) {
    let next = value;
    for (const e of tr.effects) {
      if (e.is(setCurrentLine)) next = { ...next, current: e.value };
      if (e.is(setErrorLine)) next = { ...next, error: e.value };
    }
    return next;
  },
});

const decorationsExtension = EditorView.decorations.compute(
  [lineField],
  (state) => {
    const { current, error } = state.field(lineField);
    const decos = [];
    if (current != null && current >= 1 && current <= state.doc.lines) {
      const line = state.doc.line(current);
      decos.push(Decoration.line({ class: "cm-engine-line" }).range(line.from));
    }
    if (error != null && error >= 1 && error <= state.doc.lines) {
      const line = state.doc.line(error);
      decos.push(
        Decoration.line({ class: "cm-engine-error-line" }).range(line.from),
      );
    }
    return Decoration.set(decos, true);
  },
);

/* dark palette (matches the site's code panel tokens) */
const darkHighlight = HighlightStyle.define([
  { tag: t.keyword, color: "#f096bd", fontWeight: "600" },
  { tag: t.string, color: "#9fd8c0" },
  { tag: t.number, color: "#ecb879" },
  { tag: t.bool, color: "#ecb879" },
  { tag: t.null, color: "#ecb879" },
  {
    tag: [t.function(t.variableName), t.function(t.propertyName)],
    color: "#c3a4ee",
  },
  { tag: t.comment, color: "#736c85", fontStyle: "italic" },
  { tag: t.operator, color: "#cfc7dc" },
  { tag: t.variableName, color: "#ece9f1" },
  { tag: t.propertyName, color: "#ece9f1" },
  { tag: t.punctuation, color: "#aba2bb" },
  { tag: t.definition(t.variableName), color: "#f096bd" },
]);

/* light palette (mistake-code daylight tokens) */
const lightHighlight = HighlightStyle.define([
  { tag: t.keyword, color: "#a81d5c", fontWeight: "600" },
  { tag: t.string, color: "#0f766e" },
  { tag: t.number, color: "#b45309" },
  { tag: t.bool, color: "#b45309" },
  { tag: t.null, color: "#b45309" },
  {
    tag: [t.function(t.variableName), t.function(t.propertyName)],
    color: "#6d28d9",
  },
  { tag: t.comment, color: "#6f6480", fontStyle: "italic" },
  { tag: t.operator, color: "#3f3348" },
  { tag: t.variableName, color: "#2b1e30" },
  { tag: t.propertyName, color: "#2b1e30" },
  { tag: t.punctuation, color: "#5d5266" },
  { tag: t.definition(t.variableName), color: "#a81d5c" },
]);

const baseTheme = EditorView.theme({
  "&": {
    fontSize: "13px",
    backgroundColor: "transparent",
    height: "100%",
    /* caret uses the theme's accent — visible on both night & daylight bg */
    caretColor: "var(--pg-code-caret)",
  },
  ".cm-scroller": {
    fontFamily: "var(--font-jetbrains), ui-monospace, monospace",
    lineHeight: "1.6",
  },
  ".cm-content": { padding: "12px 0", caretColor: "var(--pg-code-caret)" },
  ".cm-line": { padding: "0 14px" },
  ".cm-gutters": {
    backgroundColor: "transparent",
    border: "none",
    color: "var(--pg-code-gutter)",
  },
  ".cm-activeLineGutter": {
    backgroundColor: "transparent",
    color: "var(--foreground)",
  },
  /* selection works in both themes (CodeMirror draws its own layer) */
  ".cm-selectionBackground": { backgroundColor: "var(--pg-code-selection)" },
  "&.cm-focused .cm-selectionBackground": {
    backgroundColor: "var(--pg-code-selection)",
  },
  /* drawSelection replaces the native caret with a drawn .cm-cursor
     (default black — invisible on dark). Color it per theme. */
  ".cm-cursor, &.cm-focused .cm-cursor": {
    borderLeftColor: "var(--pg-code-caret)",
  },
  "&.cm-focused": { outline: "none" },
  ".cm-engine-line": {
    backgroundColor: "color-mix(in srgb, var(--wine-glow) 16%, transparent)",
  },
  ".cm-engine-error-line": {
    backgroundColor: "color-mix(in srgb, #e11d48 16%, transparent)",
    boxShadow: "inset 3px 0 0 #e11d48",
  },
});

export default function CodeEditor({
  code,
  onChange,
  currentLine = null,
  errorLine = null,
  theme = "dark",
  minHeight = 320,
}) {
  const viewRef = useRef(null);

  const extensions = useMemo(
    () => [
      javascript(),
      lineField,
      decorationsExtension,
      baseTheme,
      syntaxHighlighting(theme === "dark" ? darkHighlight : lightHighlight),
      EditorView.lineWrapping,
      keymap.of([
        {
          key: "Mod-Enter",
          preventDefault: true,
          run: () => false, // handled globally via a custom event
        },
      ]),
    ],
    [theme],
  );

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    view.dispatch({
      effects: [setCurrentLine.of(currentLine), setErrorLine.of(errorLine)],
    });
  }, [currentLine, errorLine]);

  /* keep the engine line in view while playing */
  useEffect(() => {
    const view = viewRef.current;
    if (!view || currentLine == null) return;
    try {
      const line = view.state.doc.line(
        Math.min(currentLine, view.state.doc.lines),
      );
      view.dispatch({
        effects: EditorView.scrollIntoView(line.from, { y: "center" }),
      });
    } catch (e) {
      /* line out of range — ignore */
    }
  }, [currentLine]);

  return (
    <CodeMirror
      value={code}
      height={`${minHeight}px`}
      theme="none"
      extensions={extensions}
      onChange={onChange}
      onCreateEditor={(view) => {
        viewRef.current = view;
      }}
      basicSetup={{
        lineNumbers: true,
        foldGutter: false,
        highlightActiveLine: false,
        highlightActiveLineGutter: false,
        autocompletion: false,
      }}
      style={{ height: "100%" }}
      aria-label="JavaScript code editor"
    />
  );
}
