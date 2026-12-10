/** Typography for the editable area, so what you type matches the public site. */
export const editorContentClass = (minHeight: string): string =>
  [
    "prose prose-invert max-w-none focus:outline-none text-[13px] text-foreground/90 p-3.5 leading-relaxed",
    minHeight,
    "[&>p]:mb-3 [&>p:last-child]:mb-0",
    "[&>h2]:text-base [&>h2]:font-semibold [&>h2]:text-foreground [&>h2]:mb-2",
    "[&>h3]:text-sm [&>h3]:font-semibold [&>h3]:text-foreground [&>h3]:mb-1.5",
    "[&>strong]:font-semibold [&>strong]:text-foreground [&>em]:italic",
    "[&>ul]:list-disc [&>ul]:pl-5 [&>ul]:mb-3 [&>ol]:list-decimal [&>ol]:pl-5 [&>ol]:mb-3",
    "[&>blockquote]:border-l-2 [&>blockquote]:border-accent [&>blockquote]:pl-3 [&>blockquote]:italic [&>blockquote]:text-text-muted [&>blockquote]:my-3",
    "[&>code]:bg-background [&>code]:text-accent [&>code]:border [&>code]:border-border-custom [&>code]:px-1.5 [&>code]:py-0.5 [&>code]:rounded [&>code]:text-xs",
    "[&>.is-editor-empty:first-child::before]:text-text-muted/50 [&>.is-editor-empty:first-child::before]:content-[attr(data-placeholder)] [&>.is-editor-empty:first-child::before]:float-left [&>.is-editor-empty:first-child::before]:h-0 [&>.is-editor-empty:first-child::before]:pointer-events-none",
  ].join(" ");
