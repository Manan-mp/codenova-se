import { useState } from "react";
import { Trash2, Copy, Check, Terminal, AlertCircle, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";

interface ConsoleProps {
  output: string;
  error: string;
  isRunning: boolean;
  executionTime?: number;
  onClear: () => void;
}

export function Console({ output, error, isRunning, executionTime, onClear }: ConsoleProps) {
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<string>(error ? "errors" : "output");

  const handleCopy = async () => {
    const textToCopy = activeTab === "output" ? output : error;
    await navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const hasOutput = output.trim().length > 0;
  const hasError = error.trim().length > 0;

  return (
    <div
      className="h-full flex flex-col bg-card border-t"
      role="region"
      aria-label="Console output"
      data-testid="console-container"
    >
      <div className="flex items-center justify-between px-4 py-2 border-b bg-muted/30">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <div className="flex items-center justify-between">
            <TabsList className="h-8">
              <TabsTrigger value="output" className="text-xs gap-1 h-7 px-3">
                <Terminal className="h-3 w-3" />
                Output
                {hasOutput && (
                  <CheckCircle className="h-3 w-3 text-green-500" aria-label="Has output" />
                )}
              </TabsTrigger>
              <TabsTrigger value="errors" className="text-xs gap-1 h-7 px-3">
                <AlertCircle className="h-3 w-3" />
                Errors
                {hasError && (
                  <span className="ml-1 px-1.5 py-0.5 text-[10px] bg-destructive/20 text-destructive rounded">
                    1
                  </span>
                )}
              </TabsTrigger>
            </TabsList>

            <div className="flex items-center gap-2">
              {executionTime !== undefined && (
                <span className="text-xs text-muted-foreground" aria-label="Execution time">
                  {executionTime}ms
                </span>
              )}
              <Button
                variant="ghost"
                size="icon"
                onClick={handleCopy}
                disabled={!hasOutput && !hasError}
                aria-label={copied ? "Copied" : "Copy to clipboard"}
                data-testid="button-copy-output"
                className="h-7 w-7"
              >
                {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={onClear}
                disabled={!hasOutput && !hasError}
                aria-label="Clear console"
                data-testid="button-clear-console"
                className="h-7 w-7"
              >
                <Trash2 className="h-3 w-3" />
              </Button>
            </div>
          </div>

          <TabsContent value="output" className="mt-0 flex-1">
            <ScrollArea className="h-[calc(100%-2.5rem)]">
              <pre
                className={cn(
                  "p-4 font-mono text-sm whitespace-pre-wrap",
                  isRunning && "animate-pulse"
                )}
                role="log"
                aria-live="polite"
                data-testid="console-output"
              >
                {isRunning ? (
                  <span className="text-muted-foreground">Running code...</span>
                ) : hasOutput ? (
                  output
                ) : (
                  <span className="text-muted-foreground italic">
                    No output yet. Run your code to see results here.
                  </span>
                )}
              </pre>
            </ScrollArea>
          </TabsContent>

          <TabsContent value="errors" className="mt-0 flex-1">
            <ScrollArea className="h-[calc(100%-2.5rem)]">
              <pre
                className="p-4 font-mono text-sm text-destructive whitespace-pre-wrap"
                role="alert"
                aria-live="assertive"
                data-testid="console-errors"
              >
                {hasError ? (
                  error
                ) : (
                  <span className="text-muted-foreground italic">
                    No errors. Your code is running smoothly!
                  </span>
                )}
              </pre>
            </ScrollArea>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
