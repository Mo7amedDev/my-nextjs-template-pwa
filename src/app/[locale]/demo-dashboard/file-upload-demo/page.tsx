"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { uploadFilesAction } from "@/actions/filesHandlerAction";
import { toast } from "sonner";
import { Upload, FileText, Image as ImageIcon, X, ExternalLink, CheckCircle2, Loader2, Settings2 } from "lucide-react";
import { Link } from "@/i18n/createNavigation";

interface UploadedFile {
  key: string;
  url: string;
  name: string;
  size?: number;
  type?: string;
}

export default function DemoFileUploadPage() {
  const [files, setFiles] = useState<File[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  
  // Image options
  const [width, setWidth] = useState<number | undefined>(undefined);
  const [height, setHeight] = useState<number | undefined>(undefined);
  const [format, setFormat] = useState<"webp" | "jpeg" | "png">("webp");
  const [quality, setQuality] = useState<number>(80);

  const hasImages = files.some(f => f.type.startsWith("image/"));

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFiles(Array.from(e.target.files));
    }
  };

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleUpload = async () => {
    if (files.length === 0) {
      toast.error("Please select at least one file");
      return;
    }

    setIsUploading(true);
    try {
      const result = await uploadFilesAction({
        files,
        folderName: "demo",
        imageOptions: hasImages ? {
          width: width || undefined,
          height: height || undefined,
          format,
          quality
        } : undefined
      });

      if (result.success && result.files) {
        // Map the result files to our UploadedFile interface
        const newUploadedFiles = result.files.map(f => ({
          key: f.key,
          url: f.url,
          name: f.name || "Unnamed File",
          size: f.size,
          type: f.type
        }));
        
        setUploadedFiles(prev => [...newUploadedFiles, ...prev]);
        setFiles([]);
        toast.success("Files uploaded successfully");
      } else {
        toast.error(result.error || "Upload failed. Make sure you are logged in.");
      }
    } catch (error) {
      console.error(error);
      toast.error("An error occurred during upload");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-secondary/20 p-4 md:p-8">
      <div className="max-w-4xl mx-auto space-y-8 mt-10">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center shadow-sm border border-primary/20">
            <Upload className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">File Upload Demo</h1>
            <p className="text-sm text-muted-foreground">Test R2 storage and image processing server actions</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-6">
            <Card className="border-border/50 shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg">Select Files</CardTitle>
                <CardDescription>
                  Choose images or other files (like PDFs) to test the upload action.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                    Choose Files
                  </label>
                  <input 
                    type="file" 
                    multiple 
                    onChange={handleFileChange}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
                  />
                </div>

                {files.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Selected ({files.length})</p>
                    <div className="space-y-2 max-h-[200px] overflow-auto pr-1">
                      {files.map((file, i) => (
                        <div key={i} className="flex items-center justify-between p-2.5 bg-muted/30 rounded-lg border border-border/50 text-sm group transition-colors hover:bg-muted/50">
                          <div className="flex items-center gap-3 truncate">
                            <div className="p-1.5 bg-background rounded-md border border-border/50">
                              {file.type.startsWith("image/") ? (
                                <ImageIcon className="w-3.5 h-3.5 text-blue-500" />
                              ) : (
                                <FileText className="w-3.5 h-3.5 text-orange-500" />
                              )}
                            </div>
                            <div className="flex flex-col min-w-0">
                              <span className="truncate font-medium">{file.name}</span>
                              <span className="text-[10px] text-muted-foreground">
                                {(file.size / 1024).toFixed(1)} KB
                              </span>
                            </div>
                          </div>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity" 
                            onClick={() => removeFile(i)}
                          >
                            <X className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {hasImages && (
              <Card className="border-primary/20 shadow-sm bg-primary/5">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Settings2 className="w-4 h-4 text-primary" /> Image Processing Options
                  </CardTitle>
                  <CardDescription>
                    These settings will apply to all image files in the batch.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-muted-foreground uppercase">Width (px)</label>
                      <input 
                        type="number" 
                        placeholder="Auto" 
                        value={width || ""} 
                        onChange={(e) => setWidth(e.target.value ? parseInt(e.target.value) : undefined)}
                        className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-muted-foreground uppercase">Height (px)</label>
                      <input 
                        type="number" 
                        placeholder="Auto" 
                        value={height || ""} 
                        onChange={(e) => setHeight(e.target.value ? parseInt(e.target.value) : undefined)}
                        className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-muted-foreground uppercase">Output Format</label>
                    <select 
                      value={format} 
                      onChange={(e) => setFormat(e.target.value as any)}
                      className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                    >
                      <option value="webp">WebP (Optimized)</option>
                      <option value="jpeg">JPEG</option>
                      <option value="png">PNG</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <label className="text-xs font-semibold text-muted-foreground uppercase">Quality</label>
                      <span className="text-xs font-bold text-primary">{quality}%</span>
                    </div>
                    <input 
                      type="range" 
                      min="1" 
                      max="100" 
                      value={quality} 
                      onChange={(e) => setQuality(parseInt(e.target.value))} 
                      className="w-full h-1.5 bg-muted rounded-lg appearance-none cursor-pointer accent-primary"
                    />
                  </div>
                </CardContent>
              </Card>
            )}

            <Button 
              className="w-full h-11 text-base font-semibold transition-all hover:shadow-md" 
              onClick={handleUpload} 
              disabled={isUploading || files.length === 0}
            >
              {isUploading ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload className="mr-2 h-5 w-5" />
                  Upload to R2
                </>
              )}
            </Button>
          </div>

          <div className="space-y-6">
            <Card className="h-full flex flex-col border-border/50 shadow-sm min-h-[400px]">
              <CardHeader>
                <CardTitle className="text-lg">Upload Results</CardTitle>
                <CardDescription>
                  Your recently uploaded files will appear here with public links.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex-1 space-y-4 overflow-auto max-h-[500px] scrollbar-thin">
                {uploadedFiles.length === 0 ? (
                  <div className="h-64 flex flex-col items-center justify-center text-center border-2 border-dashed rounded-2xl border-muted/50 bg-muted/5">
                    <div className="w-16 h-16 bg-muted/20 rounded-full flex items-center justify-center mb-4">
                      <Upload className="w-8 h-8 text-muted-foreground/30" />
                    </div>
                    <h3 className="text-sm font-medium text-foreground">No files uploaded</h3>
                    <p className="text-xs text-muted-foreground max-w-[180px] mt-1">
                      Upload files from the left panel to see the results here.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {uploadedFiles.map((file, i) => (
                      <div key={i} className="p-4 bg-background rounded-xl border border-border/50 shadow-sm space-y-3 animate-in fade-in slide-in-from-bottom-3 duration-500 ease-out">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-3">
                            <div className="p-2.5 bg-primary/10 rounded-xl border border-primary/10">
                              <CheckCircle2 className="w-5 h-5 text-primary" />
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-bold truncate max-w-[160px]">{file.name}</p>
                              <div className="flex items-center gap-2 mt-0.5">
                                <span className="text-[10px] bg-secondary px-1.5 py-0.5 rounded text-secondary-foreground font-bold uppercase tabular-nums">
                                  {file.type?.split('/')[1] || 'file'}
                                </span>
                                {file.size && (
                                  <span className="text-[10px] text-muted-foreground font-medium">
                                    {(file.size / 1024).toFixed(1)} KB
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                          <Link 
                            href={file.url} 
                            target="_blank" 
                            className="p-2 hover:bg-muted rounded-full transition-colors group"
                            title="Open file in new tab"
                          >
                            <ExternalLink className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                          </Link>
                        </div>
                        <div className="group relative">
                          <div className="p-2.5 bg-muted/30 rounded-lg text-[10px] font-mono break-all text-muted-foreground border border-border/30 pr-8 overflow-hidden">
                            {file.key}
                          </div>
                          <button 
                            onClick={() => {
                              navigator.clipboard.writeText(file.url);
                              toast.success("URL copied to clipboard");
                            }}
                            className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-bold text-primary hover:underline cursor-pointer bg-muted/80 px-1 rounded"
                          >
                            COPY URL
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
              {uploadedFiles.length > 0 && (
                <CardFooter className="border-t bg-muted/5 p-4">
                  <Button variant="ghost" size="sm" className="w-full text-muted-foreground hover:text-destructive transition-colors" onClick={() => setUploadedFiles([])}>
                    Clear history
                  </Button>
                </CardFooter>
              )}
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
