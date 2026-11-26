
import React from "react";
import { Eye } from "lucide-react";

export function Header() {
  return (
    <header className="bg-white border-b border-gray-200 py-4">
      <div className="container mx-auto px-4 flex justify-between items-center">
        <div className="flex items-center space-x-2">
          <Eye className="h-6 w-6 text-medical-600" />
          <h1 className="text-xl font-semibold text-medical-900">Eye Insight Narrator</h1>
        </div>
        <div className="text-sm text-gray-500">
          Medical Report Analysis Tool
        </div>
      </div>
    </header>
  );
}
