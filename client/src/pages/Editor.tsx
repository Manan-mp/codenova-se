import { useState, useEffect, useCallback, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Code2, PanelLeftClose, PanelLeft, LogOut, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { ThemeToggle } from "@/components/ThemeToggle";
import { AccessibilitySettings } from "@/components/AccessibilitySettings";
import { ProjectSelector } from "@/components/ProjectSelector";
import { FileExplorer } from "@/components/FileExplorer";
import { CodeEditor } from "@/components/CodeEditor";
import { EditorToolbar } from "@/components/EditorToolbar";
import { Console } from "@/components/Console";
import { LearningPanel } from "@/components/LearningPanel";
import type { Project, File } from "@shared/schema";

const DEFAULT_CODE: Record<string, string> = {
  javascript: `// Welcome to CodeNova!
// Write your JavaScript code here

function greet(name) {
  return \`Hello, \${name}! Welcome to coding.\`;
}

console.log(greet("World"));
`,
  python: `# Welcome to CodeNova!
# Write your Python code here

def greet(name):
    return f"Hello, {name}! Welcome to coding."

print(greet("World"))
`,
  cpp: `// Welcome to CodeNova!
// Write your C++ code here

#include <iostream>
#include <string>

std::string greet(const std::string& name) {
    return "Hello, " + name + "! Welcome to coding.";
}

int main() {
    std::cout << greet("World") << std::endl;
    return 0;
}
`,
};

export default function Editor() {
  const { user } = useAuth();
  const { toast } = useToast();

  const [activeProject, setActiveProject] = useState<Project | null>(null);
  const [activeFile, setActiveFile] = useState<File | null>(null);
  const [code, setCode] = useState("");
  const [language, setLanguage] = useState("javascript");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [executionTime, setExecutionTime] = useState<number | undefined>();
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  
  const originalCodeRef = useRef("");

  // Fetch projects
  const { data: projects = [], isLoading: projectsLoading } = useQuery<Project[]>({
    queryKey: ["/api/projects"],
  });

  // Fetch files for active project
  const { data: files = [], isLoading: filesLoading } = useQuery<File[]>({
    queryKey: ["/api/projects", activeProject?.id, "files"],
    enabled: !!activeProject?.id,
  });

  // Create project mutation
  const createProjectMutation = useMutation({
    mutationFn: async ({ name, description, language }: { name: string; description: string; language: string }) => {
      return await apiRequest<Project>("POST", "/api/projects", { name, description, language });
    },
    onSuccess: (newProject: Project) => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects"] });
      setActiveProject(newProject);
      toast({ title: "Project created", description: `"${newProject.name}" has been created.` });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to create project.", variant: "destructive" });
    },
  });

  // Delete project mutation
  const deleteProjectMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest("DELETE", `/api/projects/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects"] });
      if (activeProject) {
        setActiveProject(null);
        setActiveFile(null);
        setCode(DEFAULT_CODE[language]);
      }
      toast({ title: "Project deleted" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to delete project.", variant: "destructive" });
    },
  });

  // Create file mutation
  const createFileMutation = useMutation({
    mutationFn: async ({ name, language }: { name: string; language: string }) => {
      return await apiRequest<File>("POST", `/api/projects/${activeProject?.id}/files`, {
        name,
        language,
        content: DEFAULT_CODE[language] || "",
      });
    },
    onSuccess: (newFile: File) => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects", activeProject?.id, "files"] });
      setActiveFile(newFile);
      setCode(newFile.content || "");
      originalCodeRef.current = newFile.content || "";
      setLanguage(newFile.language);
      toast({ title: "File created", description: `"${newFile.name}" has been created.` });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to create file.", variant: "destructive" });
    },
  });

  // Update file mutation
  const updateFileMutation = useMutation({
    mutationFn: async ({ id, content, name }: { id: string; content?: string; name?: string }) => {
      return await apiRequest<File>("PATCH", `/api/files/${id}`, { content, name });
    },
    onSuccess: (updatedFile: File) => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects", activeProject?.id, "files"] });
      originalCodeRef.current = code;
      setHasUnsavedChanges(false);
      toast({ title: "File saved" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to save file.", variant: "destructive" });
    },
  });

  // Delete file mutation
  const deleteFileMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest("DELETE", `/api/files/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects", activeProject?.id, "files"] });
      if (activeFile) {
        setActiveFile(null);
        setCode(DEFAULT_CODE[language]);
        originalCodeRef.current = DEFAULT_CODE[language];
      }
      toast({ title: "File deleted" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to delete file.", variant: "destructive" });
    },
  });

  // Run code mutation
  const runCodeMutation = useMutation({
    mutationFn: async () => {
      const result = await apiRequest<{ output: string; error: string; executionTime: number }>(
        "POST", 
        "/api/execute", 
        { code, language }
      );
      return result;
    },
    onSuccess: (result) => {
      setOutput(result.output || "");
      setError(result.error || "");
      setExecutionTime(result.executionTime);
    },
    onError: () => {
      setError("Failed to execute code. Please try again.");
      toast({ title: "Execution failed", variant: "destructive" });
    },
  });

  // Initialize with default code
  useEffect(() => {
    if (!activeFile) {
      setCode(DEFAULT_CODE[language] || "");
      originalCodeRef.current = DEFAULT_CODE[language] || "";
    }
  }, [language, activeFile]);

  // Track unsaved changes
  useEffect(() => {
    setHasUnsavedChanges(code !== originalCodeRef.current);
  }, [code]);

  // Handle file selection
  const handleSelectFile = (file: File) => {
    if (hasUnsavedChanges && activeFile) {
      // Auto-save before switching
      updateFileMutation.mutate({ id: activeFile.id, content: code });
    }
    setActiveFile(file);
    setCode(file.content || "");
    originalCodeRef.current = file.content || "";
    setLanguage(file.language);
    setHasUnsavedChanges(false);
  };

  // Handle save
  const handleSave = useCallback(() => {
    if (activeFile && hasUnsavedChanges) {
      updateFileMutation.mutate({ id: activeFile.id, content: code });
    }
  }, [activeFile, code, hasUnsavedChanges, updateFileMutation]);

  // Handle run
  const handleRun = useCallback(() => {
    runCodeMutation.mutate();
  }, [runCodeMutation]);

  // Handle language change
  const handleLanguageChange = (newLanguage: string) => {
    setLanguage(newLanguage);
    if (!activeFile) {
      setCode(DEFAULT_CODE[newLanguage] || "");
      originalCodeRef.current = DEFAULT_CODE[newLanguage] || "";
    }
  };

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "s") {
        e.preventDefault();
        handleSave();
      }
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        e.preventDefault();
        handleRun();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleSave, handleRun]);

  return (
    <div className="h-screen flex flex-col bg-background" data-testid="editor-page">
      {/* Skip link for accessibility */}
      <a href="#editor-main" className="skip-link">
        Skip to editor
      </a>

      {/* Header */}
      <header className="h-14 border-b bg-card/50 flex items-center justify-between px-4 shrink-0">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Code2 className="h-6 w-6 text-primary" />
            <span className="font-bold text-lg hidden sm:inline">CodeNova</span>
          </div>

          <ProjectSelector
            projects={projects}
            activeProject={activeProject}
            onSelectProject={setActiveProject}
            onCreateProject={(name, description, language) =>
              createProjectMutation.mutate({ name, description, language })
            }
            onDeleteProject={(id) => deleteProjectMutation.mutate(id)}
            isLoading={projectsLoading}
          />
        </div>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <AccessibilitySettings />

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="gap-2" data-testid="button-user-menu">
                <Avatar className="h-7 w-7">
                  <AvatarImage src={user?.profileImageUrl || undefined} alt={user?.firstName || "User"} />
                  <AvatarFallback>
                    {user?.firstName?.[0] || user?.email?.[0] || "U"}
                  </AvatarFallback>
                </Avatar>
                <span className="hidden sm:inline text-sm">
                  {user?.firstName || user?.email?.split("@")[0] || "User"}
                </span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>
                <div className="flex flex-col">
                  <span>{user?.firstName} {user?.lastName}</span>
                  <span className="text-xs text-muted-foreground font-normal">{user?.email}</span>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => window.location.href = "/api/logout"}
                className="text-destructive"
                data-testid="button-logout"
              >
                <LogOut className="h-4 w-4 mr-2" />
                Sign Out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      {/* Main Content */}
      <main id="editor-main" className="flex-1 flex overflow-hidden">
        <ResizablePanelGroup direction="horizontal">
          {/* File Explorer Sidebar */}
          {isSidebarOpen && (
            <>
              <ResizablePanel defaultSize={15} minSize={10} maxSize={25}>
                <div className="h-full flex flex-col">
                  <div className="flex items-center justify-between px-2 py-1 border-b">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setIsSidebarOpen(false)}
                      aria-label="Close sidebar"
                      className="h-7 w-7"
                    >
                      <PanelLeftClose className="h-4 w-4" />
                    </Button>
                  </div>
                  <FileExplorer
                    files={files}
                    activeFileId={activeFile?.id || null}
                    onSelectFile={handleSelectFile}
                    onCreateFile={(name, language) =>
                      createFileMutation.mutate({ name, language })
                    }
                    onDeleteFile={(id) => deleteFileMutation.mutate(id)}
                    onRenameFile={(id, name) =>
                      updateFileMutation.mutate({ id, name })
                    }
                    isLoading={filesLoading}
                  />
                </div>
              </ResizablePanel>
              <ResizableHandle withHandle />
            </>
          )}

          {/* Editor Panel */}
          <ResizablePanel defaultSize={isSidebarOpen ? 50 : 60} minSize={30}>
            <div className="h-full flex flex-col">
              {!isSidebarOpen && (
                <div className="px-2 py-1 border-b">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setIsSidebarOpen(true)}
                    aria-label="Open sidebar"
                    className="h-7 w-7"
                  >
                    <PanelLeft className="h-4 w-4" />
                  </Button>
                </div>
              )}
              <EditorToolbar
                language={language}
                onLanguageChange={handleLanguageChange}
                onRun={handleRun}
                onSave={handleSave}
                isRunning={runCodeMutation.isPending}
                isSaving={updateFileMutation.isPending}
                hasUnsavedChanges={hasUnsavedChanges}
                fileName={activeFile?.name}
              />
              
              <ResizablePanelGroup direction="vertical" className="flex-1">
                <ResizablePanel defaultSize={70} minSize={30}>
                  <CodeEditor
                    value={code}
                    onChange={setCode}
                    language={language}
                    onRunCode={handleRun}
                    onSave={handleSave}
                  />
                </ResizablePanel>
                <ResizableHandle withHandle />
                <ResizablePanel defaultSize={30} minSize={15}>
                  <Console
                    output={output}
                    error={error}
                    isRunning={runCodeMutation.isPending}
                    executionTime={executionTime}
                    onClear={() => {
                      setOutput("");
                      setError("");
                      setExecutionTime(undefined);
                    }}
                  />
                </ResizablePanel>
              </ResizablePanelGroup>
            </div>
          </ResizablePanel>

          <ResizableHandle withHandle />

          {/* Learning Panel */}
          <ResizablePanel defaultSize={35} minSize={20} maxSize={50}>
            <LearningPanel
              currentLanguage={language}
              currentCode={code}
              currentError={error}
            />
          </ResizablePanel>
        </ResizablePanelGroup>
      </main>
    </div>
  );
}
