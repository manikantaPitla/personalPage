"use client";

import { useEffect } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Link from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import { editorContentClass } from "@/components/cms/tiptap/editor-classes";
import EditorToolbar, { type TiptapFeatures } from "@/components/cms/tiptap/EditorToolbar";
import { cn } from "@/lib/utils";

export type { TiptapFeatures };

export interface TiptapEditorProps {
  label?: string;
  id?: string;
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  error?: string;
  minHeight?: string;
  className?: string;
  editable?: boolean;
  features?: TiptapFeatures;
}

const DEFAULT_FEATURES: Required<TiptapFeatures> = {
  headings: true,
  lists: true,
  blockquote: true,
  code: true,
  link: true,
  history: true,
};

const LABEL_CLASS = "text-xs font-medium text-foreground/80";

export default function TiptapEditor({
  label,
  id,
  value,
  onChange,
  placeholder = "Write content here...",
  error,
  minHeight = "min-h-[130px]",
  className,
  editable = true,
  features = {},
}: TiptapEditorProps) {
  const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, "-") : undefined);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({ heading: { levels: [2, 3] } }),
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          class: "text-accent underline underline-offset-2 hover:opacity-85 transition-opacity",
          target: "_blank",
          rel: "noopener noreferrer",
        },
      }),
      Placeholder.configure({ placeholder, emptyEditorClass: "is-editor-empty" }),
    ],
    content: value || "",
    editable,
    immediatelyRender: false,
    editorProps: {
      attributes: {
        ...(inputId ? { id: inputId } : {}),
        class: editorContentClass(minHeight),
      },
    },
    onUpdate: ({ editor: ed }) => {
      const html = ed.getHTML();
      // Store an empty string instead of an empty paragraph.
      onChange(html === "<p></p>" || ed.isEmpty ? "" : html);
    },
  });

  // Reflect external value changes (for example a reload or reset).
  useEffect(() => {
    if (!editor) return;
    const next = value || "";
    const current = editor.getHTML();
    if (next !== current && (next !== "" || current !== "<p></p>")) {
      editor.commands.setContent(next);
    }
  }, [value, editor]);

  useEffect(() => {
    if (editor) editor.setEditable(editable);
  }, [editable, editor]);

  if (!editor) {
    return (
      <div className={cn("flex flex-col gap-1.5", className)}>
        {label && <span className={LABEL_CLASS}>{label}</span>}
        <div
          className={cn(
            "animate-pulse rounded-lg border border-border-custom bg-surface p-3.5",
            minHeight
          )}
        />
      </div>
    );
  }

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      {label && (
        <label htmlFor={inputId} className={LABEL_CLASS}>
          {label}
        </label>
      )}

      <div
        className={cn(
          "overflow-hidden rounded-lg border bg-surface transition-colors",
          "focus-within:border-accent focus-within:ring-[3px] focus-within:ring-accent/20",
          error ? "border-red-500/70" : "border-border-custom"
        )}
      >
        {editable && (
          <EditorToolbar editor={editor} features={{ ...DEFAULT_FEATURES, ...features }} />
        )}
        <EditorContent editor={editor} />
      </div>

      {error && <span className="text-xs font-medium text-red-500">{error}</span>}
    </div>
  );
}
