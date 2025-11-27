import { useState } from "react";
import {
  FileCode,
  FilePlus,
  Trash2,
  Edit2,
  Check,
  X,
  FolderOpen,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import type { File } from "@shared/schema";

interface FileExplorerProps {
  files: File[];
  activeFileId: string | null;
  onSelectFile: (file: File) => void;
  onCreateFile: (name: string, language: string) => void;
  onDeleteFile: (id: string) => void;
  onRenameFile: (id: string, name: string) => void;
  isLoading?: boolean;
}

const LANGUAGE_OPTIONS = [
  { value: "javascript", label: "JavaScript", extension: ".js" },
  { value: "python", label: "Python", extension: ".py" },
  { value: "cpp", label: "C++", extension: ".cpp" },
];

const getLanguageIcon = (language: string) => {
  const colors: Record<string, string> = {
    javascript: "text-warning",
    python: "text-primary",
    cpp: "text-accent-foreground",
  };
  return colors[language] || "text-muted-foreground";
};

export function FileExplorer({
  files,
  activeFileId,
  onSelectFile,
  onCreateFile,
  onDeleteFile,
  onRenameFile,
  isLoading,
}: FileExplorerProps) {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [newFileName, setNewFileName] = useState("");
  const [newFileLanguage, setNewFileLanguage] = useState("javascript");
  const [editingFileId, setEditingFileId] = useState<string | null>(null);
  const [editingFileName, setEditingFileName] = useState("");
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const handleCreateFile = () => {
    if (newFileName.trim()) {
      const extension = LANGUAGE_OPTIONS.find(l => l.value === newFileLanguage)?.extension || ".js";
      const fileName = newFileName.includes(".") ? newFileName : `${newFileName}${extension}`;
      onCreateFile(fileName, newFileLanguage);
      setNewFileName("");
      setIsCreateDialogOpen(false);
    }
  };

  const handleStartRename = (file: File) => {
    setEditingFileId(file.id);
    setEditingFileName(file.name);
  };

  const handleConfirmRename = () => {
    if (editingFileId && editingFileName.trim()) {
      onRenameFile(editingFileId, editingFileName);
      setEditingFileId(null);
    }
  };

  const handleCancelRename = () => {
    setEditingFileId(null);
    setEditingFileName("");
  };

  const handleConfirmDelete = (id: string) => {
    onDeleteFile(id);
    setDeleteConfirmId(null);
  };

  return (
    <div
      className="h-full flex flex-col bg-sidebar"
      role="navigation"
      aria-label="File explorer"
      data-testid="file-explorer"
    >
      <div className="flex items-center justify-between px-4 py-3 border-b border-sidebar-border">
        <div className="flex items-center gap-2 text-sm font-medium">
          <FolderOpen className="h-4 w-4 text-muted-foreground" />
          <span>Files</span>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Create new file"
              data-testid="button-create-file"
              className="h-7 w-7"
            >
              <FilePlus className="h-4 w-4" />
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New File</DialogTitle>
              <DialogDescription>
                Enter a name for your new file and select a programming language.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="file-name">File Name</Label>
                <Input
                  id="file-name"
                  placeholder="main.js"
                  value={newFileName}
                  onChange={(e) => setNewFileName(e.target.value)}
                  data-testid="input-new-file-name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="file-language">Language</Label>
                <Select value={newFileLanguage} onValueChange={setNewFileLanguage}>
                  <SelectTrigger id="file-language" data-testid="select-file-language">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {LANGUAGE_OPTIONS.map((lang) => (
                      <SelectItem key={lang.value} value={lang.value}>
                        {lang.label} ({lang.extension})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleCreateFile} data-testid="button-confirm-create-file">
                Create File
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-2 space-y-1">
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : files.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground text-sm">
              <FileCode className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p>No files yet</p>
              <p className="text-xs">Create a file to get started</p>
            </div>
          ) : (
            files.map((file) => (
              <div
                key={file.id}
                className={cn(
                  "group flex items-center gap-2 px-3 py-2 rounded-md text-sm cursor-pointer hover-elevate",
                  activeFileId === file.id && "bg-sidebar-accent"
                )}
                onClick={() => onSelectFile(file)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    onSelectFile(file);
                  }
                }}
                aria-selected={activeFileId === file.id}
                data-testid={`file-item-${file.id}`}
              >
                {editingFileId === file.id ? (
                  <div className="flex-1 flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                    <Input
                      value={editingFileName}
                      onChange={(e) => setEditingFileName(e.target.value)}
                      className="h-7 text-sm"
                      autoFocus
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleConfirmRename();
                        if (e.key === "Escape") handleCancelRename();
                      }}
                    />
                    <Button 
                      size="icon" 
                      variant="ghost" 
                      className="h-6 w-6" 
                      onClick={handleConfirmRename}
                      data-testid={`button-confirm-rename-file-${file.id}`}
                      aria-label="Confirm rename"
                    >
                      <Check className="h-3 w-3" />
                    </Button>
                    <Button 
                      size="icon" 
                      variant="ghost" 
                      className="h-6 w-6" 
                      onClick={handleCancelRename}
                      data-testid={`button-cancel-rename-file-${file.id}`}
                      aria-label="Cancel rename"
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </div>
                ) : (
                  <>
                    <FileCode className={cn("h-4 w-4 shrink-0", getLanguageIcon(file.language))} />
                    <span className="flex-1 truncate">{file.name}</span>
                    <div className="opacity-0 group-hover:opacity-100 flex items-center gap-1">
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-6 w-6"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleStartRename(file);
                        }}
                        aria-label={`Rename ${file.name}`}
                        data-testid={`button-rename-file-${file.id}`}
                      >
                        <Edit2 className="h-3 w-3" />
                      </Button>
                      {deleteConfirmId === file.id ? (
                        <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-6 w-6 text-destructive"
                            onClick={() => handleConfirmDelete(file.id)}
                            data-testid={`button-confirm-delete-file-${file.id}`}
                            aria-label={`Confirm delete ${file.name}`}
                          >
                            <Check className="h-3 w-3" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-6 w-6"
                            onClick={() => setDeleteConfirmId(null)}
                            data-testid={`button-cancel-delete-file-${file.id}`}
                            aria-label="Cancel delete"
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </div>
                      ) : (
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-6 w-6"
                          onClick={(e) => {
                            e.stopPropagation();
                            setDeleteConfirmId(file.id);
                          }}
                          aria-label={`Delete ${file.name}`}
                          data-testid={`button-delete-file-${file.id}`}
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      )}
                    </div>
                  </>
                )}
              </div>
            ))
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
