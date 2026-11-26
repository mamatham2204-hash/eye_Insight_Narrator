
import React, { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Upload, FileText, X } from "lucide-react";

interface FileUploaderProps {
  onFileSelect: (file: File) => void;
}

export function FileUploader({ onFileSelect }: FileUploaderProps) {
  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      setFile(selectedFile);
      onFileSelect(selectedFile);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      setFile(droppedFile);
      onFileSelect(droppedFile);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const removeFile = () => {
    setFile(null);
  };

  return (
    <Card
      className={`p-6 border-2 border-dashed ${
        isDragging ? "border-medical-600 bg-medical-100" : "border-gray-300"
      } transition-colors duration-200 text-center`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden"
        accept=".pdf,.doc,.docx,.txt"
      />

      {!file ? (
        <div className="py-6">
          <Upload className="h-12 w-12 mx-auto mb-4 text-medical-600" />
          <h3 className="text-lg font-medium mb-2">Upload Medical Report</h3>
          <p className="text-sm text-gray-500 mb-4">
            Drag and drop your file here or click to browse
          </p>
          <Button 
            onClick={triggerFileInput}
            className="bg-medical-600 hover:bg-medical-700"
          >
            Select File
          </Button>
          <p className="text-xs text-gray-400 mt-3">
            Supports PDF, DOC, DOCX, and TXT files
          </p>
        </div>
      ) : (
        <div className="py-4">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center">
              <FileText className="h-6 w-6 text-medical-600 mr-2" />
              <span className="font-medium text-gray-700 truncate max-w-[200px]">
                {file.name}
              </span>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={removeFile}
              className="text-gray-500 hover:text-red-500"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
          <div className="text-sm text-gray-500">
            {(file.size / 1024).toFixed(2)} KB
          </div>
          <Button
            className="mt-4 bg-medical-600 hover:bg-medical-700"
            onClick={triggerFileInput}
          >
            Change File
          </Button>
        </div>
      )}
    </Card>
  );
}
