"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Briefcase,
  Camera,
  Clock,
  Copy,
  Download,
  Eye,
  ExternalLink,
  FileText,
  Globe,
  ImagePlus,
  Loader2,
  MapPin,
  Plus,
  Save,
  Sparkles,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

export interface ProfileFormValues {
  name: string;
  email: string;
  image: string | null;
  headline: string;
  workStatus: string;
  companyName: string;
  companyRole: string;
  experienceLevel: string;
  noticePeriod: string;
  phone: string;
  location: string;
  bio: string;
  skills: string[];
  targetRoles: string[];
  githubUrl: string;
  linkedinUrl: string;
  portfolioUrl: string;
  coverImage: string | null;
  cvFileName: string | null;
  cvData: string | null;
}

const POPULAR_COMPANIES = [
  "Google",
  "Microsoft",
  "Amazon",
  "TCS",
  "Airtel",
  "Infosys",
  "Wipro",
  "Accenture",
  "Flipkart",
  "Razorpay",
  "Reliance Jio",
  "Swiggy",
  "Zomato",
  "Zoho Corp",
  "Paytm",
  "CRED",
  "Atlassian",
  "IBM",
  "Capgemini",
  "Cognizant",
  "Deloitte",
  "Tech Mahindra",
];

const INDIA_CITY_STATES = [
  "Bengaluru, Karnataka",
  "Hyderabad, Telangana",
  "Pune, Maharashtra",
  "Mumbai, Maharashtra",
  "New Delhi, Delhi",
  "Noida, Uttar Pradesh",
  "Gurugram, Haryana",
  "Chennai, Tamil Nadu",
  "Kolkata, West Bengal",
  "Ahmedabad, Gujarat",
  "Jaipur, Rajasthan",
  "Chandigarh, Chandigarh",
  "Lucknow, Uttar Pradesh",
  "Patna, Bihar",
  "Ranchi, Jharkhand",
  "Indore, Madhya Pradesh",
  "Bhopal, Madhya Pradesh",
  "Kochi, Kerala",
  "Thiruvananthapuram, Kerala",
  "Coimbatore, Tamil Nadu",
  "Bhubaneswar, Odisha",
  "Surat, Gujarat",
  "Vadodara, Gujarat",
  "Nagpur, Maharashtra",
  "Visakhapatnam, Andhra Pradesh",
  "Guwahati, Assam",
  "Dehradun, Uttarakhand",
  "Remote, India",
];

function getSuggestedRolesFromSkills(skills: string[]): string[] {
  const s = new Set(skills.map((k) => k.toLowerCase()));
  const hasFrontend = ["react", "next.js", "angular", "vue.js", "html", "css", "tailwind css", "javascript", "typescript"].some((k) => s.has(k));
  const hasBackend = ["node.js", "express.js", "django", "flask", "fastapi", "spring boot", "postgresql", "mysql", "mongodb", "java", "python"].some((k) => s.has(k));
  const hasMl = ["machine learning", "deep learning", "pytorch", "tensorflow", "scikit-learn", "generative ai / llms"].some((k) => s.has(k));
  const hasCloud = ["docker", "kubernetes", "aws", "azure", "gcp", "ci/cd"].some((k) => s.has(k));
  const hasData = ["sql", "power bi", "tableau", "pandas", "numpy"].some((k) => s.has(k));

  const roles: string[] = [];
  if (hasFrontend && hasBackend) roles.push("Full Stack Developer", "Software Engineer");
  if (hasFrontend) roles.push("Frontend Engineer", "React Developer");
  if (hasBackend) roles.push("Backend Engineer", "API Developer");
  if (hasMl) roles.push("AI / ML Engineer", "Data Scientist");
  if (hasCloud) roles.push("DevOps / Cloud Engineer");
  if (hasData) roles.push("Data Analyst");
  if (s.has("figma")) roles.push("UI/UX Designer");
  return Array.from(new Set(roles));
}

function resizeImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const size = 256;
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");
        if (!ctx) return reject(new Error("Canvas unavailable"));

        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        resolve(canvas.toDataURL("image/jpeg", 0.85));
      };
      img.onerror = () => reject(new Error("Invalid image file"));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsDataURL(file);
  });
}

