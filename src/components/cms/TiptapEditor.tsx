"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Link from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import { useEffect } from "react";
import { Bold, Italic, List, ListOrdered, Quote, Code, Link2, Unlink, Undo2, Redo2, Heading2, Heading3 } from "lucide-react";

export interface TiptapFeatures {
    headings?: boolean;
    lists?: boolean;
    blockquote?: boolean;
    code?: boolean;
    link?: boolean;
    history?: boolean;
}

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

const defaultFeatures: Required<TiptapFeatures> = {
    headings: true,
    lists: true,
    blockquote: true,
    code: true,
    link: true,
    history: true,
};

export default function TiptapEditor({
    label,
    id,
    value,
    onChange,
    placeholder = "Write content here...",
    error,
    minHeight = "min-h-[130px]",
    className = "",
    editable = true,
    features = {},
}: TiptapEditorProps) {
    const activeFeatures = { ...defaultFeatures, ...features };
    const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, "-") : undefined);

    const editor = useEditor({
        extensions: [
            StarterKit.configure({
                heading: {
                    levels: [2, 3],
                },
            }),
            Link.configure({
                openOnClick: false,
                HTMLAttributes: {
                    class: "text-accent underline underline-offset-2 hover:opacity-85 transition-opacity",
                    target: "_blank",
                    rel: "noopener noreferrer",
                },
            }),
            Placeholder.configure({
                placeholder,
                emptyEditorClass: "is-editor-empty",
            }),
        ],
        content: value || "",
        editable,
        immediatelyRender: false,
        editorProps: {
            attributes: {
                ...(inputId ? { id: inputId } : {}),
                class: `prose prose-invert max-w-none focus:outline-none text-sm text-foreground/90 p-3.5 ${minHeight} leading-relaxed transition-colors [&>p]:mb-3 [&>p:last-child]:mb-0 [&>h2]:text-base [&>h2]:font-bold [&>h2]:text-foreground [&>h2]:mb-2 [&>h3]:text-sm [&>h3]:font-bold [&>h3]:text-foreground [&>h3]:mb-1.5 [&>strong]:font-bold [&>strong]:text-foreground [&>em]:italic [&>ul]:list-disc [&>ul]:pl-5 [&>ul]:mb-3 [&>ol]:list-decimal [&>ol]:pl-5 [&>ol]:mb-3 [&>blockquote]:border-l-2 [&>blockquote]:border-accent [&>blockquote]:pl-3 [&>blockquote]:italic [&>blockquote]:text-text-muted [&>blockquote]:my-3 [&>code]:bg-background [&>code]:text-accent [&>code]:border [&>code]:border-border-custom [&>code]:px-1.5 [&>code]:py-0.5 [&>code]:rounded [&>code]:font-mono [&>code]:text-xs [&>.is-editor-empty:first-child::before]:text-text-muted/40 [&>.is-editor-empty:first-child::before]:content-[attr(data-placeholder)] [&>.is-editor-empty:first-child::before]:float-left [&>.is-editor-empty:first-child::before]:h-0 [&>.is-editor-empty:first-child::before]:pointer-events-none`,
            },
        },
        onUpdate: ({ editor: ed }) => {
            const html = ed.getHTML();
            // Normalize empty state so backend doesn't store empty tags
            if (html === "<p></p>" || ed.isEmpty) {
                onChange("");
            } else {
                onChange(html);
            }
        },
    });

    // Sync external value changes (e.g. database reload or reset)
    useEffect(() => {
        if (!editor) return;
        const currentHtml = editor.getHTML();
        const normalizedValue = value || "";
        if (normalizedValue !== currentHtml && (normalizedValue !== "" || currentHtml !== "<p></p>")) {
            editor.commands.setContent(normalizedValue);
        }
    }, [value, editor]);

    // Sync editable prop
    useEffect(() => {
        if (!editor) return;
        editor.setEditable(editable);
    }, [editable, editor]);

    if (!editor) {
        return (
            <div className={`flex flex-col gap-1.5 ${className}`}>
                {label && <span className="font-mono text-[10px] font-semibold tracking-widest uppercase text-text-muted">{label}</span>}
                <div className={`bg-surface border border-border-custom rounded-lg p-3.5 ${minHeight} animate-pulse`} />
            </div>
        );
    }

    const setLink = () => {
        const previousUrl = editor.getAttributes("link").href;
        const url = window.prompt("Enter link URL (e.g. https://...):", previousUrl || "https://");
        if (url === null) return;
        const trimmed = url.trim();
        if (!trimmed) {
            editor.chain().focus().extendMarkRange("link").unsetLink().run();
            return;
        }
        const finalUrl =
            trimmed.startsWith("http://") ||
            trimmed.startsWith("https://") ||
            trimmed.startsWith("mailto:") ||
            trimmed.startsWith("#") ||
            trimmed.startsWith("/")
                ? trimmed
                : `https://${trimmed}`;

        editor.chain().focus().extendMarkRange("link").setLink({ href: finalUrl }).run();
    };

    const isLinkActive = editor.isActive("link");

    const buttonBase = "p-1.5 rounded text-xs transition-all duration-150 cursor-pointer flex items-center justify-center";
    const buttonInactive = "text-text-muted hover:text-foreground hover:bg-surface";
    const buttonActive = "bg-accent-soft text-accent border border-accent/30 font-semibold shadow-xs";

    return (
        <div className={`flex flex-col gap-1.5 ${className}`}>
            {label && (
                <label htmlFor={inputId} className="font-mono text-[10px] font-semibold tracking-widest uppercase text-text-muted">
                    {label}
                </label>
            )}

            <div
                className={`bg-surface border ${
                    error ? "border-rose-500/80" : "border-border-custom"
                } rounded-lg overflow-hidden transition-all duration-200 focus-within:border-accent focus-within:ring-1 focus-within:ring-accent`}
            >
                {/* Toolbar */}
                {editable && (
                    <div className="flex flex-wrap items-center gap-1 px-2.5 py-1.5 bg-background/60 border-b border-border-custom backdrop-blur-xs select-none">
                        {/* Formatting */}
                        <button
                            type="button"
                            onClick={() => editor.chain().focus().toggleBold().run()}
                            className={`${buttonBase} ${editor.isActive("bold") ? buttonActive : buttonInactive}`}
                            title="Bold (Ctrl+B)"
                            aria-label="Bold"
                        >
                            <Bold size={14} />
                        </button>

                        <button
                            type="button"
                            onClick={() => editor.chain().focus().toggleItalic().run()}
                            className={`${buttonBase} ${editor.isActive("italic") ? buttonActive : buttonInactive}`}
                            title="Italic (Ctrl+I)"
                            aria-label="Italic"
                        >
                            <Italic size={14} />
                        </button>

                        {/* Headings */}
                        {activeFeatures.headings && (
                            <>
                                <button
                                    type="button"
                                    onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
                                    className={`${buttonBase} ${editor.isActive("heading", { level: 2 }) ? buttonActive : buttonInactive}`}
                                    title="Heading 2"
                                    aria-label="Heading 2"
                                >
                                    <Heading2 size={14} />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
                                    className={`${buttonBase} ${editor.isActive("heading", { level: 3 }) ? buttonActive : buttonInactive}`}
                                    title="Heading 3"
                                    aria-label="Heading 3"
                                >
                                    <Heading3 size={14} />
                                </button>
                            </>
                        )}

                        {/* Lists & Quotes */}
                        {(activeFeatures.lists || activeFeatures.blockquote || activeFeatures.code) && <div className="w-px h-4 bg-border-custom mx-1" />}

                        {activeFeatures.lists && (
                            <>
                                <button
                                    type="button"
                                    onClick={() => editor.chain().focus().toggleBulletList().run()}
                                    className={`${buttonBase} ${editor.isActive("bulletList") ? buttonActive : buttonInactive}`}
                                    title="Bullet List"
                                    aria-label="Bullet List"
                                >
                                    <List size={14} />
                                </button>

                                <button
                                    type="button"
                                    onClick={() => editor.chain().focus().toggleOrderedList().run()}
                                    className={`${buttonBase} ${editor.isActive("orderedList") ? buttonActive : buttonInactive}`}
                                    title="Numbered List"
                                    aria-label="Numbered List"
                                >
                                    <ListOrdered size={14} />
                                </button>
                            </>
                        )}

                        {activeFeatures.blockquote && (
                            <button
                                type="button"
                                onClick={() => editor.chain().focus().toggleBlockquote().run()}
                                className={`${buttonBase} ${editor.isActive("blockquote") ? buttonActive : buttonInactive}`}
                                title="Blockquote"
                                aria-label="Blockquote"
                            >
                                <Quote size={14} />
                            </button>
                        )}

                        {activeFeatures.code && (
                            <button
                                type="button"
                                onClick={() => editor.chain().focus().toggleCode().run()}
                                className={`${buttonBase} ${editor.isActive("code") ? buttonActive : buttonInactive}`}
                                title="Inline Code"
                                aria-label="Inline Code"
                            >
                                <Code size={14} />
                            </button>
                        )}

                        {/* Links */}
                        {activeFeatures.link && (
                            <>
                                <div className="w-px h-4 bg-border-custom mx-1" />
                                <button
                                    type="button"
                                    onClick={setLink}
                                    className={`${buttonBase} ${isLinkActive ? buttonActive : buttonInactive}`}
                                    title="Insert / Edit Link"
                                    aria-label="Insert Link"
                                >
                                    <Link2 size={14} />
                                </button>

                                {isLinkActive && (
                                    <button
                                        type="button"
                                        onClick={() => editor.chain().focus().unsetLink().run()}
                                        className={`${buttonBase} text-rose-500 hover:bg-rose-500/10`}
                                        title="Remove Link"
                                        aria-label="Remove Link"
                                    >
                                        <Unlink size={14} />
                                    </button>
                                )}
                            </>
                        )}

                        {/* History (Undo / Redo) */}
                        {activeFeatures.history && (
                            <div className="ml-auto flex items-center gap-1">
                                <button
                                    type="button"
                                    onClick={() => editor.chain().focus().undo().run()}
                                    disabled={!editor.can().undo()}
                                    className={`${buttonBase} ${buttonInactive} disabled:opacity-25 disabled:pointer-events-none`}
                                    title="Undo (Ctrl+Z)"
                                    aria-label="Undo"
                                >
                                    <Undo2 size={13} />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => editor.chain().focus().redo().run()}
                                    disabled={!editor.can().redo()}
                                    className={`${buttonBase} ${buttonInactive} disabled:opacity-25 disabled:pointer-events-none`}
                                    title="Redo (Ctrl+Y)"
                                    aria-label="Redo"
                                >
                                    <Redo2 size={13} />
                                </button>
                            </div>
                        )}
                    </div>
                )}

                {/* Editor Content Surface */}
                <EditorContent editor={editor} />
            </div>

            {error && <span className="text-xs text-rose-500 font-medium">{error}</span>}
        </div>
    );
}
