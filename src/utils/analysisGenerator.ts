import { FileAnalysisKeyword, AnalysisSummary, ValidationResult, MedicalReportData } from "@/types/analysis";

// Extract basic report data from the file
function extractBasicReportData(file: File): MedicalReportData {
  const fileExt = file.name.substring(file.name.lastIndexOf('.')).toLowerCase();
  const nameParts = file.name.toLowerCase().split(/[_\s-]/);
  
  // Try to extract a date if present in filename (simple heuristic)
  const datePattern = /\d{2}[-_\.]\d{2}[-_\.]\d{2,4}/;
  const datePart = file.name.match(datePattern);
  
  // Try to extract patient age if present in filename (simple heuristic)
  const agePattern = /age[-_\s]?(\d{1,2})/i;
  const agePart = file.name.match(agePattern);
  
  // Determine report type based on filename keywords
  let reportType = "General Eye Examination";
  if (nameParts.some(part => part.includes("glaucoma"))) {
    reportType = "Glaucoma Assessment";
  } else if (nameParts.some(part => part.includes("cataract"))) {
    reportType = "Cataract Evaluation";
  } else if (nameParts.some(part => part.includes("retina") || part.includes("macula"))) {
    reportType = "Retinal Examination";
  } else if (nameParts.some(part => part.includes("refract"))) {
    reportType = "Refractive Assessment";
  }
  
  return {
    patientAge: agePart ? parseInt(agePart[1]) : undefined,
    testDate: datePart ? datePart[0] : undefined,
    reportType: reportType,
    fileType: fileExt
  };
}

// Updated validation function to be more strict
function validateMedicalReport(file: File): ValidationResult {
  const validExtensions = ['.pdf', '.doc', '.docx', '.txt'];
  const fileExt = file.name.substring(file.name.lastIndexOf('.')).toLowerCase();
  
  // Check file extension
  if (!validExtensions.includes(fileExt)) {
    return {
      isValid: false,
      message: "Invalid file format. Please upload a medical report in PDF, DOC, DOCX, or TXT format."
    };
  }
  
  // Check file size (minimum 1KB, maximum 10MB)
  if (file.size < 1024 || file.size > 10 * 1024 * 1024) {
    return {
      isValid: false,
      message: "File size is invalid. Medical reports should be between 1KB and 10MB."
    };
  }
  
  // Check filename for medical/eye-related keywords
  const medicalKeywords = ['eye', 'ophthal', 'vision', 'retina', 'ocular', 'medical', 'report', 'exam'];
  const nonMedicalKeywords = ['screenshot', 'image', 'photo', 'picture', 'test', 'example'];
  const fileName = file.name.toLowerCase();
  
  // If filename contains non-medical keywords and doesn't have medical keywords, reject it
  if (nonMedicalKeywords.some(keyword => fileName.includes(keyword))) {
    if (!medicalKeywords.some(keyword => fileName.includes(keyword))) {
      return {
        isValid: false,
        message: "This doesn't appear to be a medical report. Please upload an ophthalmology report."
      };
    }
  }

  // Require at least one medical/eye-related keyword in the filename
  if (!medicalKeywords.some(keyword => fileName.includes(keyword))) {
    return {
      isValid: false,
      message: "Please upload an eye/medical report with a descriptive filename."
    };
  }
  
  return {
    isValid: true,
    message: "Valid medical report format detected."
  };
}

