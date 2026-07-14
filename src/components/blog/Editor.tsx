import { useState, useRef } from 'react';
import { Bold, Italic, Heading1, Heading2, List, ListOrdered, Quote, Code, Link2, Image as ImageIcon, Eye, Pencil } from 'lucide-react';
import { cn } from '@/lib/utils';

interface EditorProps {
  value: string;
  onChange: (value: string) => void;
}

export function Editor({ value, onChange }: EditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [mode, setMode] = useState<'write' | 'preview'>('write');

  const insertText = (before: string, after = '', placeholder = '') => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selected = value.substring(start, end) || placeholder;
    const newText = value.substring(0, start) + before + selected + after + value.substring(end);
    onChange(newText);
    requestAnimationFrame(() => {
      textarea.focus();
      textarea.setSelectionRange(start + before.length, start + before.length + selected.length);
    });
  };

  const insertLine = (prefix: string) => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    const start = textarea.selectionStart;
    const lineStart = value.lastIndexOf('\n', start - 1) + 1;
    const newText = value.substring(0, lineStart) + prefix + value.substring(lineStart);
    onChange(newText);
    requestAnimationFrame(() => {
      textarea.focus();
      textarea.setSelectionRange(start + prefix.length, start + prefix.length);
    });
  };

  const tools = [
    { Icon: Bold, label: 'Bold', action: () => insertText('**', '**', 'bold text') },
    { Icon: Italic, label: 'Italic', action: () => insertText('*', '*', 'italic text') },
    { Icon: Heading1, label: 'Heading 1', action: () => insertLine('# ') },
    { Icon: Heading2, label: 'Heading 2', action: () => insertLine('## ') },
    { Icon: List, label: 'Bullet list', action: () => insertLine('- ') },
    { Icon: ListOrdered, label: 'Numbered list', action: () => insertLine('1. ') },
    { Icon: Quote, label: 'Quote', action: () => insertLine('> ') },
    { Icon: Code, label: 'Code', action: () => insertText('`', '`', 'code') },
    { Icon: Link2, label: 'Link', action: () => insertText('[', '](https://)', 'link text') },
    { Icon: ImageIcon, label: 'Image', action: () => insertText('![', '](https://images.pexels.com/...)', 'alt text') },
  ];

  return (
    <div className="card-surface overflow-hidden">
      {/* Toolbar */}
      <div className="flex items-center justify-between border-b border-ink-100 dark:border-ink-800 px-3 py-2">
        <div className="flex items-center gap-1 flex-wrap">
          {tools.map((tool) => (
            <button
              key={tool.label}
              onClick={tool.action}
              title={tool.label}
              className="p-2 rounded-lg text-ink-500 dark:text-ink-400 hover:bg-ink-100 dark:hover:bg-ink-800 hover:text-ink-900 dark:hover:text-white transition-colors"
            >
              <tool.Icon className="h-4 w-4" />
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1 bg-ink-100 dark:bg-ink-800 rounded-lg p-1">
          <button
            onClick={() => setMode('write')}
            className={cn(
              'flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors',
              mode === 'write'
                ? 'bg-white dark:bg-ink-700 text-ink-900 dark:text-white shadow-sm'
                : 'text-ink-500 dark:text-ink-400',
            )}
          >
            <Pencil className="h-3.5 w-3.5" /> Write
          </button>
          <button
            onClick={() => setMode('preview')}
            className={cn(
              'flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors',
              mode === 'preview'
                ? 'bg-white dark:bg-ink-700 text-ink-900 dark:text-white shadow-sm'
                : 'text-ink-500 dark:text-ink-400',
            )}
          >
            <Eye className="h-3.5 w-3.5" /> Preview
          </button>
        </div>
      </div>

      {/* Editor / Preview */}
      {mode === 'write' ? (
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Start writing your story... Use Markdown for formatting."
          className="w-full min-h-[500px] p-6 bg-transparent text-ink-900 dark:text-ink-100 placeholder:text-ink-400 focus:outline-none resize-y font-mono text-sm leading-relaxed"
        />
      ) : (
        <div className="p-6 min-h-[500px] prose-blog">
          <MarkdownPreview content={value} />
        </div>
      )}
    </div>
  );
}

function MarkdownPreview({ content }: { content: string }) {
  const html = renderMarkdown(content);
  return <div dangerouslySetInnerHTML={{ __html: html }} />;
}

function renderMarkdown(md: string): string {
  let html = md;
  // Code blocks
  html = html.replace(/```([\s\S]*?)```/g, (_, code) => `<pre><code>${escapeHtml(code.trim())}</code></pre>`);
  // Headings
  html = html.replace(/^### (.*$)/gm, '<h3>$1</h3>');
  html = html.replace(/^## (.*$)/gm, '<h2>$1</h2>');
  html = html.replace(/^# (.*$)/gm, '<h1>$1</h1>');
  // Bold and italic
  html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
  html = html.replace(/\*(.*?)\*/g, '<em>$1</em>');
  // Inline code
  html = html.replace(/`(.*?)`/g, '<code>$1</code>');
  // Links
  html = html.replace(/\[(.*?)\]\((.*?)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
  // Images
  html = html.replace(/!\[(.*?)\]\((.*?)\)/g, '<img src="$2" alt="$1" />');
  // Blockquotes
  html = html.replace(/^> (.*$)/gm, '<blockquote>$1</blockquote>');
  // Ordered lists
  html = html.replace(/^(\d+)\. (.*$)/gm, '<li>$2</li>');
  // Unordered lists
  html = html.replace(/^[-*] (.*$)/gm, '<li>$1</li>');
  // Wrap consecutive <li> in <ul>
  html = html.replace(/(<li>.*?<\/li>\n?)+/g, (match) => `<ul>${match}</ul>`);
  // Paragraphs
  html = html.split('\n\n').map((block) => {
    if (block.startsWith('<') && !block.startsWith('<li>')) return block;
    return block.trim() ? `<p>${block.replace(/\n/g, '<br>')}</p>` : '';
  }).join('\n');
  return html;
}

function escapeHtml(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
