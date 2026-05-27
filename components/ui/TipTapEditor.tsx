"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import Image from "@tiptap/extension-image";
import Link from "@tiptap/extension-link";
import TextAlign from "@tiptap/extension-text-align";
import Placeholder from "@tiptap/extension-placeholder";
import { useEffect, useRef } from "react";
import axios from "axios";

type Props = {
  value: string;
  onChange: (value: string) => void;
};

function ToolbarButton({
  onClick,
  isActive,
  title,
  children,
}: {
  onClick: () => void;
  isActive?: boolean;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      className={`h-8 px-2 flex items-center justify-center rounded text-sm font-medium transition-colors
        ${
          isActive
            ? "bg-blue-600 text-white"
            : "text-zinc-400 hover:text-white hover:bg-zinc-700"
        }`}
    >
      {children}
    </button>
  );
}

function Divider() {
  return <div className="w-px h-5 bg-zinc-700 mx-1" />;
}

export default function TipTapEditor({
  value,
  onChange,
}: Props) {
  const API = process.env.NEXT_PUBLIC_BACKEND_URL;

  const imageInputRef = useRef<HTMLInputElement>(null);

  const editor = useEditor({
    immediatelyRender: false,

    extensions: [
      StarterKit.configure({
        underline: false,
        link: false,
      }),

      Underline,

      Image.configure({
        inline: false,
        allowBase64: false,
      }),

      Link.configure({
        openOnClick: false,
      }),

      TextAlign.configure({
        types: ["heading", "paragraph"],
      }),

      Placeholder.configure({
        placeholder: "Start writing your blog...",
      }),
    ],

    content: "",

    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },

    editorProps: {
      attributes: {
        class:
          "min-h-[320px] p-4 text-zinc-200 text-base leading-8 outline-none prose-content",
      },
    },
  });

  useEffect(() => {
    if (editor && value && editor.isEmpty) {
      editor.commands.setContent(value);
    }
  }, [editor, value]);

  const handleImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];

    if (!file || !editor) return;

    try {
      const formData = new FormData();

      formData.append("image", file);

      const res = await axios.post(
        `${API}/blogs/upload-image`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      editor
        .chain()
        .focus()
        .setImage({
          src: res.data.url,
        })
        .run();
    } catch (err) {
      console.error("Image upload failed:", err);

      alert("Image upload failed. Please try again.");
    }

    e.target.value = "";
  };

  const setLink = () => {
    const url = window.prompt("Enter URL:");

    if (!url) return;

    editor
      ?.chain()
      .focus()
      .setLink({
        href: url,
      })
      .run();
  };

  if (!editor) return null;

  return (
    <div className="rounded-xl overflow-hidden border border-zinc-700 focus-within:border-blue-500 transition-colors bg-zinc-900">

      {/* TOOLBAR */}
      <div className="flex flex-wrap items-center gap-1 px-3 py-2 bg-zinc-800 border-b border-zinc-700">

        <ToolbarButton
          onClick={() =>
            editor.chain().focus().toggleBold().run()
          }
          isActive={editor.isActive("bold")}
          title="Bold"
        >
          <strong>B</strong>
        </ToolbarButton>

        <ToolbarButton
          onClick={() =>
            editor.chain().focus().toggleItalic().run()
          }
          isActive={editor.isActive("italic")}
          title="Italic"
        >
          <em>I</em>
        </ToolbarButton>

        <ToolbarButton
          onClick={() =>
            editor.chain().focus().toggleUnderline().run()
          }
          isActive={editor.isActive("underline")}
          title="Underline"
        >
          <span className="underline">U</span>
        </ToolbarButton>

        <ToolbarButton
          onClick={() =>
            editor.chain().focus().toggleStrike().run()
          }
          isActive={editor.isActive("strike")}
          title="Strikethrough"
        >
          <span className="line-through">S</span>
        </ToolbarButton>

        <ToolbarButton
          onClick={() =>
            editor.chain().focus().toggleCode().run()
          }
          isActive={editor.isActive("code")}
          title="Inline Code"
        >
          {"</>"}
        </ToolbarButton>

        <Divider />

        <ToolbarButton
          onClick={() =>
            editor
              .chain()
              .focus()
              .toggleHeading({ level: 1 })
              .run()
          }
          isActive={editor.isActive("heading", {
            level: 1,
          })}
          title="Heading 1"
        >
          H1
        </ToolbarButton>

        <ToolbarButton
          onClick={() =>
            editor
              .chain()
              .focus()
              .toggleHeading({ level: 2 })
              .run()
          }
          isActive={editor.isActive("heading", {
            level: 2,
          })}
          title="Heading 2"
        >
          H2
        </ToolbarButton>

        <ToolbarButton
          onClick={() =>
            editor
              .chain()
              .focus()
              .toggleHeading({ level: 3 })
              .run()
          }
          isActive={editor.isActive("heading", {
            level: 3,
          })}
          title="Heading 3"
        >
          H3
        </ToolbarButton>

        <Divider />

        <ToolbarButton
          onClick={() =>
            editor
              .chain()
              .focus()
              .setTextAlign("left")
              .run()
          }
          isActive={editor.isActive({
            textAlign: "left",
          })}
          title="Align Left"
        >
          ⬛
        </ToolbarButton>

        <ToolbarButton
          onClick={() =>
            editor
              .chain()
              .focus()
              .setTextAlign("center")
              .run()
          }
          isActive={editor.isActive({
            textAlign: "center",
          })}
          title="Align Center"
        >
          ▣
        </ToolbarButton>

        <ToolbarButton
          onClick={() =>
            editor
              .chain()
              .focus()
              .setTextAlign("right")
              .run()
          }
          isActive={editor.isActive({
            textAlign: "right",
          })}
          title="Align Right"
        >
          ⬜
        </ToolbarButton>

        <Divider />

        <ToolbarButton
          onClick={() =>
            editor
              .chain()
              .focus()
              .toggleBulletList()
              .run()
          }
          isActive={editor.isActive("bulletList")}
          title="Bullet List"
        >
          • ≡
        </ToolbarButton>

        <ToolbarButton
          onClick={() =>
            editor
              .chain()
              .focus()
              .toggleOrderedList()
              .run()
          }
          isActive={editor.isActive("orderedList")}
          title="Ordered List"
        >
          1≡
        </ToolbarButton>

        <Divider />

        <ToolbarButton
          onClick={() =>
            editor
              .chain()
              .focus()
              .toggleBlockquote()
              .run()
          }
          isActive={editor.isActive("blockquote")}
          title="Blockquote"
        >
          ❝
        </ToolbarButton>

        <ToolbarButton
          onClick={() =>
            editor
              .chain()
              .focus()
              .toggleCodeBlock()
              .run()
          }
          isActive={editor.isActive("codeBlock")}
          title="Code Block"
        >
          {"{ }"}
        </ToolbarButton>

        <ToolbarButton
          onClick={() =>
            editor
              .chain()
              .focus()
              .setHorizontalRule()
              .run()
          }
          isActive={false}
          title="Horizontal Rule"
        >
          —
        </ToolbarButton>

        <Divider />

        <ToolbarButton
          onClick={setLink}
          isActive={editor.isActive("link")}
          title="Insert Link"
        >
          🔗
        </ToolbarButton>

        <ToolbarButton
          onClick={() =>
            imageInputRef.current?.click()
          }
          isActive={false}
          title="Upload Image"
        >
          🖼️
        </ToolbarButton>

        <input
          ref={imageInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleImageUpload}
        />

        <Divider />

        <ToolbarButton
          onClick={() =>
            editor.chain().focus().undo().run()
          }
          isActive={false}
          title="Undo"
        >
          ↩
        </ToolbarButton>

        <ToolbarButton
          onClick={() =>
            editor.chain().focus().redo().run()
          }
          isActive={false}
          title="Redo"
        >
          ↪
        </ToolbarButton>
      </div>

      {/* EDITOR */}
      <EditorContent
        editor={editor}
        className="tiptap-editor"
      />
    </div>
  );
}