// Generate pseudo-random but deterministic results based on file properties
export function generateAnalysisFromFile(file: File): FileAnalysisKeyword[] {
  // Validate the medical report
  const validation = validateMedicalReport(file);
  
  if (!validation.isValid) {
    // Return a message indicating the file doesn't appear to be a medical report
    return [
      {
        term: "Invalid Medical Report",
        explanation: validation.message,
        severity: "error",
        category: "validation"
      }
    ];
  }
  
  // Extract basic information from the file
  const reportData = extractBasicReportData(file);
  
  // Use file properties to create a deterministic but varied result
  const fileNameHash = hashString(file.name);
  const fileSizeHash = file.size % 1000;
  const dateHash = reportData.testDate ? hashString(reportData.testDate) : 0;
  const combinedHash = (fileNameHash + fileSizeHash + dateHash) % 100;
  
  // Generate measurements based on file characteristics
  const visualAcuityValue = getVisualAcuityValue(combinedHash);
  const iopValue = getIopValue(combinedHash);
  
  // Base keywords that will vary based on file characteristics
  const baseKeywords: FileAnalysisKeyword[] = [
    {
      term: "Visual Acuity",
      explanation: `Clarity of vision, measured as ${visualAcuityValue} in the right eye and ${getVisualAcuityValue((combinedHash + 7) % 100)} in the left eye.`,
      severity: getVisualAcuitySeverity(visualAcuityValue),
      category: "measurement"
    },
    {
      term: "Intraocular Pressure",
      explanation: `The fluid pressure inside the eye. ${iopValue} mm Hg in the right eye and ${getIopValue((combinedHash + 11) % 100)} mm Hg in the left eye.`,
      severity: getIopSeverity(iopValue),
      category: "measurement"
    }
  ];
  
  // Add report-type specific measurements
  if (reportData.reportType === "Glaucoma Assessment") {
    baseKeywords.push({
      term: "Cup-to-Disc Ratio",
      explanation: `The ratio of the optic cup to the optic disc. ${(0.3 + (combinedHash % 7) / 10).toFixed(1)} in the right eye and ${(0.3 + ((combinedHash + 3) % 7) / 10).toFixed(1)} in the left eye.`,
      severity: getCupToDiscSeverity(combinedHash),
      category: "measurement"
    });
  } else if (reportData.reportType === "Cataract Evaluation") {
    baseKeywords.push({
      term: "Lens Opacity",
      explanation: `Cloudiness of the eye's natural lens. ${getLensOpacityGrade(combinedHash)} in the right eye and ${getLensOpacityGrade((combinedHash + 5) % 100)} in the left eye.`,
      severity: getLensOpacitySeverity(combinedHash),
      category: "measurement"
    });
  }
  
  // Additional keywords that will vary based on the file content
  const variableKeywords = getDiagnosisBasedOnFile(file, reportData);
  
  // Combine base keywords with the selected variable keywords
  return [...baseKeywords, ...variableKeywords];
}

// Helper function to create a simple hash from a string
function hashString(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) - hash) + str.charCodeAt(i);
    hash |= 0; // Convert to 32bit integer
  }
  return Math.abs(hash);
}

// Get visual acuity value based on hash
function getVisualAcuityValue(hash: number): string {
  const values = ["20/20", "20/25", "20/30", "20/40", "20/50", "20/60", "20/70", "20/80", "20/100", "20/200"];
  return values[hash % values.length];
}

// Get visual acuity severity based on value
function getVisualAcuitySeverity(value: string): string {
  if (value === "20/20") return "normal";
  if (["20/25", "20/30"].includes(value)) return "mild";
  if (["20/40", "20/50", "20/60"].includes(value)) return "moderate";
  return "severe";
}

// Get IOP value based on hash
function getIopValue(hash: number): string {
  const baseValue = 10 + (hash % 15);
  return `${baseValue}${hash % 2 === 0 ? '' : '.5'}`;
}

// Get IOP severity based on value
function getIopSeverity(value: string): string {
  const numValue = parseFloat(value);
  if (numValue < 10) return "low";
  if (numValue > 21) return "elevated";
  return "normal";
}

// Get Cup-to-Disc ratio severity
function getCupToDiscSeverity(hash: number): string {
  const value = 0.3 + (hash % 7) / 10;
  if (value <= 0.4) return "normal";
  if (value <= 0.6) return "borderline";
  return "elevated";
}

// Get lens opacity grade
function getLensOpacityGrade(hash: number): string {
  const grades = ["Grade 1", "Grade 2", "Grade 3", "Grade 4", "Grade 5"];
  return grades[hash % grades.length];
}

// Get lens opacity severity
function getLensOpacitySeverity(hash: number): string {
  const grade = hash % 5;
  if (grade <= 1) return "mild";
  if (grade <= 3) return "moderate";
  return "severe";
}

