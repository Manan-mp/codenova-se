import { useCallback, useRef, useEffect } from "react";
import Editor, { OnMount, OnChange } from "@monaco-editor/react";
import { useTheme } from "@/contexts/ThemeContext";
import { Skeleton } from "@/components/ui/skeleton";

interface CodeEditorProps {
  value: string;
  onChange: (value: string) => void;
  language: string;
  onRunCode?: () => void;
  onSave?: () => void;
  readOnly?: boolean;
}

const LANGUAGE_MAP: Record<string, string> = {
  javascript: "javascript",
  python: "python",
  cpp: "cpp",
  "c++": "cpp",
  typescript: "typescript",
};

export function CodeEditor({
  value,
  onChange,
  language,
  onRunCode,
  onSave,
  readOnly = false,
}: CodeEditorProps) {
  const { theme, fontSize, fontFamily } = useTheme();
  const editorRef = useRef<any>(null);

  const getMonacoTheme = () => {
    switch (theme) {
      case "light":
      case "high-contrast-light":
        return "vs";
      case "dark":
      case "high-contrast-dark":
      default:
        return "vs-dark";
    }
  };

  const getFontSize = () => {
    switch (fontSize) {
      case "small":
        return 12;
      case "large":
        return 16;
      case "medium":
      default:
        return 14;
    }
  };

  const getFontFamily = () => {
    switch (fontFamily) {
      case "fira":
        return "'Fira Code', monospace";
      case "opendyslexic":
        return "'OpenDyslexic Mono', 'OpenDyslexic', monospace";
      case "jetbrains":
      default:
        return "'JetBrains Mono', monospace";
    }
  };

  const handleEditorMount: OnMount = (editor, monaco) => {
    editorRef.current = editor;

    // Add keyboard shortcuts
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => {
      onRunCode?.();
    });

    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS, () => {
      onSave?.();
    });

    // Focus the editor
    editor.focus();

    // Set ARIA label for accessibility
    const domNode = editor.getDomNode();
    if (domNode) {
      domNode.setAttribute("aria-label", `Code editor for ${language}`);
      domNode.setAttribute("role", "textbox");
      domNode.setAttribute("aria-multiline", "true");
    }
  };

  const handleChange: OnChange = (newValue) => {
    onChange(newValue || "");
  };

  // Update editor options when theme/font changes
  useEffect(() => {
    if (editorRef.current) {
      editorRef.current.updateOptions({
        fontSize: getFontSize(),
        fontFamily: getFontFamily(),
      });
    }
  }, [fontSize, fontFamily]);

  const monacoLanguage = LANGUAGE_MAP[language.toLowerCase()] || language;

  return (
    <div className="h-full w-full" data-testid="code-editor-container">
      <Editor
        height="100%"
        language={monacoLanguage}
        value={value}
        theme={getMonacoTheme()}
        onChange={handleChange}
        onMount={handleEditorMount}
        loading={
          <div className="h-full w-full p-4 space-y-2">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-4 w-1/3" />
          </div>
        }
        options={{
          fontSize: getFontSize(),
          fontFamily: getFontFamily(),
          minimap: { enabled: true },
          wordWrap: "on",
          lineNumbers: "on",
          roundedSelection: true,
          scrollBeyondLastLine: false,
          automaticLayout: true,
          tabSize: 2,
          readOnly,
          accessibilitySupport: "on",
          ariaLabel: `Code editor for ${language}`,
          cursorBlinking: "smooth",
          cursorSmoothCaretAnimation: "on",
          smoothScrolling: true,
          padding: { top: 16, bottom: 16 },
          renderLineHighlight: "all",
          renderWhitespace: "selection",
          bracketPairColorization: { enabled: true },
          guides: {
            bracketPairs: true,
            indentation: true,
          },
          suggest: {
            showKeywords: true,
            showSnippets: true,
          },
          quickSuggestions: {
            other: true,
            comments: false,
            strings: false,
          },
        }}
      />
    </div>
  );
}
