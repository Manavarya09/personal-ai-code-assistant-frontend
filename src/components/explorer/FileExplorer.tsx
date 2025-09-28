"use client";

import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { 
  FolderIcon, 
  FileIcon as FileIconLucide, 
  PlusIcon, 
  UploadIcon,
  XIcon,
  ChevronRightIcon,
  ChevronDownIcon
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface FileNode {
  id: string;
  name: string;
  type: "file" | "folder";
  content?: string;
  children?: FileNode[];
  isExpanded?: boolean;
}

interface FileExplorerProps {
  files: FileNode[];
  onFileSelect: (file: FileNode) => void;
  onFileCreate: (name: string, type: "file" | "folder", parentId?: string) => void;
  onFileDelete: (id: string) => void;
  onFileUpload: (files: File[]) => void;
  selectedFileId?: string;
}

const FileIcon = ({ name }: { name: string }) => {
  const extension = name.split(".").pop()?.toLowerCase();
  
  if (extension === "py") {
    return (
      <svg className="h-4 w-4 text-blue-400" viewBox="0 0 24 24" fill="currentColor">
        <path d="M14,2H6A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V8L14,2M18,20H6V4H13V9H18V20Z" />
      </svg>
    );
  }
  
  return <FileIconLucide className="h-4 w-4 text-gray-400" />;
};

const FileTreeItem = ({ 
  node, 
  onSelect, 
  onDelete, 
  selectedId, 
  level = 0 
}: {
  node: FileNode;
  onSelect: (file: FileNode) => void;
  onDelete: (id: string) => void;
  selectedId?: string;
  level?: number;
}) => {
  const [isExpanded, setIsExpanded] = useState(node.isExpanded || false);

  const handleToggle = () => {
    if (node.type === "folder") {
      setIsExpanded(!isExpanded);
    } else {
      onSelect(node);
    }
  };

  return (
    <div>
      <div
        className={`flex items-center gap-2 px-2 py-1 rounded-md cursor-pointer hover:bg-accent transition-colors ${
          selectedId === node.id ? "bg-accent" : ""
        }`}
        style={{ paddingLeft: `${8 + level * 16}px` }}
        onClick={handleToggle}
      >
        {node.type === "folder" ? (
          <>
            {isExpanded ? (
              <ChevronDownIcon className="h-4 w-4" />
            ) : (
              <ChevronRightIcon className="h-4 w-4" />
            )}
            <FolderIcon className="h-4 w-4 text-blue-400" />
          </>
        ) : (
          <>
            <div className="w-4" />
            <FileIcon name={node.name} />
          </>
        )}
        <span className="text-sm truncate flex-1">{node.name}</span>
        <Button
          variant="ghost"
          size="sm"
          className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100"
          onClick={(e) => {
            e.stopPropagation();
            onDelete(node.id);
          }}
        >
          <XIcon className="h-3 w-3" />
        </Button>
      </div>
      
      <AnimatePresence>
        {node.type === "folder" && isExpanded && node.children && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            {node.children.map((child) => (
              <FileTreeItem
                key={child.id}
                node={child}
                onSelect={onSelect}
                onDelete={onDelete}
                selectedId={selectedId}
                level={level + 1}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default function FileExplorer({
  files,
  onFileSelect,
  onFileCreate,
  onFileDelete,
  onFileUpload,
  selectedFileId,
}: FileExplorerProps) {
  const [newFileName, setNewFileName] = useState("");
  const [isCreatingFile, setIsCreatingFile] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleCreateFile = () => {
    if (newFileName.trim()) {
      onFileCreate(newFileName.trim(), "file");
      setNewFileName("");
      setIsCreatingFile(false);
    }
  };

  const handleUpload = () => {
    fileInputRef.current?.click();
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    onFileUpload(files);
    event.target.value = "";
  };

  return (
    <Card className="h-full flex flex-col">
      <div className="p-4 border-b">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-sm">File Explorer</h3>
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsCreatingFile(true)}
              className="h-8 w-8 p-0"
            >
              <PlusIcon className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleUpload}
              className="h-8 w-8 p-0"
            >
              <UploadIcon className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <AnimatePresence>
          {isCreatingFile && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="flex gap-2 mb-3"
            >
              <Input
                placeholder="filename.py"
                value={newFileName}
                onChange={(e) => setNewFileName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleCreateFile();
                  if (e.key === "Escape") setIsCreatingFile(false);
                }}
                autoFocus
                className="h-8"
              />
              <Button
                size="sm"
                onClick={handleCreateFile}
                className="h-8"
              >
                Create
              </Button>
            </motion.div>
          )}
        </AnimatePresence>

        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept=".py,.txt,.md,.json,.yaml,.yml"
          onChange={handleFileUpload}
          className="hidden"
        />
      </div>

      <Separator />

      <div className="flex-1 overflow-auto p-2">
        {files.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground text-sm">
            <FolderIcon className="h-12 w-12 mx-auto mb-3 opacity-50" />
            <p>No files yet</p>
            <p className="text-xs mt-1">Upload or create Python files to get started</p>
          </div>
        ) : (
          <div className="space-y-1">
            {files.map((file) => (
              <FileTreeItem
                key={file.id}
                node={file}
                onSelect={onFileSelect}
                onDelete={onFileDelete}
                selectedId={selectedFileId}
              />
            ))}
          </div>
        )}
      </div>
    </Card>
  );
}