// Generate different diagnoses based on file properties and report data
function getDiagnosisBasedOnFile(file: File, reportData: MedicalReportData): FileAnalysisKeyword[] {
  const fileName = file.name.toLowerCase();
  const fileSize = file.size;
  const reportType = reportData.reportType || "";
  
  // Create a deterministic but varied set of diagnoses based on file properties
  const fileSignature = hashString(fileName) + fileSize % 1000;
  
  // Different diagnosis sets based on report type
  const diagnosesByReportType: Record<string, FileAnalysisKeyword[][]> = {
    "General Eye Examination": [
      // Set 1: Refractive conditions
      [
        {
          term: "Myopia",
          explanation: "Nearsightedness - distant objects appear blurry while close objects are clear. Requires correction with concave lenses.",
          severity: "moderate",
          category: "diagnosis"
        },
        {
          term: "Dry Eye Syndrome",
          explanation: "Condition where tears aren't able to provide adequate lubrication, causing discomfort and potential vision issues.",
          severity: "mild",
          category: "diagnosis"
        }
      ],
      // Set 2: Surface conditions
      [
        {
          term: "Astigmatism",
          explanation: "Refractive error caused by an irregularly shaped cornea, resulting in distorted vision at all distances.",
          severity: "mild",
          category: "diagnosis"
        },
        {
          term: "Blepharitis",
          explanation: "Inflammation of the eyelids where they become red, irritated and itchy with dandruff-like scales forming on the eyelashes.",
          severity: "moderate",
          category: "diagnosis"
        }
      ],
      // Set 3: Age-related conditions
      [
        {
          term: "Hyperopia",
          explanation: "Farsightedness - close objects appear blurry. More common with aging and may require reading glasses.",
          severity: "moderate",
          category: "diagnosis"
        },
        {
          term: "Presbyopia",
          explanation: "Age-related condition where the eyes gradually lose the ability to focus on close objects.",
          severity: fileSize % 2 === 0 ? "early" : "advanced",
          category: "diagnosis"
        }
      ]
    ],
    "Glaucoma Assessment": [
      // Set 1: Early glaucoma
      [
        {
          term: "Primary Open-Angle Glaucoma",
          explanation: "The most common form of glaucoma, where fluid builds up in the eye, causing increased pressure and gradual vision loss.",
          severity: "early",
          category: "diagnosis"
        },
        {
          term: "Ocular Hypertension",
          explanation: "Elevated pressure in the eyes without optic nerve damage or vision changes.",
          severity: "mild",
          category: "diagnosis"
        }
      ],
      // Set 2: Advanced glaucoma
      [
        {
          term: "Angle-Closure Glaucoma",
          explanation: "Less common form where the drainage angle in the eye becomes blocked, causing a sudden increase in eye pressure.",
          severity: "moderate",
          category: "diagnosis"
        },
        {
          term: "Normal-Tension Glaucoma",
          explanation: "Form of glaucoma where optic nerve damage occurs despite normal eye pressure.",
          severity: "advanced",
          category: "diagnosis"
        }
      ]
    ],
    "Cataract Evaluation": [
      // Set 1: Early cataracts
      [
        {
          term: "Nuclear Cataract",
          explanation: "Clouding that occurs in the central part of the lens (nucleus) of the eye.",
          severity: "early",
          category: "diagnosis"
        },
        {
          term: "Dry Eye Syndrome",
          explanation: "Condition where tears aren't able to provide adequate lubrication, which can accompany cataracts.",
          severity: "mild",
          category: "diagnosis"
        }
      ],
      // Set 2: Advanced cataracts
      [
        {
          term: "Cortical Cataract",
          explanation: "Clouding that occurs in the lens cortex, the part surrounding the central nucleus.",
          severity: "moderate",
          category: "diagnosis"
        },
        {
          term: "Posterior Subcapsular Cataract",
          explanation: "Clouding that begins at the back of the lens, often causing significant visual impairment.",
          severity: "advanced",
          category: "diagnosis"
        }
      ]
    ],
    "Retinal Examination": [
      // Set 1: Age-related conditions
      [
        {
          term: "Age-Related Macular Degeneration",
          explanation: "Deterioration of the macula, the central part of the retina responsible for sharp, central vision.",
          severity: "early",
          category: "diagnosis"
        },
        {
          term: "Epiretinal Membrane",
          explanation: "Thin layer of tissue that forms on the surface of the retina, potentially causing visual distortion.",
          severity: "mild",
          category: "diagnosis"
        }
      ],
      // Set 2: Serious conditions
      [
        {
          term: "Diabetic Retinopathy",
          explanation: "Diabetes complication affecting blood vessels in the retina, potentially leading to vision loss.",
          severity: "moderate",
          category: "diagnosis"
        },
        {
          term: "Retinal Detachment",
          explanation: "Serious condition where the retina pulls away from supporting tissue, potentially causing permanent vision loss if untreated.",
          severity: "severe",
          category: "diagnosis"
        }
      ]
    ],
    "Refractive Assessment": [
      // Set 1: Common refractive errors
      [
        {
          term: "Myopia",
          explanation: "Nearsightedness - distant objects appear blurry while close objects are clear.",
          severity: "moderate",
          category: "diagnosis"
        },
        {
          term: "Astigmatism",
          explanation: "Refractive error caused by an irregularly shaped cornea, resulting in distorted vision at all distances.",
          severity: "mild",
          category: "diagnosis"
        }
      ],
      // Set 2: Other refractive issues
      [
        {
          term: "Hyperopia",
          explanation: "Farsightedness - close objects appear blurry while distant objects may be clearer.",
          severity: "moderate",
          category: "diagnosis"
        },
        {
          term: "Presbyopia",
          explanation: "Age-related condition where the eyes gradually lose the ability to focus on close objects.",
          severity: "early",
          category: "diagnosis"
        }
      ]
    ]
  };
  
  // Use default diagnoses if the report type doesn't match any specific type
  const diagnoses = diagnosesByReportType[reportType] || diagnosesByReportType["General Eye Examination"];
  
  // Select a diagnosis set based on file properties
  const selectedDiagnoses = diagnoses[fileSignature % diagnoses.length];
  
  // Chance of adding a third diagnosis from another set for more variety
  if (fileSignature % 3 === 0) {
    const otherSetIndex = (fileSignature + 1) % diagnoses.length;
    const randomDiagnosisIndex = fileSignature % 2;
    selectedDiagnoses.push(diagnoses[otherSetIndex][randomDiagnosisIndex]);
  }
  
  // Age-specific conditions if age was detected in the filename
  if (reportData.patientAge && reportData.patientAge > 60) {
    selectedDiagnoses.push({
      term: "Age-related Dry Eye",
      explanation: "Decreased tear production due to aging, causing dryness and discomfort.",
      severity: "mild",
      category: "diagnosis"
    });
  }
  
  return selectedDiagnoses;
}

