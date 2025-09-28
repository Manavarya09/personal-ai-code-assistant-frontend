"use client";

import { useRef, useEffect, useState } from "react";
import { Editor, OnMount } from "@monaco-editor/react";
import * as monaco from "monaco-editor";

interface MonacoEditorProps {
  value: string;
  onChange: (value: string) => void;
  onCursorChange?: (position: { line: number; column: number }) => void;
  aiSuggestion?: string;
  language?: string;
  readOnly?: boolean;
}

export default function MonacoEditor({
  value,
  onChange,
  onCursorChange,
  aiSuggestion,
  language = "python",
  readOnly = false,
}: MonacoEditorProps) {
  const editorRef = useRef<monaco.editor.IStandaloneCodeEditor | null>(null);
  const [decorations, setDecorations] = useState<string[]>([]);

  const handleEditorDidMount: OnMount = (editor, monaco) => {
    editorRef.current = editor;

    // Configure editor options
    editor.updateOptions({
      minimap: { enabled: true },
      fontSize: 14,
      lineNumbers: "on",
      roundedSelection: false,
      scrollBeyondLastLine: false,
      automaticLayout: true,
      tabSize: 4,
      insertSpaces: true,
      wordWrap: "on",
      theme: "vs-dark",
      suggestOnTriggerCharacters: true,
      acceptSuggestionOnCommitCharacter: true,
      acceptSuggestionOnEnter: "on",
      snippetSuggestions: "top",
    });

    // Handle cursor position changes
    editor.onDidChangeCursorPosition((e) => {
      if (onCursorChange) {
        onCursorChange({
          line: e.position.lineNumber,
          column: e.position.column,
        });
      }
    });

    // Handle Tab key for AI suggestions
    editor.addCommand(monaco.KeyCode.Tab, () => {
      if (aiSuggestion) {
        const position = editor.getPosition();
        if (position) {
          const currentLine = editor.getModel()?.getLineContent(position.lineNumber) || "";
          const beforeCursor = currentLine.substring(0, position.column - 1);
          const afterCursor = currentLine.substring(position.column - 1);
          
          // Insert AI suggestion at cursor position
          editor.executeEdits("", [
            {
              range: new monaco.Range(
                position.lineNumber,
                position.column,
                position.lineNumber,
                position.column
              ),
              text: aiSuggestion,
            },
          ]);
        }
      }
    });

    // Ctrl+Space for triggering AI completion
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Space, () => {
      // This will be handled by parent component
      const event = new CustomEvent("trigger-ai-completion", {
        detail: {
          position: editor.getPosition(),
          content: editor.getValue(),
        },
      });
      window.dispatchEvent(event);
    });

    // Custom theme
    monaco.editor.defineTheme("ai-dark", {
      base: "vs-dark",
      inherit: true,
      rules: [
        { token: "comment", foreground: "6A9955", fontStyle: "italic" },
        { token: "keyword", foreground: "569CD6" },
        { token: "string", foreground: "CE9178" },
        { token: "number", foreground: "B5CEA8" },
      ],
      colors: {
        "editor.background": "#0f0f23",
        "editor.foreground": "#d4d4d8",
        "editor.lineHighlightBackground": "#1e1e2e",
        "editor.selectionBackground": "#264f78",
        "editorCursor.foreground": "#f8f8f2",
        "editorWhitespace.foreground": "#3e3e3e",
      },
    });

    monaco.editor.setTheme("ai-dark");
  };

  // Update AI suggestion decorations
  useEffect(() => {
    if (editorRef.current && aiSuggestion) {
      const position = editorRef.current.getPosition();
      if (position) {
        const newDecorations = editorRef.current.deltaDecorations(
          decorations,
          [
            {
              range: new monaco.Range(
                position.lineNumber,
                position.column,
                position.lineNumber,
                position.column
              ),
              options: {
                className: "ai-suggestion",
                afterContentClassName: "ai-suggestion-content",
                after: {
                  content: aiSuggestion,
                  inlineClassName: "ai-suggestion",
                },
              },
            },
          ]
        );
        setDecorations(newDecorations);
      }
    } else if (editorRef.current) {
      const newDecorations = editorRef.current.deltaDecorations(decorations, []);
      setDecorations(newDecorations);
    }
  }, [aiSuggestion, decorations]);

  return (
    <div className="h-full w-full">
      <Editor
        height="100%"
        language={language}
        value={value}
        onChange={(val) => onChange(val || "")}
        onMount={handleEditorDidMount}
        options={{
          readOnly,
          contextmenu: true,
          minimap: { enabled: true },
          scrollBeyondLastLine: false,
          fontSize: 14,
          lineNumbers: "on",
          automaticLayout: true,
        }}
        theme="vs-dark"
      />
    </div>
  );
}