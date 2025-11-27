import { Play, Save, Loader2, Download, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

interface EditorToolbarProps {
  language: string;
  onLanguageChange: (language: string) => void;
  onRun: () => void;
  onSave: () => void;
  isRunning: boolean;
  isSaving: boolean;
  hasUnsavedChanges: boolean;
  fileName?: string;
}

const LANGUAGE_OPTIONS = [
  { value: "javascript", label: "JavaScript" },
  { value: "python", label: "Python" },
  { value: "cpp", label: "C++" },
];

export function EditorToolbar({
  language,
  onLanguageChange,
  onRun,
  onSave,
  isRunning,
  isSaving,
  hasUnsavedChanges,
  fileName,
}: EditorToolbarProps) {
  return (
    <div
      className="flex items-center justify-between px-4 py-2 border-b bg-card/50"
      role="toolbar"
      aria-label="Editor toolbar"
      data-testid="editor-toolbar"
    >
      <div className="flex items-center gap-2">
        <Select value={language} onValueChange={onLanguageChange}>
          <SelectTrigger
            className="w-[140px] h-8"
            aria-label="Select programming language"
            data-testid="select-language"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {LANGUAGE_OPTIONS.map((lang) => (
              <SelectItem key={lang.value} value={lang.value}>
                {lang.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {fileName && (
          <>
            <Separator orientation="vertical" className="h-6" />
            <span className="text-sm text-muted-foreground flex items-center gap-1">
              {fileName}
              {hasUnsavedChanges && (
                <span className="w-2 h-2 rounded-full bg-warning" aria-label="Unsaved changes" />
              )}
            </span>
          </>
        )}
      </div>

      <div className="flex items-center gap-2">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              onClick={onSave}
              disabled={isSaving || !hasUnsavedChanges}
              aria-label="Save file (Ctrl+S)"
              data-testid="button-save"
              className="h-8 w-8"
            >
              {isSaving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            <p>Save (Ctrl+S)</p>
          </TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              onClick={onRun}
              disabled={isRunning}
              className="gap-2"
              aria-label="Run code (Ctrl+Enter)"
              data-testid="button-run"
            >
              {isRunning ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Running...
                </>
              ) : (
                <>
                  <Play className="h-4 w-4" />
                  Run
                </>
              )}
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            <p>Run Code (Ctrl+Enter)</p>
          </TooltipContent>
        </Tooltip>
      </div>
    </div>
  );
}
