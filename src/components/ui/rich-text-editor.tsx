"use client";

import dynamic from "next/dynamic";
import "react-quill-new/dist/quill.snow.css";

const ReactQuill = dynamic(() => import("react-quill-new"), { ssr: false });

function toEmbedUrl(url: string): string {
  // https://www.youtube.com/watch?v=VIDEO_ID
  const watchMatch = url.match(/[?&]v=([^&#]+)/);
  if (watchMatch) return `https://www.youtube.com/embed/${watchMatch[1]}`;

  // https://youtu.be/VIDEO_ID
  const shortMatch = url.match(/youtu\.be\/([^?&#]+)/);
  if (shortMatch) return `https://www.youtube.com/embed/${shortMatch[1]}`;

  // https://www.youtube.com/embed/VIDEO_ID  — already embed
  if (url.includes("youtube.com/embed/")) return url;

  // Non-YouTube: return as-is and let the browser handle it
  return url;
}

// Modules must be defined outside the component to avoid Quill re-initialization on every render.
const TOOLBAR_MODULES = {
  toolbar: {
    container: [
      [{ header: [2, 3, false] }],
      ["bold", "italic", "underline", "strike"],
      [{ list: "ordered" }, { list: "bullet" }],
      ["blockquote", "link", "video"],
      ["clean"],
    ],
    handlers: {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      video(this: { quill: any }) {
        const url = prompt("URL del video (YouTube u otro):");
        if (!url?.trim()) return;
        const embedUrl = toEmbedUrl(url.trim());
        const range = this.quill.getSelection(true);
        this.quill.insertEmbed(range.index, "video", embedUrl, "user");
        this.quill.setSelection(range.index + 1, 0);
      },
    },
  },
};

const FORMATS = [
  "header",
  "bold", "italic", "underline", "strike",
  "list",
  "blockquote", "link", "video",
];

type RichTextEditorProps = {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  minHeight?: number;
};

export function RichTextEditor({
  value,
  onChange,
  placeholder,
  disabled = false,
  minHeight = 200,
}: RichTextEditorProps) {
  return (
    <div
      className="rich-text-editor"
      style={{ "--rte-min-height": `${minHeight}px` } as React.CSSProperties}
    >
      <ReactQuill
        theme="snow"
        value={value}
        onChange={onChange}
        modules={TOOLBAR_MODULES}
        formats={FORMATS}
        placeholder={placeholder}
        readOnly={disabled}
      />
    </div>
  );
}