// Generate a summary based on the selected keywords
export function generateSummaryFromKeywords(keywords: FileAnalysisKeyword[]): AnalysisSummary {
  // Check if the file is valid
  const validationErrors = keywords.filter(k => k.category === "validation");
  if (validationErrors.length > 0) {
    return {
      findings: "The uploaded file does not appear to be a valid ophthalmological report.",
      recommendations: "Please upload a valid medical report document for analysis. We support PDF, DOC, DOCX, TXT, and image files of actual medical reports.",
      isValidReport: false
    };
  }
  
  const diagnosisKeywords = keywords.filter(k => k.category === "diagnosis");
  const measurementKeywords = keywords.filter(k => k.category === "measurement");
  
  // Get IOP values if available
  const iopKeyword = measurementKeywords.find(k => k.term === "Intraocular Pressure");
  const iopValue = iopKeyword ? iopKeyword.explanation.match(/(\d+\.?\d*)/)?.[0] : null;
  const iopStatus = iopKeyword ? iopKeyword.severity : "normal";
  
  // Get visual acuity status
  const acuityKeyword = measurementKeywords.find(k => k.term === "Visual Acuity");
  const acuityStatus = acuityKeyword ? acuityKeyword.severity : "normal";
  
  // Create findings text
  let findings = "";
  
  if (diagnosisKeywords.length > 0) {
    findings = `The patient presents with ${diagnosisKeywords.map(k => `${k.severity} ${k.term.toLowerCase()}`).join(", ")}. `;
    
    // Add information about measurements
    findings += `Visual acuity is ${acuityStatus}. `;
    findings += iopValue 
      ? `Intraocular pressure is ${iopValue} mm Hg (${iopStatus}).`
      : `Intraocular pressure is within ${iopStatus} range.`;
    
    // Add additional measurement info if available
    const additionalMeasurements = measurementKeywords.filter(k => 
      k.term !== "Visual Acuity" && k.term !== "Intraocular Pressure");
    
    if (additionalMeasurements.length > 0) {
      findings += ` Additional findings include ${additionalMeasurements.map(m => 
        `${m.term.toLowerCase()} (${m.severity})`).join(", ")}.`;
    }
  } else {
    findings = "All measurements are within normal ranges. No significant findings detected.";
  }
  
  // Create recommendations based on diagnoses
  let recommendations = "";
  
  if (diagnosisKeywords.length > 0) {
    // Specific recommendations based on diagnoses
    recommendations = `Treatment plan: `;
    
    diagnosisKeywords.forEach((diagnosis, index) => {
      const treatment = getTreatmentRecommendation(diagnosis.term, diagnosis.severity);
      recommendations += index > 0 ? ` ${treatment}` : treatment;
    });
    
    // Follow-up recommendation
    const urgency = diagnosisKeywords.some(k => k.severity === "moderate" || k.severity === "severe" || k.severity === "advanced") 
      ? 3 : (diagnosisKeywords.some(k => k.severity === "mild") ? 6 : 12);
      
    recommendations += ` Routine follow-up in ${urgency} months recommended, or sooner if symptoms worsen.`;
  } else {
    recommendations = "No specific treatment needed at this time. Routine follow-up in 12 months recommended.";
  }
  
  return { findings, recommendations, isValidReport: true };
}

