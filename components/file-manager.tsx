"use client"

import { useState } from "react"
import { useDropzone } from "react-dropzone"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { toast } from "sonner"
import {
  Upload,
  Download,
  File,
  FileText,
  ImageIcon,
  Video,
  Music,
  Archive,
  Trash2,
  Eye,
  Share2,
  FolderOpen,
} from "lucide-react"

interface FileItem {
  id: string
  name: string
  size: number
  type: string
  url?: string
  uploadedAt: Date
  status: "uploading" | "completed" | "error"
  progress?: number
}

interface FileManagerProps {
  maxFileSize?: number // in MB
  allowedTypes?: string[]
  onFileUpload?: (file: File) => Promise<string>
  onFileDelete?: (fileId: string) => Promise<void>
}

export function FileManager({
  maxFileSize = 10,
  allowedTypes = ["image/*", "application/pdf", "text/*", ".docx", ".xlsx"],
  onFileUpload,
  onFileDelete,
}: FileManagerProps) {
  const [files, setFiles] = useState<FileItem[]>([])
  const [isUploading, setIsUploading] = useState(false)

  const getFileIcon = (type: string) => {
    if (type.startsWith("image/")) return <ImageIcon className="h-4 w-4" />
    if (type.startsWith("video/")) return <Video className="h-4 w-4" />
    if (type.startsWith("audio/")) return <Music className="h-4 w-4" />
    if (type.includes("pdf") || type.includes("document")) return <FileText className="h-4 w-4" />
    if (type.includes("zip") || type.includes("rar")) return <Archive className="h-4 w-4" />
    return <File className="h-4 w-4" />
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes"
    const k = 1024
    const sizes = ["Bytes", "KB", "MB", "GB"]
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Number.parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i]
  }

  const validateFile = (file: File): string | null => {
    // Check file size
    if (file.size > maxFileSize * 1024 * 1024) {
      return `File size exceeds ${maxFileSize}MB limit`
    }

    // Check file type
    const isAllowed = allowedTypes.some((type) => {
      if (type.startsWith(".")) {
        return file.name.toLowerCase().endsWith(type.toLowerCase())
      }
      if (type.includes("*")) {
        const baseType = type.split("/")[0]
        return file.type.startsWith(baseType)
      }
      return file.type === type
    })

    if (!isAllowed) {
      return `File type not allowed. Allowed types: ${allowedTypes.join(", ")}`
    }

    return null
  }

  const handleFileUpload = async (acceptedFiles: File[]) => {
    setIsUploading(true)

    for (const file of acceptedFiles) {
      const validationError = validateFile(file)
      if (validationError) {
        toast.error(validationError)
        continue
      }

      const fileId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
      const newFile: FileItem = {
        id: fileId,
        name: file.name,
        size: file.size,
        type: file.type,
        uploadedAt: new Date(),
        status: "uploading",
        progress: 0,
      }

      setFiles((prev) => [...prev, newFile])

      try {
        // Simulate upload progress
        const progressInterval = setInterval(() => {
          setFiles((prev) =>
            prev.map((f) => (f.id === fileId ? { ...f, progress: Math.min((f.progress || 0) + 10, 90) } : f)),
          )
        }, 200)

        let fileUrl: string
        if (onFileUpload) {
          fileUrl = await onFileUpload(file)
        } else {
          // Default: create object URL for preview
          fileUrl = URL.createObjectURL(file)
        }

        clearInterval(progressInterval)

        setFiles((prev) =>
          prev.map((f) =>
            f.id === fileId
              ? {
                  ...f,
                  status: "completed",
                  progress: 100,
                  url: fileUrl,
                }
              : f,
          ),
        )

        toast.success(`${file.name} uploaded successfully`)
      } catch (error) {
        setFiles((prev) => prev.map((f) => (f.id === fileId ? { ...f, status: "error", progress: 0 } : f)))
        toast.error(`Failed to upload ${file.name}`)
        console.error("Upload error:", error)
      }
    }

    setIsUploading(false)
  }

  const handleFileDelete = async (fileId: string) => {
    try {
      if (onFileDelete) {
        await onFileDelete(fileId)
      }

      setFiles((prev) => prev.filter((f) => f.id !== fileId))
      toast.success("File deleted successfully")
    } catch (error) {
      toast.error("Failed to delete file")
      console.error("Delete error:", error)
    }
  }

  const handleFileDownload = (file: FileItem) => {
    if (!file.url) {
      toast.error("File URL not available")
      return
    }

    try {
      const link = document.createElement("a")
      link.href = file.url
      link.download = file.name
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      toast.success(`Downloading ${file.name}`)
    } catch (error) {
      toast.error("Failed to download file")
      console.error("Download error:", error)
    }
  }

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: handleFileUpload,
    disabled: isUploading,
    multiple: true,
  })

  return (
    <div className="space-y-6">
      {/* Upload Area */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Upload className="h-5 w-5" />
            File Upload
          </CardTitle>
          <CardDescription>Drag and drop files here or click to browse. Max size: {maxFileSize}MB</CardDescription>
        </CardHeader>
        <CardContent>
          <div
            {...getRootProps()}
            className={`
              border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors
              ${isDragActive ? "border-primary bg-primary/5" : "border-muted-foreground/25"}
              ${isUploading ? "opacity-50 cursor-not-allowed" : "hover:border-primary hover:bg-primary/5"}
            `}
          >
            <input {...getInputProps()} />
            <FolderOpen className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            {isDragActive ? (
              <p className="text-lg font-medium">Drop files here...</p>
            ) : (
              <div>
                <p className="text-lg font-medium mb-2">
                  {isUploading ? "Uploading..." : "Choose files or drag them here"}
                </p>
                <p className="text-sm text-muted-foreground">Supported formats: {allowedTypes.join(", ")}</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* File List */}
      {files.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <File className="h-5 w-5" />
              Uploaded Files ({files.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {files.map((file, index) => (
                <div key={file.id}>
                  <div className="flex items-center justify-between p-4 rounded-lg border">
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      {getFileIcon(file.type)}
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate">{file.name}</p>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <span>{formatFileSize(file.size)}</span>
                          <span>•</span>
                          <span>{file.uploadedAt.toLocaleDateString()}</span>
                          <Badge
                            variant={
                              file.status === "completed"
                                ? "default"
                                : file.status === "error"
                                  ? "destructive"
                                  : "secondary"
                            }
                          >
                            {file.status}
                          </Badge>
                        </div>
                        {file.status === "uploading" && file.progress !== undefined && (
                          <Progress value={file.progress} className="mt-2 h-2" />
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 ml-4">
                      {file.status === "completed" && file.url && (
                        <>
                          <Button variant="ghost" size="sm" onClick={() => window.open(file.url, "_blank")}>
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => handleFileDownload(file)}>
                            <Download className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              navigator.clipboard.writeText(file.url || "")
                              toast.success("File URL copied to clipboard")
                            }}
                          >
                            <Share2 className="h-4 w-4" />
                          </Button>
                        </>
                      )}
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleFileDelete(file.id)}
                        className="text-destructive hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  {index < files.length - 1 && <Separator className="mt-4" />}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
