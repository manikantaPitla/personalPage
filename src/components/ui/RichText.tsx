import type { ElementType } from "react";

interface RichTextProps {
  content?: string;
  className?: string;
  as?: ElementType;
}

/**
 * Checks if a string contains HTML markup.
 */
function containsHtml(str: string): boolean {
  return /<[a-z][\s\S]*>/i.test(str);
}

/**
 * Renders rich text HTML or plain text gracefully with unified styling.
 */
export default function RichText({
  content = "",
  className = "",
  as: Component = "div",
}: RichTextProps) {
  if (!content) return null;

  if (containsHtml(content)) {
    return (
      <Component
        className={`[&>p]:mb-3 [&>p:last-child]:mb-0 [&>strong]:font-bold [&>strong]:text-foreground [&>em]:italic [&>a]:text-accent [&>a]:underline [&>a]:underline-offset-2 [&>a:hover]:opacity-85 [&>ul]:list-disc [&>ul]:pl-5 [&>ul]:mb-3 [&>ol]:list-decimal [&>ol]:pl-5 [&>ol]:mb-3 [&>blockquote]:border-l-2 [&>blockquote]:border-accent [&>blockquote]:pl-3 [&>blockquote]:italic [&>blockquote]:text-text-muted [&>blockquote]:my-3 [&>code]:bg-background [&>code]:text-accent [&>code]:border [&>code]:border-border-custom [&>code]:px-1.5 [&>code]:py-0.5 [&>code]:rounded [&>code]:font-mono [&>code]:text-xs ${className}`}
        dangerouslySetInnerHTML={{ __html: content }}
      />
    );
  }

  return <Component className={className}>{content}</Component>;
}