function cropCoverAtPosition(dataUrl: string, positionPercent: number): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const targetW = 1200;
      const targetH = 320;
      const canvas = document.createElement("canvas");
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext("2d");
      if (!ctx) return reject(new Error("Canvas unavailable"));

      const scale = Math.max(targetW / img.width, targetH / img.height);
      const drawW = img.width * scale;
      const drawH = img.height * scale;
      const dx = (targetW - drawW) / 2;
      const dy = ((targetH - drawH) * positionPercent) / 100;
      ctx.drawImage(img, dx, dy, drawW, drawH);
      resolve(canvas.toDataURL("image/jpeg", 0.85));
    };
    img.onerror = () => reject(new Error("Invalid image file"));
    img.src = dataUrl;
  });
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsDataURL(file);
  });
}

export function ProfileForm({
  userId,
  initialValues,
  initialCompletion,
  readinessScore,
}: {
  userId: string;
  initialValues: ProfileFormValues;
  initialCompletion: number;
  readinessScore: number;
}) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const coverInputRef = useRef<HTMLInputElement | null>(null);
  const cvInputRef = useRef<HTMLInputElement | null>(null);
  const [saving, setSaving] = useState(false);
  const [parsingCv, setParsingCv] = useState(false);
  const [avatar, setAvatar] = useState<string | null>(initialValues.image);
  const [coverImage, setCoverImage] = useState<string | null>(initialValues.coverImage);
  const [rawCoverImage, setRawCoverImage] = useState<string | null>(initialValues.coverImage);
  const [adjustingCover, setAdjustingCover] = useState(false);
  const [coverPos, setCoverPos] = useState(50);
  const [cvFileName, setCvFileName] = useState<string | null>(initialValues.cvFileName);
  const [cvData, setCvData] = useState<string | null>(initialValues.cvData);
  const [completion, setCompletion] = useState(initialCompletion);

  const [skills, setSkills] = useState<string[]>(initialValues.skills);
  const [skillInput, setSkillInput] = useState("");
  const [targetRoles, setTargetRoles] = useState<string[]>(initialValues.targetRoles);
  const [roleInput, setRoleInput] = useState("");
  const [cvSuggestedRoles, setCvSuggestedRoles] = useState<string[]>([]);
  const [showRoleDropdown, setShowRoleDropdown] = useState(false);
  const [showLocDropdown, setShowLocDropdown] = useState(false);
  const [pinSuggestions, setPinSuggestions] = useState<string[]>([]);
  const [pinLoading, setPinLoading] = useState(false);

  const { register, handleSubmit, setValue, watch } = useForm<ProfileFormValues>({
    defaultValues: initialValues,
  });

  const liveName = watch("name") || initialValues.name;
  const liveEmail = watch("email") || initialValues.email;
  const liveWorkStatus = watch("workStatus") || "";
  const liveCompanyName = watch("companyName") || "";
  const liveCompanyRole = watch("companyRole") || "";
  const liveExperience = watch("experienceLevel") || initialValues.experienceLevel;
  const liveNotice = watch("noticePeriod") || initialValues.noticePeriod;
  const liveLocation = watch("location");
  const liveGithub = watch("githubUrl");
  const liveLinkedin = watch("linkedinUrl");
  const livePortfolio = watch("portfolioUrl");

  useEffect(() => {
    const trimmed = (liveLocation || "").trim();
    if (!/^\d{6}$/.test(trimmed)) {
      setPinSuggestions([]);
      setPinLoading(false);
      return;
    }

    let cancelled = false;
    setPinLoading(true);
    setShowLocDropdown(true);

    fetch(`/api/location/pincode?pin=${trimmed}`)
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled) {
          setPinSuggestions(Array.isArray(data.suggestions) ? data.suggestions : []);
        }
      })
      .catch(() => {
        if (!cancelled) setPinSuggestions([]);
      })
      .finally(() => {
        if (!cancelled) setPinLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [liveLocation]);

  const initials = liveName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase())
    .join("");

  async function handleAvatarChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file (JPG, PNG, or WebP).");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be smaller than 5MB.");
      return;
    }
    try {
      const dataUrl = await resizeImageToDataUrl(file);
      setAvatar(dataUrl);
      toast.success("Photo updated — click Save Profile to store permanently.");
    } catch {
      toast.error("Could not process that image.");
    }
  }

  async function handleCoverChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file (JPG, PNG, or WebP).");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Cover image must be smaller than 5MB.");
      return;
    }
    try {
      const rawUrl = await readFileAsDataUrl(file);
      setRawCoverImage(rawUrl);
      setCoverPos(50);
      const cropped = await cropCoverAtPosition(rawUrl, 50);
      setCoverImage(cropped);
      setAdjustingCover(true);
      toast.success("Cover uploaded — use the slider to adjust position, then click Save Profile.");
    } catch {
      toast.error("Could not process that cover image.");
    }
  }

  async function applyCoverPosition(nextPos: number) {
    setCoverPos(nextPos);
    const source = rawCoverImage || coverImage;
    if (!source) return;
    try {
      const cropped = await cropCoverAtPosition(source, nextPos);
      setCoverImage(cropped);
    } catch {
      // Keep existing preview
    }
  }

  async function handleCvChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      toast.error("Please upload a PDF file for your CV.");
      return;
    }
    if (file.size > 2.5 * 1024 * 1024) {
      toast.error("CV PDF must be 2.5MB or smaller.");
      return;
    }

    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error("Failed to read CV file"));
      reader.readAsDataURL(file);
    }).catch(() => {
      toast.error("Failed to read CV file.");
      return null;
    });

    if (!dataUrl) return;
    setCvFileName(file.name);
    setCvData(dataUrl);

    // Automatically fetch & auto-fill profile fields from the uploaded CV
    setParsingCv(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/profile/parse-cv", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (res.ok && data.extracted) {
        const ex = data.extracted;
        if (ex.name) setValue("name", ex.name);
        if (ex.email && !watch("email")) setValue("email", ex.email);
        if (ex.phone) setValue("phone", ex.phone);
        if (ex.summary) setValue("bio", ex.summary);
        if (ex.githubUrl) setValue("githubUrl", ex.githubUrl);
        if (ex.linkedinUrl) setValue("linkedinUrl", ex.linkedinUrl);
        if (Array.isArray(ex.skills) && ex.skills.length > 0) {
          setSkills((prev) => Array.from(new Set([...prev, ...ex.skills])));
        }
        if (Array.isArray(ex.suggestedRoles) && ex.suggestedRoles.length > 0) {
          setCvSuggestedRoles(ex.suggestedRoles);
        }
        toast.success(`Fetched profile, summary & ${ex.skills?.length || 0} skills from ${file.name}! Click Save Profile to keep.`);
      } else {
        toast.info(`Attached ${file.name} — click Save Profile to store.`);
      }
    } catch {
      toast.info(`Attached ${file.name} — click Save Profile to store.`);
    } finally {
      setParsingCv(false);
    }
  }

  function addSkill() {
    const val = skillInput.trim();
    if (!val) return;
    if (!skills.some((s) => s.toLowerCase() === val.toLowerCase())) {
      setSkills((prev) => [...prev, val]);
    }
    setSkillInput("");
  }

  const suggestedRoleOptions = Array.from(
    new Set([...cvSuggestedRoles, ...getSuggestedRolesFromSkills(skills)])
  ).filter((r) => !targetRoles.some((t) => t.toLowerCase() === r.toLowerCase()));

  function addRole(roleToAdd?: string) {
    const val = (roleToAdd ?? roleInput).trim();
    if (!val) return;
    if (!targetRoles.some((r) => r.toLowerCase() === val.toLowerCase())) {
      setTargetRoles((prev) => [...prev, val]);
    }
    if (!roleToAdd) setRoleInput("");
  }

  async function onSubmit(values: ProfileFormValues) {
    setSaving(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: values.name,
          email: values.email,
          image: avatar,
          headline: values.headline,
          workStatus: values.workStatus,
          companyName: values.workStatus === "EXPERIENCED" ? values.companyName : "",
          companyRole: values.workStatus === "EXPERIENCED" ? values.companyRole : "",
          experienceLevel: values.experienceLevel,
          noticePeriod: values.noticePeriod,
          phone: values.phone,
          location: values.location,
          bio: values.bio,
          skills,
          targetRoles,
          githubUrl: values.githubUrl,
          linkedinUrl: values.linkedinUrl,
          portfolioUrl: values.portfolioUrl,
          coverImage,
          cvFileName,
          cvData,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Failed to update profile");
        return;
      }
      const nextComp = data.profile?.profileCompletion ?? completion;
      setCompletion(nextComp);
      toast.success(`All profile changes saved permanently (${nextComp}% complete)`);
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Professional Header Card */}
      <Card className="overflow-hidden">
        <div className="relative h-32 sm:h-48 bg-gradient-to-r from-primary/20 via-primary/10 to-emerald-500/10 border-b border-border overflow-hidden">
          {(adjustingCover ? rawCoverImage || coverImage : coverImage) && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={(adjustingCover ? rawCoverImage || coverImage : coverImage) as string}
              alt="Profile cover"
              style={adjustingCover ? { objectPosition: `50% ${coverPos}%` } : undefined}
              className="h-full w-full object-cover"
            />
          )}
          <div className="absolute top-2.5 right-2.5 left-2.5 flex flex-wrap justify-end items-center gap-1.5 sm:gap-2">
            {coverImage && (
              <Button
                type="button"
                size="sm"
                variant="secondary"
                className="h-7 sm:h-8 px-2.5 text-xs bg-background/85 backdrop-blur-sm"
                onClick={() => setAdjustingCover((prev) => !prev)}
              >
                {adjustingCover ? "Done" : "Adjust Cover"}
              </Button>
            )}
            {coverImage && (
              <Button
                type="button"
                size="sm"
                variant="secondary"
                className="h-7 sm:h-8 px-2.5 text-xs bg-background/85 backdrop-blur-sm"
                onClick={() => {
                  setCoverImage(null);
                  setRawCoverImage(null);
                  setAdjustingCover(false);
                }}
              >
                <Trash2 className="h-3.5 w-3.5" /> <span className="hidden sm:inline">Remove Cover</span>
              </Button>
            )}
            <Button
              type="button"
              size="sm"
              variant="secondary"
              className="h-7 sm:h-8 px-2.5 text-xs bg-background/85 backdrop-blur-sm"
              onClick={() => coverInputRef.current?.click()}
            >
              <ImagePlus className="h-3.5 w-3.5" /> {coverImage ? "Change Cover" : "Add Cover"}
            </Button>
            <input
              ref={coverInputRef}
              type="file"
              accept="image/*"
              onChange={handleCoverChange}
              className="hidden"
            />
          </div>
          {adjustingCover && coverImage && (
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-3 rounded-full border border-border bg-background/90 backdrop-blur-md px-4 py-1.5 shadow-sm">
              <span className="text-xs font-medium whitespace-nowrap">Position</span>
              <input
                type="range"
                min={0}
                max={100}
                value={coverPos}
                onChange={(e) => applyCoverPosition(Number(e.target.value))}
                className="w-32 sm:w-44 accent-primary cursor-pointer"
              />
              <span className="text-xs text-muted-foreground w-8 text-right">{coverPos}%</span>
            </div>
          )}
        </div>
        <CardContent className="px-4 sm:px-6 pb-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="flex flex-col sm:flex-row sm:items-end gap-4 min-w-0">
              <div className="relative group -mt-12 w-fit z-10">
                <div className="h-24 w-24 rounded-full border-4 border-card bg-card overflow-hidden flex items-center justify-center shadow-sm">
                  {avatar ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={avatar} alt={liveName} className="h-full w-full object-cover" />
                  ) : (
                    <div className="h-full w-full bg-primary/15 flex items-center justify-center">
                      <span className="text-2xl font-semibold text-primary">{initials || "U"}</span>
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  title="Upload profile photo"
                  className="absolute bottom-0 right-0 flex h-8 w-8 items-center justify-center rounded-full border border-border bg-card text-foreground shadow-sm hover:bg-muted transition-colors cursor-pointer"
                >
                  <Camera className="h-4 w-4" />
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarChange}
                  className="hidden"
                />
              </div>

              <div className="space-y-1 pt-2 sm:pt-3 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg sm:text-xl font-semibold tracking-tight break-words">{liveName}</h2>
                  {liveWorkStatus === "LOOKING_FOR_JOB" && (
                    <Badge variant="default">Looking for Job</Badge>
                  )}
                  {liveWorkStatus === "EXPERIENCED" && (
                    <Badge variant="secondary">Experienced</Badge>
                  )}
                  <Badge variant="success">Job Match Score {readinessScore}%</Badge>
                </div>
                <p className="text-sm text-muted-foreground break-all">
                  {liveEmail}
                </p>
                {liveWorkStatus === "EXPERIENCED" && (liveCompanyRole || liveCompanyName) && (
                  <p className="text-xs font-medium text-foreground">
                    {[liveCompanyRole, liveCompanyName ? `at ${liveCompanyName}` : ""].filter(Boolean).join(" ")}
                  </p>
                )}
                <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground pt-0.5">
                  {liveExperience && (
                    <span className="inline-flex items-center gap-1">
                      <Briefcase className="h-3.5 w-3.5" />
                      {liveExperience}
                    </span>
                  )}
                  {liveNotice && (
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      Notice: {liveNotice}
                    </span>
                  )}
                  {liveLocation && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" />
                      {liveLocation}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:flex sm:items-center sm:justify-end gap-2 shrink-0">
              <Link href={`/u/${userId}`} target="_blank" className="w-full sm:w-auto">
                <Button type="button" variant="outline" size="sm" className="w-full sm:w-auto">
                  <Eye className="h-3.5 w-3.5" /> Public Profile
                </Button>
              </Link>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="w-full sm:w-auto"
                onClick={() => {
                  const url = `${window.location.origin}/u/${userId}`;
                  navigator.clipboard.writeText(url);
                  toast.success("Public profile link copied!");
                }}
              >
                <Copy className="h-3.5 w-3.5" /> Copy Link
              </Button>
              {avatar && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="w-full sm:w-auto"
                  onClick={() => setAvatar(null)}
                >
                  <Trash2 className="h-3.5 w-3.5" /> Remove Photo
                </Button>
              )}
              <Button
                type="submit"
                size="sm"
                disabled={saving}
                className={avatar ? "w-full sm:w-auto" : "col-span-2 sm:w-auto"}
              >
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                Save Profile
              </Button>
            </div>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2 items-center pt-4 border-t border-border">
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Profile Completeness</span>
                <span className="font-medium">{completion}%</span>
              </div>
              <Progress value={completion} />
            </div>
            <div className="flex flex-wrap sm:justify-end gap-2">
              {liveGithub && (
                <a href={liveGithub} target="_blank" rel="noreferrer">
                  <Badge variant="outline" className="gap-1.5 hover:bg-muted py-1 px-2.5">
                    <svg className="h-3.5 w-3.5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
                    </svg>
                    GitHub <ExternalLink className="h-3 w-3" />
                  </Badge>
                </a>
              )}
              {liveLinkedin && (
                <a href={liveLinkedin} target="_blank" rel="noreferrer">
                  <Badge variant="outline" className="gap-1.5 hover:bg-muted py-1 px-2.5">
                    <svg className="h-3.5 w-3.5 fill-[#0A66C2]" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                    </svg>
                    LinkedIn <ExternalLink className="h-3 w-3" />
                  </Badge>
                </a>
              )}
              {livePortfolio && (
                <a href={livePortfolio} target="_blank" rel="noreferrer">
                  <Badge variant="outline" className="gap-1.5 hover:bg-muted py-1 px-2.5">
                    <Globe className="h-3.5 w-3.5" /> Portfolio
                  </Badge>
                </a>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* CV / Resume Upload (At the Top for Quick Auto-Fill) */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-primary" />
            CV / Resume Document (Auto-Fill)
          </CardTitle>
          <CardDescription>
            Upload your PDF CV (max 2.5MB) to automatically fetch your name, email, phone, links, and skills.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0 w-full sm:w-auto">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              {parsingCv ? <Loader2 className="h-5 w-5 animate-spin" /> : <FileText className="h-5 w-5" />}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">
                {parsingCv ? "Extracting details from CV..." : cvFileName || "No CV uploaded yet"}
              </p>
              <p className="text-xs text-muted-foreground">
                {cvFileName ? "PDF attached to your profile" : "Upload PDF to auto-fill profile fields"}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 w-full sm:w-auto shrink-0">
            {cvData && cvFileName && (
              <a href={cvData} download={cvFileName} className="w-full sm:w-auto">
                <Button type="button" variant="outline" size="sm" className="w-full sm:w-auto">
                  <Download className="h-4 w-4" /> Download CV
                </Button>
              </a>
            )}
            {cvFileName && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="w-full sm:w-auto"
                onClick={() => {
                  setCvFileName(null);
                  setCvData(null);
                }}
              >
                <Trash2 className="h-4 w-4" /> Remove
              </Button>
            )}
            <Button
              type="button"
              variant="default"
              size="sm"
              disabled={parsingCv}
              onClick={() => cvInputRef.current?.click()}
              className={cvFileName ? "col-span-2 sm:w-auto" : "col-span-2 sm:w-auto"}
            >
              <Upload className="h-4 w-4" /> {cvFileName ? "Replace CV" : "Upload CV (PDF)"}
            </Button>
            <input
              ref={cvInputRef}
              type="file"
              accept="application/pdf,.pdf"
              onChange={handleCvChange}
              className="hidden"
            />
          </div>
        </CardContent>
      </Card>

      {/* Section 1: Professional & Availability Details */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Professional & Availability Details</CardTitle>
          <CardDescription>Information shown to hiring managers and recruiters.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Full Name</label>
              <Input {...register("name")} />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Email</label>
              <Input type="email" {...register("email")} />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Phone</label>
              <Input {...register("phone")} />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-sm font-medium">Professional Headline</label>
              <Input
                placeholder="e.g. Software Engineer • React & Node.js Developer"
                {...register("headline")}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Experience</label>
              <select
                {...register("experienceLevel")}
                className="flex h-9 w-full rounded-lg border border-border bg-background px-3 text-sm"
              >
                <option value="">Select Experience</option>
                <option value="Fresher">Fresher</option>
                <option value="0-1 Years">0-1 Years</option>
                <option value="1-3 Years">1-3 Years</option>
                <option value="3-5 Years">3-5 Years</option>
                <option value="5+ Years">5+ Years</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Notice Period</label>
              <select
                {...register("noticePeriod")}
                className="flex h-9 w-full rounded-lg border border-border bg-background px-3 text-sm"
              >
                <option value="">Select Notice Period</option>
                <option value="Immediate">Immediate</option>
                <option value="15 Days">15 Days</option>
                <option value="30 Days">30 Days</option>
                <option value="60 Days">60 Days</option>
                <option value="90 Days">90 Days</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Work Status</label>
              <select
                {...register("workStatus")}
                className="flex h-9 w-full rounded-lg border border-border bg-background px-3 text-sm"
              >
                <option value="">Select Status</option>
                <option value="LOOKING_FOR_JOB">Looking for Job</option>
                <option value="EXPERIENCED">Experienced</option>
              </select>
            </div>
          </div>

          {liveWorkStatus === "EXPERIENCED" && (
            <div className="grid gap-4 sm:grid-cols-2 rounded-lg border border-border bg-muted/20 p-4">
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Current / Last Company Name</label>
                <Input list="popular-companies" {...register("companyName")} />
                <datalist id="popular-companies">
                  {POPULAR_COMPANIES.map((c) => (
                    <option key={c} value={c} />
                  ))}
                </datalist>
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Role / Designation</label>
                <Input {...register("companyRole")} />
              </div>
            </div>
          )}

          <div className="space-y-1.5 relative">
            <label className="text-sm font-medium">Current Location (City, State or 6-digit PIN)</label>
            <Input
              autoComplete="off"
              {...register("location")}
              onFocus={() => setShowLocDropdown(true)}
              onBlur={() => setTimeout(() => setShowLocDropdown(false), 150)}
            />
            {showLocDropdown && (
              <div className="absolute z-30 left-0 right-0 mt-1 max-h-56 overflow-y-auto rounded-lg border border-border bg-card shadow-lg py-1">
                {pinLoading && (
                  <div className="flex items-center gap-2 px-3 py-2 text-xs text-muted-foreground">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Looking up PIN code...
                  </div>
                )}
                {!pinLoading &&
                  pinSuggestions.map((loc) => (
                    <button
                      key={loc}
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        setValue("location", loc);
                        setShowLocDropdown(false);
                      }}
                      className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-muted transition-colors cursor-pointer"
                    >
                      <MapPin className="h-3.5 w-3.5 text-primary shrink-0" />
                      <span>{loc}</span>
                    </button>
                  ))}
                {!pinLoading &&
                  pinSuggestions.length === 0 &&
                  INDIA_CITY_STATES.filter((loc) =>
                    !liveLocation
                      ? true
                      : loc.toLowerCase().includes(liveLocation.toLowerCase())
                  ).map((loc) => (
                    <button
                      key={loc}
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        setValue("location", loc);
                        setShowLocDropdown(false);
                      }}
                      className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-muted transition-colors cursor-pointer"
                    >
                      <MapPin className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                      <span>{loc}</span>
                    </button>
                  ))}
                {!pinLoading &&
                  pinSuggestions.length === 0 &&
                  liveLocation &&
                  INDIA_CITY_STATES.filter((loc) =>
                    loc.toLowerCase().includes(liveLocation.toLowerCase())
                  ).length === 0 && (
                    <div className="px-3 py-2 text-xs text-muted-foreground">
                      {/^\d{6}$/.test(liveLocation.trim())
                        ? `No area found for PIN ${liveLocation.trim()}`
                        : `Using custom location: "${liveLocation}"`}
                    </div>
                  )}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Section 2: Skills, Preferred Roles & Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Skills, Preferred Roles & Bio</CardTitle>
          <CardDescription>Drives your AI Job Match scores and personalized recommendations.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="space-y-2">
            <label className="text-sm font-medium">Key Skills</label>
            <div className="flex gap-2">
              <Input
                placeholder="Add a skill (e.g. TypeScript, Docker) and press Enter"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addSkill();
                  }
                }}
              />
              <Button type="button" variant="outline" onClick={addSkill}>
                <Plus className="h-4 w-4" /> Add
              </Button>
            </div>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {skills.map((s) => (
                <Badge key={s} variant="secondary" className="gap-1 pr-1.5">
                  {s}
                  <button
                    type="button"
                    onClick={() => setSkills((prev) => prev.filter((item) => item !== s))}
                    className="rounded-full hover:bg-muted-foreground/20 p-0.5 cursor-pointer"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ))}
            </div>
          </div>

          <div className="space-y-2 relative">
            <label className="text-sm font-medium">Preferred Job Roles</label>
            <div className="flex gap-2">
              <Input
                placeholder="Add preferred role (e.g. Full Stack Engineer) and press Enter"
                value={roleInput}
                onFocus={() => setShowRoleDropdown(true)}
                onBlur={() => setTimeout(() => setShowRoleDropdown(false), 150)}
                onChange={(e) => {
                  setRoleInput(e.target.value);
                  setShowRoleDropdown(true);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addRole();
                    setShowRoleDropdown(false);
                  }
                }}
              />
              <Button type="button" variant="outline" onClick={() => addRole()}>
                <Plus className="h-4 w-4" /> Add
              </Button>
            </div>
            {showRoleDropdown && suggestedRoleOptions.length > 0 && (
              <div className="absolute z-30 left-0 right-0 mt-1 max-h-48 overflow-y-auto rounded-lg border border-border bg-card shadow-lg py-1">
                <div className="px-3 py-1 text-[11px] font-medium text-muted-foreground">
                  Suggested based on your resume & skills
                </div>
                {suggestedRoleOptions
                  .filter((r) => !roleInput.trim() || r.toLowerCase().includes(roleInput.toLowerCase()))
                  .map((r) => (
                    <button
                      key={r}
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        addRole(r);
                        setShowRoleDropdown(false);
                      }}
                      className="flex w-full items-center justify-between px-3 py-2 text-left text-sm hover:bg-muted transition-colors cursor-pointer"
                    >
                      <span>{r}</span>
                      <Plus className="h-3.5 w-3.5 text-primary" />
                    </button>
                  ))}
              </div>
            )}
            {suggestedRoleOptions.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <span className="text-xs text-muted-foreground mr-1">Resume suggestions:</span>
                {suggestedRoleOptions.slice(0, 5).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => addRole(r)}
                    className="inline-flex items-center gap-1 rounded-md border border-dashed border-primary/50 bg-primary/5 px-2 py-0.5 text-xs text-primary hover:bg-primary/10 transition-colors cursor-pointer"
                  >
                    <Plus className="h-3 w-3" /> {r}
                  </button>
                ))}
              </div>
            )}
            <div className="flex flex-wrap gap-1.5 pt-1">
              {targetRoles.map((r) => (
                <Badge key={r} variant="default" className="gap-1 pr-1.5">
                  {r}
                  <button
                    type="button"
                    onClick={() => setTargetRoles((prev) => prev.filter((item) => item !== r))}
                    className="rounded-full hover:bg-white/20 p-0.5 cursor-pointer"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium">Professional Summary</label>
            <Textarea rows={3} {...register("bio")} />
          </div>
        </CardContent>
      </Card>

      {/* Section 3: Portfolio & Social Links */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Portfolio & Social Links</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-1.5">
            <label className="text-sm font-medium">GitHub URL</label>
            <Input {...register("githubUrl")} />
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium">LinkedIn URL</label>
            <Input {...register("linkedinUrl")} />
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Portfolio / Website</label>
            <Input {...register("portfolioUrl")} />
          </div>
        </CardContent>
      </Card>
    </form>
  );
}
