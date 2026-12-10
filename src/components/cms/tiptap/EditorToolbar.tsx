import type { Editor } from "@tiptap/react";
import {
  Bold,
  Code,
  Heading2,
  Heading3,
  Italic,
  Link2,
  List,
  ListOrdered,
  Quote,
  Redo2,
  Undo2,
  Unlink,
} from "lucide-react";
import { normalizeLinkUrl } from "@/components/cms/tiptap/link-utils";
import ToolbarButton from "@/components/cms/tiptap/ToolbarButton";

export interface TiptapFeatures {
  headings?: boolean;
  lists?: boolean;
  blockquote?: boolean;
  code?: boolean;
  link?: boolean;
  history?: boolean;
}

interface EditorToolbarProps {
  editor: Editor;
  features: Required<TiptapFeatures>;
}

const Divider = () => <span className="mx-1 h-4 w-px bg-border-custom" aria-hidden />;

export default function EditorToolbar({ editor, features }: EditorToolbarProps) {
  const chain = () => editor.chain().focus();
  const linkActive = editor.isActive("link");

  const editLink = () => {
    const current: string | undefined = editor.getAttributes("link").href;
    const input = window.prompt(
      "Link URL (for example https://example.com):",
      current || "https://"
    );
    if (input === null) return;
    const url = normalizeLinkUrl(input);
    if (!url) chain().extendMarkRange("link").unsetLink().run();
    else chain().extendMarkRange("link").setLink({ href: url }).run();
  };

  return (
    <div className="flex flex-wrap items-center gap-0.5 border-b border-border-custom bg-surface-elevated/50 px-2 py-1.5 select-none">
      <ToolbarButton
        label="Bold"
        icon={<Bold size={14} />}
        active={editor.isActive("bold")}
        onClick={() => chain().toggleBold().run()}
      />
      <ToolbarButton
        label="Italic"
        icon={<Italic size={14} />}
        active={editor.isActive("italic")}
        onClick={() => chain().toggleItalic().run()}
      />

      {features.headings && (
        <>
          <Divider />
          <ToolbarButton
            label="Heading 2"
            icon={<Heading2 size={14} />}
            active={editor.isActive("heading", { level: 2 })}
            onClick={() => chain().toggleHeading({ level: 2 }).run()}
          />
          <ToolbarButton
            label="Heading 3"
            icon={<Heading3 size={14} />}
            active={editor.isActive("heading", { level: 3 })}
            onClick={() => chain().toggleHeading({ level: 3 }).run()}
          />
        </>
      )}

      {(features.lists || features.blockquote || features.code) && <Divider />}
      {features.lists && (
        <>
          <ToolbarButton
            label="Bulleted list"
            icon={<List size={14} />}
            active={editor.isActive("bulletList")}
            onClick={() => chain().toggleBulletList().run()}
          />
          <ToolbarButton
            label="Numbered list"
            icon={<ListOrdered size={14} />}
            active={editor.isActive("orderedList")}
            onClick={() => chain().toggleOrderedList().run()}
          />
        </>
      )}
      {features.blockquote && (
        <ToolbarButton
          label="Quote"
          icon={<Quote size={14} />}
          active={editor.isActive("blockquote")}
          onClick={() => chain().toggleBlockquote().run()}
        />
      )}
      {features.code && (
        <ToolbarButton
          label="Inline code"
          icon={<Code size={14} />}
          active={editor.isActive("code")}
          onClick={() => chain().toggleCode().run()}
        />
      )}

      {features.link && (
        <>
          <Divider />
          <ToolbarButton
            label="Add or edit link"
            icon={<Link2 size={14} />}
            active={linkActive}
            onClick={editLink}
          />
          {linkActive && (
            <ToolbarButton
              label="Remove link"
              icon={<Unlink size={14} />}
              tone="danger"
              onClick={() => chain().unsetLink().run()}
            />
          )}
        </>
      )}

      {features.history && (
        <div className="ml-auto flex items-center gap-0.5">
          <ToolbarButton
            label="Undo"
            icon={<Undo2 size={14} />}
            disabled={!editor.can().undo()}
            onClick={() => chain().undo().run()}
          />
          <ToolbarButton
            label="Redo"
            icon={<Redo2 size={14} />}
            disabled={!editor.can().redo()}
            onClick={() => chain().redo().run()}
          />
        </div>
      )}
    </div>
  );
}