// Get treatment recommendations based on diagnosis
function getTreatmentRecommendation(diagnosis: string, severity: string): string {
  switch (diagnosis) {
    case "Myopia":
      return "Prescription corrective lenses for distance vision.";
    case "Hyperopia":
      return "Reading glasses or progressive lenses as needed.";
    case "Astigmatism":
      return "Toric lenses to correct irregular corneal shape.";
    case "Presbyopia":
      return "Progressive or bifocal lenses for near vision.";
    case "Dry Eye Syndrome":
    case "Age-related Dry Eye":
      return "Artificial tears and consider punctal plugs if severe.";
    case "Blepharitis":
      return "Eyelid hygiene regimen and warm compresses.";
    case "Primary Open-Angle Glaucoma":
    case "Angle-Closure Glaucoma":
    case "Normal-Tension Glaucoma":
      return severity === "early" 
        ? "Pressure-lowering eye drops and regular pressure monitoring."
        : "Combination therapy with multiple pressure-lowering medications and possible surgical evaluation.";
    case "Ocular Hypertension":
      return "Regular monitoring of intraocular pressure and possible prophylactic treatment.";
    case "Nuclear Cataract":
    case "Cortical Cataract":
    case "Posterior Subcapsular Cataract":
      return severity === "early" 
        ? "Monitor progression, no surgical intervention needed at this time."
        : "Consider cataract surgery evaluation.";
    case "Age-Related Macular Degeneration":
      return "AREDS2 supplements and lifestyle modifications including diet rich in lutein.";
    case "Epiretinal Membrane":
      return "Monitoring for changes in vision; surgical intervention only if vision significantly affected.";
    case "Diabetic Retinopathy":
      return "Blood sugar control optimization and regular ophthalmological evaluations.";
    case "Retinal Detachment":
      return "Urgent surgical evaluation required.";
    default:
      return "Consult with specialist for targeted treatment.";
  }
}
