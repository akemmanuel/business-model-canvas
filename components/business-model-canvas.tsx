"use client";

import React, { useState, useRef, useEffect } from "react";
import Head from "next/head";
import Image from "next/image";
import { format } from "date-fns";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

type SectionKey =
  | "keyPartners"
  | "keyActivities"
  | "keyResources"
  | "valuePropositions"
  | "customerRelationships"
  | "channels"
  | "customerSegments"
  | "costStructure"
  | "revenueStreams";

interface CanvasSectionProps {
  title: string;
  value: string;
  onChange: (val: string) => void;
  className?: string;
  hint?: string;
}

const CanvasSection: React.FC<CanvasSectionProps> = ({
  title,
  value,
  onChange,
  className = "",
  hint
}) => {
  return (
    <div className={`border border-gray-900 rounded-md bg-white flex flex-col h-full overflow-hidden ${className}`}>
      <div className="px-3 py-2 border-b border-gray-900 bg-gray-100 flex items-center justify-between">
        <h2 className="text-xs font-semibold tracking-wide uppercase">{title}</h2>
        {hint && (
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                className="w-4 h-4 rounded-full bg-gray-300 hover:bg-gray-400 flex items-center justify-center text-xs font-medium text-gray-600 hover:text-gray-800 transition-colors"
                title="Hover for hints"
              >
                ?
              </button>
            </TooltipTrigger>
            <TooltipContent className="w-64 text-sm" side="bottom" align="end">
              <div className="space-y-2">
                <p className="font-medium text-xs uppercase tracking-wide text-gray-700">Hints</p>
                <p className="text-gray-600 leading-relaxed">{hint}</p>
              </div>
            </TooltipContent>
          </Tooltip>
        )}
      </div>
      <Textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="flex-1 border-0 rounded-none resize-none p-3"
        placeholder="Add notes here"
      />
    </div>
  );
};

