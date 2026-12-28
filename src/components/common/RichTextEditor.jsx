import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import Link from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import { useEffect } from "react";
import {
  Bold, Italic, List, ListOrdered, Link as LinkIcon,
  Image as ImageIcon, Undo, Redo, Code
} from "lucide-react";

function formatToHtml(content) {
  if (!content) return "";
  if (/<[a-z][\s\S]*>/i.test(content)) {
    return content;
  }
  return content
    .split(/\n{2,}/)
    .map((para) => `<p>${para.replace(/\n/g, "<br />")}</p>`)
    .join("");
}

export function RichTextEditor({ value, onChange, placeholder = "Write your email..." }) {
  const initialContent = formatToHtml(value || "");

  const editor = useEditor({
    extensions: [
      StarterKit,
      Image.configure({ inline: true, allowBase64: true }),
      Link.configure({ openOnClick: false }),
      Placeholder.configure({ placeholder })
    ],
    content: initialContent,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    }
  });

  // Sync external value changes (e.g., template selection)
  useEffect(() => {
    if (editor && value) {
      const normalized = formatToHtml(value);
      if (normalized !== editor.getHTML()) {
        editor.commands.setContent(normalized);
      }
    }
  }, [value, editor]);

  if (!editor) return null;

  function addImage() {
    const url = window.prompt("Image URL (paste a direct link to image or GIF):");
    if (url) {
      editor.chain().focus().setImage({ src: url }).run();
    }
  }

  function addLink() {
    const url = window.prompt("Link URL:");
    if (url) {
      editor.chain().focus().setLink({ href: url }).run();
    }
  }

  function handleImageDrop(e) {
    e.preventDefault();
    const file = e.dataTransfer?.files?.[0];
    if (file && file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = () => {
        editor.chain().focus().setImage({ src: reader.result }).run();
      };
      reader.readAsDataURL(file);
    }
  }

  function handlePaste(e) {
    const items = e.clipboardData?.items;
    if (!items) return;
    for (const item of items) {
      if (item.type.startsWith("image/")) {
        e.preventDefault();
        const file = item.getAsFile();
        const reader = new FileReader();
        reader.onload = () => {
          editor.chain().focus().setImage({ src: reader.result }).run();
        };
        reader.readAsDataURL(file);
        return;
      }
    }
  }

  return (
    <div className="rich-editor">
      <div className="rich-editor__toolbar">
        <button type="button" onClick={() => editor.chain().focus().toggleBold().run()} className={editor.isActive("bold") ? "active" : ""} title="Bold">
          <Bold size={16} />
        </button>
        <button type="button" onClick={() => editor.chain().focus().toggleItalic().run()} className={editor.isActive("italic") ? "active" : ""} title="Italic">
          <Italic size={16} />
        </button>
        <button type="button" onClick={() => editor.chain().focus().toggleBulletList().run()} className={editor.isActive("bulletList") ? "active" : ""} title="Bullet List">
          <List size={16} />
        </button>
        <button type="button" onClick={() => editor.chain().focus().toggleOrderedList().run()} className={editor.isActive("orderedList") ? "active" : ""} title="Numbered List">
          <ListOrdered size={16} />
        </button>
        <button type="button" onClick={addLink} className={editor.isActive("link") ? "active" : ""} title="Add Link">
          <LinkIcon size={16} />
        </button>
        <button type="button" onClick={addImage} title="Add Image/GIF">
          <ImageIcon size={16} />
        </button>
        <button type="button" onClick={() => editor.chain().focus().toggleCodeBlock().run()} className={editor.isActive("codeBlock") ? "active" : ""} title="Code Block">
          <Code size={16} />
        </button>
        <div className="rich-editor__separator" />
        <button type="button" onClick={() => editor.chain().focus().undo().run()} title="Undo">
          <Undo size={16} />
        </button>
        <button type="button" onClick={() => editor.chain().focus().redo().run()} title="Redo">
          <Redo size={16} />
        </button>
      </div>
      <div
        className="rich-editor__content"
        onDrop={handleImageDrop}
        onDragOver={(e) => e.preventDefault()}
        onPaste={handlePaste}
      >
        <EditorContent editor={editor} />
      </div>
    </div>
  );
}
