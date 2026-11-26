
import React, { useState } from "react";
import { Header } from "@/components/Header";
import { FileUploader } from "@/components/FileUploader";
import { AnalysisResults } from "@/components/AnalysisResults";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Upload, Eye, Info, AlertTriangle } from "lucide-react";
import { FileAnalysisKeyword } from "@/types/analysis";
import { generateAnalysisFromFile, generateSummaryFromKeywords } from "@/utils/analysisGenerator";
import { useToast } from "@/hooks/use-toast";

export default function Index() {
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisComplete, setAnalysisComplete] = useState(false);
  const [analysisKeywords, setAnalysisKeywords] = useState<FileAnalysisKeyword[]>([]);
  const [analysisSummary, setAnalysisSummary] = useState({ 
    findings: "", 
    recommendations: "",
    isValidReport: true 
  });
  const { toast } = useToast();

  const handleFileSelect = (file: File) => {
    setUploadedFile(file);
    setIsAnalyzing(true);
    setAnalysisComplete(false);
    
    // Simulate NLP processing time
    setTimeout(() => {
      // Generate analysis based on the file
      const keywords = generateAnalysisFromFile(file);
      const summary = generateSummaryFromKeywords(keywords);
      
      setAnalysisKeywords(keywords);
      setAnalysisSummary(summary);
      setIsAnalyzing(false);
      setAnalysisComplete(true);
      
      // Show toast notification if not a valid report
      if (!summary.isValidReport) {
        toast({
          title: "Invalid Report",
          description: "The file doesn't appear to be a valid medical report.",
          variant: "destructive"
        });
      }
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header />
      
      <main className="flex-grow container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          <div className="mb-8 text-center">
            <h2 className="text-2xl font-bold text-medical-800 mb-2">
              Eye Medical Report Analysis
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Upload your eye test reports to extract key insights, important terms, 
              and receive simplified explanations to assist with diagnosis and treatment planning.
            </p>
          </div>

          <Tabs defaultValue="upload" className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-8">
              <TabsTrigger value="upload" className="flex items-center justify-center py-3">
                <Upload className="mr-2 h-4 w-4" />
                Upload Report
              </TabsTrigger>
              <TabsTrigger value="about" className="flex items-center justify-center py-3">
                <Info className="mr-2 h-4 w-4" />
                About This Tool
              </TabsTrigger>
            </TabsList>

            <TabsContent value="upload">
              <div className="grid md:grid-cols-2 gap-8">
                <div>
                  <h3 className="text-lg font-medium mb-4 text-medical-800">
                    Upload Your Medical Report
                  </h3>
                  <FileUploader onFileSelect={handleFileSelect} />
                  
                  {isAnalyzing && (
                    <div className="mt-6 text-center">
                      <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-medical-600"></div>
                      <p className="mt-2 text-medical-700">Analyzing your report...</p>
                    </div>
                  )}
                </div>

                <div>
                  <h3 className="text-lg font-medium mb-4 text-medical-800">
                    Analysis Results
                  </h3>
                  
                  {!analysisComplete && !isAnalyzing ? (
                    <Card className="h-[300px] flex items-center justify-center">
                      <CardContent className="text-center p-6">
                        <Eye className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                        <p className="text-gray-500">
                          Upload a report to see the analysis results here
                        </p>
                      </CardContent>
                    </Card>
                  ) : (
                    analysisComplete && (
                      <>
                        {!analysisSummary.isValidReport && (
                          <Card className="bg-red-50 mb-4 border-red-200">
                            <CardContent className="p-4 flex">
                              <AlertTriangle className="h-5 w-5 text-red-500 mr-2 flex-shrink-0" />
                              <div>
                                <h4 className="font-medium text-red-800">Invalid Medical Report</h4>
                                <p className="text-red-700 text-sm mt-1">
                                  The file you uploaded doesn't appear to be a valid ophthalmological report.
                                  Please upload a proper medical report file for analysis.
                                </p>
                              </div>
                            </CardContent>
                          </Card>
                        )}
                        <AnalysisResults 
                          fileName={uploadedFile?.name}
                          keywords={analysisKeywords}
                          summary={analysisSummary}
                        />
                      </>
                    )
                  )}
                </div>
              </div>
            </TabsContent>

            <TabsContent value="about">
              <Card>
                <CardContent className="p-6">
                  <h3 className="text-xl font-semibold mb-4 text-medical-800">
                    About Eye Insight Narrator
                  </h3>
                  
                  <div className="space-y-4">
                    <p>
                      Eye Insight Narrator uses Natural Language Processing (NLP) techniques to analyze 
                      ophthalmological reports and extract key information, terminology, and insights to 
                      assist healthcare professionals.
                    </p>
                    
                    <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
                      <h4 className="font-medium text-blue-800 mb-2">Problem Statement</h4>
                      <p className="text-blue-700 text-sm">
                        How can Natural Language Processing (NLP) techniques be used to analyze patient 
                        feedback and medical reports to extract critical insights about eye disease symptoms, 
                        diagnosis trends, and treatment recommendations?
                      </p>
                    </div>
                    
                    <div className="bg-green-50 p-4 rounded-lg border border-green-100">
                      <h4 className="font-medium text-green-800 mb-2">Objective</h4>
                      <p className="text-green-700 text-sm">
                        Develop an AI solution using Python NLP libraries (e.g., NLTK, SpaCy) to process 
                        and analyze unstructured text data from medical reports and patient feedback. The 
                        goal is to identify recurring symptoms, disease patterns, and patient concerns, 
                        enabling more informed decisions in eye disease diagnosis and treatment planning.
                      </p>
                    </div>
                    
                    <h4 className="font-medium text-medical-800 mt-6">Key Features</h4>
                    <ul className="list-disc list-inside space-y-2 text-gray-700">
                      <li>Extract important medical terminology from eye reports</li>
                      <li>Provide concise explanations of complex medical terms</li>
                      <li>Identify potential diagnoses and symptoms</li>
                      <li>Highlight critical values and measurements</li>
                      <li>Summarize key findings for quicker review</li>
                    </ul>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </main>

      <footer className="bg-gray-100 border-t border-gray-200 py-4 mt-auto">
        <div className="container mx-auto px-4 text-center text-sm text-gray-500">
          Eye Insight Narrator - Medical Report Analysis Tool
        </div>
      </footer>
    </div>
  );
}
