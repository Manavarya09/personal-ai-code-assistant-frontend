"use client";

import { useState, useEffect, useCallback } from "react";
import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from "@/components/ui/resizable";
import MonacoEditor from "@/components/editor/MonacoEditor";
import FileExplorer from "@/components/explorer/FileExplorer";
import AIChat from "@/components/chat/AIChat";
import { Button } from "@/components/ui/button";
import { MoonIcon, SunIcon, DownloadIcon, BrainCircuitIcon } from "lucide-react";
import { motion } from "framer-motion";

interface FileNode {
  id: string;
  name: string;
  type: "file" | "folder";
  content?: string;
  children?: FileNode[];
  isExpanded?: boolean;
}

export default function Home() {
  const [files, setFiles] = useState<FileNode[]>([]);
  const [selectedFile, setSelectedFile] = useState<FileNode | null>(null);
  const [editorContent, setEditorContent] = useState("");
  const [aiSuggestion, setAiSuggestion] = useState<string>("");
  const [isChatCollapsed, setIsChatCollapsed] = useState(false);
  const [cursorPosition, setCursorPosition] = useState({ line: 1, column: 1 });
  const [isDarkMode, setIsDarkMode] = useState(true);

  // Initialize with a sample Python file
  useEffect(() => {
    const sampleFile: FileNode = {
      id: "sample-1",
      name: "main.py",
      type: "file",
      content: `# Welcome to AI Code Assistant!
# This is a sample Python file to get you started

def greet(name: str) -> str:
    """Greet someone with their name."""
    return f"Hello, {name}!"

def main():
    user_name = "Developer"
    message = greet(user_name)
    print(message)

if __name__ == "__main__":
    main()
`,
    };
    
    setFiles([sampleFile]);
    setSelectedFile(sampleFile);
    setEditorContent(sampleFile.content || "");
  }, []);

  // Listen for AI completion triggers
  useEffect(() => {
    const handleAICompletion = async (event: any) => {
      const { position, content } = event.detail;
      await triggerAICompletion(position, content);
    };

    window.addEventListener("trigger-ai-completion", handleAICompletion);
    return () => window.removeEventListener("trigger-ai-completion", handleAICompletion);
  }, []);

  const triggerAICompletion = async (position: any, content: string) => {
    try {
      const response = await fetch("/api/completion", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          content,
          position,
          context: files.map(f => ({ name: f.name, content: f.content })),
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setAiSuggestion(data.suggestion || "");
        
        // Clear suggestion after 10 seconds
        setTimeout(() => setAiSuggestion(""), 10000);
      }
    } catch (error) {
      console.error("Error getting AI completion:", error);
    }
  };

  const handleFileSelect = (file: FileNode) => {
    // Save current file content before switching
    if (selectedFile && editorContent !== selectedFile.content) {
      handleFileSave();
    }
    
    setSelectedFile(file);
    setEditorContent(file.content || "");
    setAiSuggestion(""); // Clear suggestions when switching files
  };

  const handleFileCreate = (name: string, type: "file" | "folder", parentId?: string) => {
    const newFile: FileNode = {
      id: Date.now().toString(),
      name,
      type,
      content: type === "file" ? "" : undefined,
      children: type === "folder" ? [] : undefined,
    };

    setFiles(prev => [...prev, newFile]);
    
    if (type === "file") {
      setSelectedFile(newFile);
      setEditorContent("");
    }
  };

  const handleFileDelete = (id: string) => {
    setFiles(prev => prev.filter(f => f.id !== id));
    if (selectedFile?.id === id) {
      setSelectedFile(null);
      setEditorContent("");
    }
  };

  const handleFileUpload = async (uploadedFiles: File[]) => {
    const newFiles: FileNode[] = [];
    
    for (const file of uploadedFiles) {
      const content = await file.text();
      const newFile: FileNode = {
        id: Date.now().toString() + Math.random(),
        name: file.name,
        type: "file",
        content,
      };
      newFiles.push(newFile);
    }
    
    setFiles(prev => [...prev, ...newFiles]);
  };

  const handleEditorChange = (value: string) => {
    setEditorContent(value);
    // Auto-save after 2 seconds of inactivity
    const timeoutId = setTimeout(handleFileSave, 2000);
    return () => clearTimeout(timeoutId);
  };

  const handleFileSave = () => {
    if (selectedFile) {
      setFiles(prev =>
        prev.map(f =>
          f.id === selectedFile.id ? { ...f, content: editorContent } : f
        )
      );
      setSelectedFile(prev => prev ? { ...prev, content: editorContent } : null);
    }
  };

  const handleInsertCode = (code: string) => {
    // This would be handled by Monaco Editor
    setEditorContent(prev => prev + "\n" + code);
  };

  const handleExportProject = () => {
    // Create and download a zip file with all project files
    const projectData = {
      files: files.map(f => ({ name: f.name, content: f.content })),
      timestamp: new Date().toISOString(),
    };
    
    const blob = new Blob([JSON.stringify(projectData, null, 2)], {
      type: "application/json",
    });
    
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "ai-code-project.json";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const projectContext = files
    .filter(f => f.type === "file")
    .map(f => `${f.name}:\n${f.content}`);

  return (
    <div className="h-screen bg-background flex flex-col">
      {/* Header */}
      <motion.header 
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="border-b px-4 py-3 flex items-center justify-between bg-card"
      >
        <div className="flex items-center gap-3">
          <BrainCircuitIcon className="h-6 w-6 text-primary" />
          <h1 className="text-xl font-bold">AI Code Assistant</h1>
          {selectedFile && (
            <span className="text-sm text-muted-foreground ml-4">
              {selectedFile.name} • Line {cursorPosition.line}, Column {cursorPosition.column}
            </span>
          )}
        </div>
        
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsDarkMode(!isDarkMode)}
            className="h-9 w-9 p-0"
          >
            {isDarkMode ? <SunIcon className="h-4 w-4" /> : <MoonIcon className="h-4 w-4" />}
          </Button>
          
          <Button
            variant="ghost"
            size="sm"
            onClick={handleExportProject}
            disabled={files.length === 0}
            className="h-9"
          >
            <DownloadIcon className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </motion.header>

      {/* Main Content */}
      <div className="flex-1 overflow-hidden">
        <ResizablePanelGroup direction="horizontal">
          {/* File Explorer */}
          <ResizablePanel defaultSize={20} minSize={15}>
            <motion.div 
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.1 }}
              className="h-full"
            >
              <FileExplorer
                files={files}
                onFileSelect={handleFileSelect}
                onFileCreate={handleFileCreate}
                onFileDelete={handleFileDelete}
                onFileUpload={handleFileUpload}
                selectedFileId={selectedFile?.id}
              />
            </motion.div>
          </ResizablePanel>

          <ResizableHandle withHandle />

          {/* Code Editor */}
          <ResizablePanel defaultSize={isChatCollapsed ? 80 : 50}>
            <motion.div 
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="h-full flex flex-col bg-card"
            >
              {selectedFile ? (
                <div className="h-full">
                  <div className="border-b px-4 py-2 bg-muted/50">
                    <span className="text-sm font-medium">{selectedFile.name}</span>
                  </div>
                  <MonacoEditor
                    value={editorContent}
                    onChange={handleEditorChange}
                    onCursorChange={setCursorPosition}
                    aiSuggestion={aiSuggestion}
                    language={selectedFile.name.endsWith('.py') ? 'python' : 'plaintext'}
                  />
                </div>
              ) : (
                <div className="h-full flex items-center justify-center text-muted-foreground">
                  <div className="text-center">
                    <BrainCircuitIcon className="h-16 w-16 mx-auto mb-4 opacity-50" />
                    <h3 className="text-lg font-semibold mb-2">Welcome to AI Code Assistant</h3>
                    <p className="text-sm max-w-md">
                      Select a file from the explorer or create a new one to start coding with AI assistance.
                    </p>
                  </div>
                </div>
              )}
            </motion.div>
          </ResizablePanel>

          <ResizableHandle withHandle />

          {/* AI Chat Panel */}
          <ResizablePanel 
            defaultSize={isChatCollapsed ? 0 : 30} 
            minSize={isChatCollapsed ? 0 : 25}
            collapsible={true}
          >
            <motion.div 
              initial={{ x: 20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="h-full"
            >
              <AIChat
                isCollapsed={isChatCollapsed}
                onToggleCollapsed={() => setIsChatCollapsed(!isChatCollapsed)}
                onInsertCode={handleInsertCode}
                projectContext={projectContext}
              />
            </motion.div>
          </ResizablePanel>
        </ResizablePanelGroup>
      </div>
    </div>
  );
}
