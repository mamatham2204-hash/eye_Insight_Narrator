
import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Eye, Info, FileText, Clipboard, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { FileAnalysisKeyword } from "@/types/analysis";
import { useToast } from "@/hooks/use-toast";

interface AnalysisResultsProps {
  fileName?: string;
  keywords: FileAnalysisKeyword[];
  summary: {
    findings: string;
    recommendations: string;
    isValidReport: boolean;
  };
}

export function AnalysisResults({ fileName, keywords, summary }: AnalysisResultsProps) {
  const { toast } = useToast();
  
  const copyToClipboard = () => {
    const text = keywords.map(k => `${k.term}: ${k.explanation}`).join('\n\n');
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied to clipboard",
      description: "Analysis details have been copied to your clipboard",
    });
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "normal": return "bg-green-100 text-green-800";
      case "mild": return "bg-blue-100 text-blue-800";
      case "moderate": return "bg-orange-100 text-orange-800";
      case "severe": return "bg-red-100 text-red-800";
      case "reduced": return "bg-yellow-100 text-yellow-800";
      case "early": return "bg-purple-100 text-purple-800";
      case "advanced": return "bg-red-100 text-red-800";
      case "elevated": return "bg-yellow-100 text-yellow-800";
      case "low": return "bg-blue-100 text-blue-800";
      case "error": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  // Get a title appropriate to the content
  const getTitle = () => {
    if (!summary.isValidReport) {
      return "File Analysis";
    }
    return "Report Analysis Results";
  };

  return (
    <Card className="w-full">
      <CardHeader className={cn(
        "border-b", 
        summary.isValidReport ? "bg-medical-50" : "bg-red-50"
      )}>
        <div className="flex justify-between items-center">
          <CardTitle className={cn(
            "flex items-center",
            summary.isValidReport ? "text-medical-800" : "text-red-800"
          )}>
            {summary.isValidReport ? (
              <Eye className="mr-2 h-5 w-5 text-medical-600" />
            ) : (
              <AlertTriangle className="mr-2 h-5 w-5 text-red-600" />
            )}
            {getTitle()}
          </CardTitle>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              className={cn(
                "border-medical-300",
                summary.isValidReport ? "text-medical-700" : "text-red-700 border-red-300"
              )}
              onClick={copyToClipboard}
            >
              <Clipboard className="h-4 w-4 mr-1" /> Copy
            </Button>
          </div>
        </div>
        {fileName && (
          <div className="flex items-center text-sm text-gray-500 mt-1">
            <FileText className="h-4 w-4 mr-1" />
            {fileName}
          </div>
        )}
      </CardHeader>
      <CardContent className="p-0">
        <Tabs defaultValue="keywords" className="w-full">
          <TabsList className="w-full border-b rounded-none bg-gray-50">
            <TabsTrigger value="keywords" className="flex-1">Keywords</TabsTrigger>
            <TabsTrigger value="summary" className="flex-1">Summary</TabsTrigger>
          </TabsList>
          <TabsContent value="keywords" className="p-4">
            <div className="space-y-4">
              {keywords.map((keyword, index) => (
                <div key={index} className="border-b pb-3 last:border-0 last:pb-0">
                  <div className="flex items-center justify-between mb-1">
                    <h3 className="font-semibold text-lg text-medical-800">{keyword.term}</h3>
                    <Badge className={cn("ml-2", getSeverityColor(keyword.severity))}>
                      {keyword.severity}
                    </Badge>
                  </div>
                  <p className="text-gray-600">{keyword.explanation}</p>
                </div>
              ))}
            </div>
          </TabsContent>
          <TabsContent value="summary" className="p-4">
            <div className="space-y-4">
              <div className="flex items-start">
                <Info className={cn(
                  "h-5 w-5 mr-2 mt-0.5",
                  summary.isValidReport ? "text-medical-600" : "text-red-600"
                )} />
                <div>
                  <h3 className="font-semibold text-medical-800 mb-1">Key Findings</h3>
                  <p className="text-gray-600">{summary.findings}</p>
                </div>
              </div>
              <div className="flex items-start">
                <Info className={cn(
                  "h-5 w-5 mr-2 mt-0.5",
                  summary.isValidReport ? "text-medical-600" : "text-red-600"
                )} />
                <div>
                  <h3 className="font-semibold text-medical-800 mb-1">Recommendations</h3>
                  <p className="text-gray-600">{summary.recommendations}</p>
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
