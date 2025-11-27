import { Settings, Type, Keyboard, Monitor } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import { useTheme } from "@/contexts/ThemeContext";
import { Card } from "@/components/ui/card";

export function AccessibilitySettings() {
  const { theme, fontSize, fontFamily, setTheme, setFontSize, setFontFamily } = useTheme();

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Accessibility settings"
          data-testid="button-accessibility-settings"
        >
          <Settings className="h-4 w-4" />
        </Button>
      </SheetTrigger>
      <SheetContent className="w-[400px] sm:w-[540px] overflow-y-auto">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Accessibility Settings
          </SheetTitle>
          <SheetDescription>
            Customize your coding experience with accessibility options.
          </SheetDescription>
        </SheetHeader>

        <div className="mt-6 space-y-6">
          {/* Theme Selection */}
          <Card className="p-4">
            <div className="flex items-center gap-2 mb-4">
              <Monitor className="h-4 w-4 text-muted-foreground" />
              <Label className="text-base font-semibold">Theme</Label>
            </div>
            <RadioGroup
              value={theme}
              onValueChange={(value) => setTheme(value as typeof theme)}
              className="grid grid-cols-2 gap-2"
            >
              <div className="flex items-center space-x-2 p-3 rounded-md border hover-elevate">
                <RadioGroupItem value="light" id="theme-light" />
                <Label htmlFor="theme-light" className="cursor-pointer">Light</Label>
              </div>
              <div className="flex items-center space-x-2 p-3 rounded-md border hover-elevate">
                <RadioGroupItem value="dark" id="theme-dark" />
                <Label htmlFor="theme-dark" className="cursor-pointer">Dark</Label>
              </div>
              <div className="flex items-center space-x-2 p-3 rounded-md border hover-elevate">
                <RadioGroupItem value="high-contrast-light" id="theme-hc-light" />
                <Label htmlFor="theme-hc-light" className="cursor-pointer text-sm">High Contrast Light</Label>
              </div>
              <div className="flex items-center space-x-2 p-3 rounded-md border hover-elevate">
                <RadioGroupItem value="high-contrast-dark" id="theme-hc-dark" />
                <Label htmlFor="theme-hc-dark" className="cursor-pointer text-sm">High Contrast Dark</Label>
              </div>
            </RadioGroup>
          </Card>

          <Separator />

          {/* Font Size */}
          <Card className="p-4">
            <div className="flex items-center gap-2 mb-4">
              <Type className="h-4 w-4 text-muted-foreground" />
              <Label className="text-base font-semibold">Font Size</Label>
            </div>
            <RadioGroup
              value={fontSize}
              onValueChange={(value) => setFontSize(value as typeof fontSize)}
              className="space-y-2"
            >
              <div className="flex items-center space-x-2 p-3 rounded-md border hover-elevate">
                <RadioGroupItem value="small" id="size-small" />
                <Label htmlFor="size-small" className="cursor-pointer">
                  <span className="text-xs">Small (12px)</span>
                </Label>
              </div>
              <div className="flex items-center space-x-2 p-3 rounded-md border hover-elevate">
                <RadioGroupItem value="medium" id="size-medium" />
                <Label htmlFor="size-medium" className="cursor-pointer">
                  <span className="text-sm">Medium (14px)</span>
                </Label>
              </div>
              <div className="flex items-center space-x-2 p-3 rounded-md border hover-elevate">
                <RadioGroupItem value="large" id="size-large" />
                <Label htmlFor="size-large" className="cursor-pointer">
                  <span className="text-base">Large (16px)</span>
                </Label>
              </div>
            </RadioGroup>
          </Card>

          <Separator />

          {/* Font Family */}
          <Card className="p-4">
            <div className="flex items-center gap-2 mb-4">
              <Type className="h-4 w-4 text-muted-foreground" />
              <Label className="text-base font-semibold">Font Family</Label>
            </div>
            <RadioGroup
              value={fontFamily}
              onValueChange={(value) => setFontFamily(value as typeof fontFamily)}
              className="space-y-2"
            >
              <div className="flex items-center space-x-2 p-3 rounded-md border hover-elevate">
                <RadioGroupItem value="jetbrains" id="font-jetbrains" />
                <Label htmlFor="font-jetbrains" className="cursor-pointer">
                  <span style={{ fontFamily: "'JetBrains Mono', monospace" }}>JetBrains Mono</span>
                </Label>
              </div>
              <div className="flex items-center space-x-2 p-3 rounded-md border hover-elevate">
                <RadioGroupItem value="fira" id="font-fira" />
                <Label htmlFor="font-fira" className="cursor-pointer">
                  <span style={{ fontFamily: "'Fira Code', monospace" }}>Fira Code</span>
                </Label>
              </div>
              <div className="flex items-center space-x-2 p-3 rounded-md border hover-elevate">
                <RadioGroupItem value="opendyslexic" id="font-opendyslexic" />
                <Label htmlFor="font-opendyslexic" className="cursor-pointer flex flex-col">
                  <span>OpenDyslexic</span>
                  <span className="text-xs text-muted-foreground">Dyslexia-friendly font</span>
                </Label>
              </div>
            </RadioGroup>
          </Card>

          <Separator />

          {/* Keyboard Shortcuts Reference */}
          <Card className="p-4">
            <div className="flex items-center gap-2 mb-4">
              <Keyboard className="h-4 w-4 text-muted-foreground" />
              <Label className="text-base font-semibold">Keyboard Shortcuts</Label>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Run Code</span>
                <kbd className="px-2 py-1 bg-muted rounded text-xs font-mono">Ctrl + Enter</kbd>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Save File</span>
                <kbd className="px-2 py-1 bg-muted rounded text-xs font-mono">Ctrl + S</kbd>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">New File</span>
                <kbd className="px-2 py-1 bg-muted rounded text-xs font-mono">Ctrl + N</kbd>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Toggle Comment</span>
                <kbd className="px-2 py-1 bg-muted rounded text-xs font-mono">Ctrl + /</kbd>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Focus Editor</span>
                <kbd className="px-2 py-1 bg-muted rounded text-xs font-mono">Ctrl + 1</kbd>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Focus Learning Panel</span>
                <kbd className="px-2 py-1 bg-muted rounded text-xs font-mono">Ctrl + 2</kbd>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Focus Console</span>
                <kbd className="px-2 py-1 bg-muted rounded text-xs font-mono">Ctrl + 3</kbd>
              </div>
            </div>
          </Card>
        </div>
      </SheetContent>
    </Sheet>
  );
}