const BusinessModelCanvasPage: React.FC = () => {
  const [companyName, setCompanyName] = useState<string>("Acme Inc.");
  const [author, setAuthor] = useState<string>("Jane Doe");
  const [canvasDate, setCanvasDate] = useState<Date>(new Date());
  const [logoUrl, setLogoUrl] = useState<string | null>(null);

  // Hints for each canvas section
  const sectionHints: Record<SectionKey, string> = {
    keyPartners: "Who are your key partners and suppliers? What strategic alliances do you need? Consider joint ventures, strategic partnerships, and supplier relationships that help your business succeed.",
    keyActivities: "What are the most important activities your business must perform? Think about production, problem-solving, platform management, and core processes that create value.",
    keyResources: "What key resources do you need to make your business model work? Consider physical assets, intellectual property, human resources, and financial resources.",
    valuePropositions: "What value do you create for customers? What problems do you solve? What makes you unique? Focus on the benefits that make customers choose you over competitors.",
    customerRelationships: "How do you get, keep, and grow customers? Consider acquisition strategies, retention methods, customer service approaches, and how you build loyalty.",
    channels: "How do you reach your customers? Think about communication, distribution, and sales channels. Consider both online and offline pathways to your customers.",
    customerSegments: "Who are your most important customers? Consider demographics, behaviors, needs, and characteristics. Define specific customer groups you're targeting.",
    costStructure: "What are your most important costs? Consider fixed and variable costs, economies of scale, and key cost drivers in your business model.",
    revenueStreams: "How do you make money from each customer segment? Consider pricing models, revenue sources, and how customers pay for the value you provide."
  };
  const [sections, setSections] = useState<Record<SectionKey, string>>({
    keyPartners: "Strategic alliances, suppliers, outsourcing, joint ventures.",
    keyActivities: "Core processes, production, platform management.",
    keyResources: "People, tech, IP, capital, brand.",
    valuePropositions: "What problem you solve, for whom, and why you're different.",
    customerRelationships: "Acquisition, retention, upsell, self-service, personal.",
    channels: "Web, app, retail, partner, salesforce, social.",
    customerSegments: "Main segments, personas, B2B/B2C, early adopters.",
    costStructure: "Fixed and variable costs, key investments, economies of scale.",
    revenueStreams: "Subscription, usage, licensing, ads, transaction, freemium."
  });

  // Load data from localStorage on mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const savedData = localStorage.getItem('businessModelCanvas');
        if (savedData) {
          const parsed = JSON.parse(savedData);
          if (parsed.companyName) setCompanyName(parsed.companyName);
          if (parsed.author) setAuthor(parsed.author);
          if (parsed.canvasDate) setCanvasDate(new Date(parsed.canvasDate));
          if (parsed.logoUrl) setLogoUrl(parsed.logoUrl);
          if (parsed.sections) setSections(parsed.sections);
        }
      } catch (error) {
        console.error('Failed to load saved data:', error);
      }
    }
  }, []);

  // Save data to localStorage whenever it changes
  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const dataToSave = {
          companyName,
          author,
          canvasDate: canvasDate.toISOString().slice(0, 10),
          logoUrl,
          sections
        };
        localStorage.setItem('businessModelCanvas', JSON.stringify(dataToSave));
      } catch (error) {
        console.error('Failed to save data:', error);
      }
    }
  }, [companyName, author, canvasDate, logoUrl, sections]);

  const canvasRef = useRef<HTMLDivElement | null>(null);

  const handleSectionChange = (key: SectionKey, value: string) => {
    setSections((prev) => ({ ...prev, [key]: value }));
  };

  const handleClearAll = () => {
    const confirmed = typeof window !== "undefined" ? window.confirm("Clear all canvas fields?") : true;
    if (!confirmed) return;
    setSections({
      keyPartners: "",
      keyActivities: "",
      keyResources: "",
      valuePropositions: "",
      customerRelationships: "",
      channels: "",
      customerSegments: "",
      costStructure: "",
      revenueStreams: ""
    });
  };

  const handleLogoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setLogoUrl(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleExportJSON = () => {
    if (typeof window === "undefined") return;
    
    const canvasData = {
      companyName,
      author,
      canvasDate: canvasDate.toISOString().slice(0, 10),
      logoUrl,
      sections,
      exportedAt: new Date().toISOString()
    };
    
    const dataStr = JSON.stringify(canvasData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${(companyName || "business-model-canvas").toLowerCase().replace(/\s+/g, "-")}-canvas.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleImportJSON = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || file.type !== 'application/json') {
      if (typeof window !== "undefined") {
        window.alert("Please select a valid JSON file.");
      }
      return;
    }
    
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const data = JSON.parse(content);
        
        // Validate the imported data structure
        if (data.sections && typeof data.sections === 'object') {
          if (data.companyName) setCompanyName(data.companyName);
          if (data.author) setAuthor(data.author);
          if (data.canvasDate) setCanvasDate(new Date(data.canvasDate));
          if (data.logoUrl) setLogoUrl(data.logoUrl);
          if (data.sections) setSections(data.sections);
          
          if (typeof window !== "undefined") {
            window.alert("Canvas imported successfully!");
          }
        } else {
          throw new Error("Invalid canvas data structure");
        }
      } catch (error) {
        console.error("Import failed:", error);
        if (typeof window !== "undefined") {
          window.alert("Failed to import JSON file. Please check the file format.");
        }
      }
    };
    reader.readAsText(file);
    
    // Reset the file input
    event.target.value = '';
  };





  return (
    <>
      <Head>
        <title>Business Model Canvas</title>
        <meta name="description" content="Interactive Business Model Canvas with JSON import/export" />
      </Head>
      <main className="min-h-screen bg-white text-black">
        <div className="max-w-6xl mx-auto p-6 space-y-6">
          <header className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="space-y-3">
              <h1 className="text-2xl font-bold tracking-tight">Business Model Canvas</h1>
              <p className="text-sm text-muted-foreground">Black & white canvas with JSON import/export</p>
               <div className="flex flex-wrap gap-4">
                 <div className="flex flex-col space-y-1">
                   <Label htmlFor="company-name">Company name</Label>
                   <Input
                     id="company-name"
                     value={companyName}
                     onChange={(e) => setCompanyName(e.target.value)}
                     placeholder="Enter company"
                   />
                 </div>
                 <div className="flex flex-col space-y-1">
                   <Label htmlFor="author">Authored by</Label>
                   <Input
                     id="author"
                     value={author}
                     onChange={(e) => setAuthor(e.target.value)}
                     placeholder="Your name"
                   />
                 </div>
                <div className="flex flex-col space-y-1">
                  <Label>Date</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn(
                          "w-full justify-start text-left font-normal",
                          !canvasDate && "text-muted-foreground"
                        )}
                      >
                        {canvasDate ? format(canvasDate, "PPP") : "Pick a date"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={canvasDate}
                        onSelect={(date) => {
                          if (date) setCanvasDate(date);
                        }}

                      />
                    </PopoverContent>
                  </Popover>
                </div>
               </div>
            </div>
            <div className="flex items-center gap-3">
              <Button
                onClick={handleClearAll}
                variant="outline"
                type="button"
              >
                Clear all
              </Button>
              
              <div className="relative">
                <input
                  type="file"
                  accept=".json"
                  onChange={handleImportJSON}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  title="Import JSON"
                />
                <Button
                  variant="outline"
                  type="button"
                >
                  Import from JSON
                </Button>
              </div>
              
              <Button
                onClick={handleExportJSON}
                variant="outline"
                type="button"
              >
                Export as JSON
              </Button>
            </div>
          </header>

          <div ref={canvasRef} className="bg-white border border-gray-900 rounded-lg p-4 space-y-4">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div className="flex items-center gap-4">
                <div className="relative">
                  {logoUrl ? (
                    <Image 
                      src={logoUrl} 
                      alt="Company logo" 
                      width={64}
                      height={64}
                      className="object-cover rounded-xl border-2 border-gray-300"
                    />
                  ) : (
                    <div className="bg-gray-200 border-2 border-dashed rounded-xl w-16 h-16 flex items-center justify-center">
                      <span className="text-xs text-gray-500 text-center">Logo</span>
                    </div>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleLogoUpload}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    title="Upload logo"
                  />
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-medium">{companyName || "Untitled company"}</p>
                  <p className="text-xs text-muted-foreground">Authored by: {author || "—"}</p>
                  <p className="text-xs text-muted-foreground">Date: {canvasDate ? format(canvasDate, "PPP") : "—"}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-xs uppercase tracking-wide text-muted-foreground">Document</p>
                <p className="text-sm font-semibold">Business Model Canvas</p>
              </div>
            </div>

            {/* Canonical BMC layout */}
            <div className="grid grid-cols-1 md:grid-cols-12 md:auto-rows-fr gap-4">
              {/* Left column: Key Partners (spans two rows) */}
              <CanvasSection
                title="Key Partners"
                value={sections.keyPartners}
                onChange={(val) => handleSectionChange("keyPartners", val)}
                className="md:col-span-2 md:row-span-2"
                hint={sectionHints.keyPartners}
              />

              {/* Top middle-left: Key Activities */}
              <CanvasSection
                title="Key Activities"
                value={sections.keyActivities}
                onChange={(val) => handleSectionChange("keyActivities", val)}
                className="md:col-span-2"
                hint={sectionHints.keyActivities}
              />

              {/* Center: Value Propositions (spans two rows) */}
              <CanvasSection
                title="Value Propositions"
                value={sections.valuePropositions}
                onChange={(val) => handleSectionChange("valuePropositions", val)}
                className="md:col-span-3 md:row-span-2"
                hint={sectionHints.valuePropositions}
              />

              {/* Top middle-right: Customer Relationships */}
              <CanvasSection
                title="Customer Relationships"
                value={sections.customerRelationships}
                onChange={(val) => handleSectionChange("customerRelationships", val)}
                className="md:col-span-2"
                hint={sectionHints.customerRelationships}
              />

              {/* Right: Customer Segments (spans two rows) */}
              <CanvasSection
                title="Customer Segments"
                value={sections.customerSegments}
                onChange={(val) => handleSectionChange("customerSegments", val)}
                className="md:col-span-3 md:row-span-2"
                hint={sectionHints.customerSegments}
              />

              {/* Second row under Key Activities: Key Resources */}
              <CanvasSection
                title="Key Resources"
                value={sections.keyResources}
                onChange={(val) => handleSectionChange("keyResources", val)}
                className="md:col-span-2"
                hint={sectionHints.keyResources}
              />

              {/* Second row under Customer Relationships: Channels */}
              <CanvasSection
                title="Channels"
                value={sections.channels}
                onChange={(val) => handleSectionChange("channels", val)}
                className="md:col-span-2"
                hint={sectionHints.channels}
              />
            </div>

            {/* Bottom row: Cost & Revenue */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
              <CanvasSection
                title="Cost Structure"
                value={sections.costStructure}
                onChange={(val) => handleSectionChange("costStructure", val)}
                className="md:col-span-6"
                hint={sectionHints.costStructure}
              />
              <CanvasSection
                title="Revenue Streams"
                value={sections.revenueStreams}
                onChange={(val) => handleSectionChange("revenueStreams", val)}
                className="md:col-span-6"
                hint={sectionHints.revenueStreams}
              />
            </div>

            <div className="flex items-center justify-between border-t pt-3">
              <p className="text-xs text-muted-foreground">This canvas is a working document. Keep it simple and share the PDF.</p>
              <p className="text-xs text-muted-foreground">Made for: {companyName || "—"}</p>
            </div>
          </div>
        </div>
      </main>
    </>
  );
};

export default BusinessModelCanvasPage;

