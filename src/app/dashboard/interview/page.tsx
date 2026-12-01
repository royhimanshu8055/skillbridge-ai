"use client";

import Link from "next/link";
import { useState, useRef, useEffect } from "react";
import { toast } from "sonner";
import {
  AlertTriangle,
  ArrowRight,
  AudioWaveform,
  Bot,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  Flag,
  Loader2,
  Mic,
  MicOff,
  RotateCcw,
  Send,
  Sparkles,
  User,
  Volume2,
  VolumeX,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";

interface ChatMessage {
  role: "interviewer" | "candidate";
  content: string;
}

interface FinalReport {
  overallScore: number;
  technicalDepth: number;
  communication: number;
  problemSolving: number;
  summary: string;
  strengths: string[];
  improvements: string[];
}

interface MockQuestion {
  id: string;
  skill: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

const MODES = [
  { value: "TECHNICAL", label: "Technical" },
  { value: "BEHAVIORAL", label: "Behavioral" },
  { value: "SYSTEM_DESIGN", label: "System Design" },
] as const;

export default function InterviewPracticePage() {
  const [tab, setTab] = useState<"INTERVIEW" | "MOCK_TEST">("INTERVIEW");

  // Resume Context
  const [resumeLoading, setResumeLoading] = useState(true);
  const [cvFileName, setCvFileName] = useState<string | null>(null);
  const [resumeSkills, setResumeSkills] = useState<string[]>([]);
  const [roleTitle, setRoleTitle] = useState("Software Engineer");

  // AI Interview State
  const [mode, setMode] = useState<(typeof MODES)[number]["value"]>("TECHNICAL");
  const [language, setLanguage] = useState<"en" | "hi">("en");
  const [loading, setLoading] = useState(false);
  const [started, setStarted] = useState(false);
  const [sessionId, setSessionId] = useState<string | undefined>(undefined);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [finalReport, setFinalReport] = useState<FinalReport | null>(null);
  const [typedAnswer, setTypedAnswer] = useState("");

  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [aiSpeaking, setAiSpeaking] = useState(false);
  const [listening, setListening] = useState(false);
  const [aiSubtitle, setAiSubtitle] = useState("");
  const [humanSubtitle, setHumanSubtitle] = useState("");
  const [countdown, setCountdown] = useState<number | null>(null);

  // Mock Test (MCQ) State
  const [mockLoading, setMockLoading] = useState(false);
  const [mockQuestions, setMockQuestions] = useState<MockQuestion[]>([]);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [mockSubmitted, setMockSubmitted] = useState(false);

  const recognitionRef = useRef<{ stop: () => void } | null>(null);
  const femaleVoiceRef = useRef<SpeechSynthesisVoice | null>(null);
  const hasNativeHindiRef = useRef<boolean>(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const gapTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const subtitleTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    fetch("/api/interview")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data) return;
        setCvFileName(data.cvFileName ?? null);
        setResumeSkills(Array.isArray(data.skills) ? data.skills : []);
        if (data.roleTitle) setRoleTitle(data.roleTitle);
      })
      .catch(() => {})
      .finally(() => setResumeLoading(false));
  }, []);

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;

    const pickVoice = () => {
      const voices = window.speechSynthesis.getVoices();
      if (!voices.length) return;

      if (language === "hi") {
        const hindiVoices = voices.filter((v) => v.lang.toLowerCase().startsWith("hi"));
        hasNativeHindiRef.current = hindiVoices.length > 0;
        const hindiFemaleKeywords = ["swara", "google हिन्दी", "kalpana", "heera", "lekha", "female"];
        for (const kw of hindiFemaleKeywords) {
          const match = hindiVoices.find((v) => v.name.toLowerCase().includes(kw));
          if (match) {
            femaleVoiceRef.current = match;
            return;
          }
        }
        femaleVoiceRef.current = hindiVoices[0] ?? null;
        return;
      }

      const preferredNames = [
        "aria",
        "jenny",
        "neerja",
        "sonia",
        "libby",
        "samantha",
        "karen",
        "victoria",
        "zira",
        "google uk english female",
        "google us english",
        "female",
      ];
      const englishVoices = voices.filter((v) => v.lang.toLowerCase().startsWith("en"));
      const pool = englishVoices.length ? englishVoices : voices;

      for (const keyword of preferredNames) {
        const match = pool.find((v) => v.name.toLowerCase().includes(keyword));
        if (match) {
          femaleVoiceRef.current = match;
          return;
        }
      }
      femaleVoiceRef.current = pool[0] ?? null;
    };

    pickVoice();
    window.speechSynthesis.addEventListener("voiceschanged", pickVoice);
    return () => {
      window.speechSynthesis.removeEventListener("voiceschanged", pickVoice);
    };
  }, [language]);

  function clearGapTimer() {
    if (gapTimerRef.current) {
      clearInterval(gapTimerRef.current);
      gapTimerRef.current = null;
    }
    setCountdown(null);
  }

  function clearSubtitleTimer() {
    if (subtitleTimerRef.current) {
      clearInterval(subtitleTimerRef.current);
      subtitleTimerRef.current = null;
    }
  }

  function stopAllAudio() {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setAiSpeaking(false);
  }

  function startThreeSecondGap() {
    clearGapTimer();
    let sec = 3;
    setCountdown(3);
    gapTimerRef.current = setInterval(() => {
      sec -= 1;
      if (sec <= 0) {
        clearGapTimer();
        startMicListening();
      } else {
        setCountdown(sec);
      }
    }, 1000);
  }

  function speakViaCloudAudio(text: string, autoListen = true) {
    const words = text.split(/\s+/);
    let idx = 0;
    setAiSubtitle("");
    setAiSpeaking(true);

    const audio = new Audio(`/api/tts?lang=${language}&text=${encodeURIComponent(text)}`);
    audioRef.current = audio;

    audio.onplay = () => {
      clearSubtitleTimer();
      subtitleTimerRef.current = setInterval(() => {
        idx += 1;
        setAiSubtitle(words.slice(0, idx).join(" "));
        if (idx >= words.length) clearSubtitleTimer();
      }, 270);
    };

    const finishSpeech = () => {
      clearSubtitleTimer();
      setAiSubtitle(text);
      setAiSpeaking(false);
      if (autoListen) startThreeSecondGap();
    };

    audio.onended = finishSpeech;
    audio.onerror = finishSpeech;
    audio.play().catch(finishSpeech);
  }

  function speakText(text: string, autoListen = true) {
    clearGapTimer();
    clearSubtitleTimer();
    stopAllAudio();
    setHumanSubtitle("");

    if (!voiceEnabled || typeof window === "undefined") {
      setAiSpeaking(false);
      const words = text.split(/\s+/);
      let idx = 0;
      setAiSubtitle("");
      subtitleTimerRef.current = setInterval(() => {
        idx += 1;
        setAiSubtitle(words.slice(0, idx).join(" "));
        if (idx >= words.length) {
          clearSubtitleTimer();
          if (autoListen) startThreeSecondGap();
        }
      }, 120);
      return;
    }

    if (language === "hi" && !hasNativeHindiRef.current) {
      speakViaCloudAudio(text, autoListen);
      return;
    }

    if (!("speechSynthesis" in window)) {
      speakViaCloudAudio(text, autoListen);
      return;
    }

    setAiSubtitle("");
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = language === "hi" ? "hi-IN" : "en-US";
    if (femaleVoiceRef.current) {
      utterance.voice = femaleVoiceRef.current;
    }
    utterance.rate = 1.0;
    utterance.pitch = 1.04;

    let gotBoundary = false;
    const words = text.split(/\s+/);
    let fallbackIdx = 0;

    utterance.onstart = () => {
      setAiSpeaking(true);
      subtitleTimerRef.current = setInterval(() => {
        if (gotBoundary) return;
        fallbackIdx += 1;
        setAiSubtitle(words.slice(0, fallbackIdx).join(" "));
        if (fallbackIdx >= words.length) clearSubtitleTimer();
      }, 260);
    };

    utterance.onboundary = (event) => {
      if (typeof event.charIndex === "number") {
        gotBoundary = true;
        const rest = text.slice(event.charIndex);
        const nextSpace = rest.search(/\s/);
        const end = nextSpace === -1 ? text.length : event.charIndex + nextSpace;
        setAiSubtitle(text.slice(0, end));
      }
    };

    const finishSpeech = () => {
      clearSubtitleTimer();
      setAiSubtitle(text);
      setAiSpeaking(false);
      if (autoListen) startThreeSecondGap();
    };

    utterance.onend = finishSpeech;
    utterance.onerror = finishSpeech;

    window.speechSynthesis.speak(utterance);
  }

  async function sendTurn(answerText: string, finishNow = false) {
    const cleaned = answerText.trim();
    if (!finishNow && cleaned.length < 2) return;

    const nextHistory: ChatMessage[] = finishNow
      ? messages
      : [...messages, { role: "candidate", content: cleaned }];

    if (!finishNow) {
      setMessages(nextHistory);
      setHumanSubtitle(cleaned);
      setTypedAnswer("");
    }
    setLoading(true);

    try {
      const res = await fetch("/api/interview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "turn",
          sessionId,
          roleTitle,
          mode,
          difficulty: "Medium",
          history: nextHistory,
          finishNow,
          language,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Interview service could not respond");
        return;
      }
      if (data.sessionId) setSessionId(data.sessionId);
      setMessages((prev) => [...prev, { role: "interviewer", content: data.reply }]);
      if (data.isFinished && data.finalReport) {
        setFinalReport(data.finalReport);
        speakText(data.reply, false);
        toast.success("Interview completed! Evaluation report ready.");
      } else {
        speakText(data.reply, true);
      }
    } finally {
      setLoading(false);
    }
  }

  function startMicListening() {
    if (typeof window === "undefined" || listening || finalReport) return;
    clearGapTimer();
    stopAllAudio();

    const SpeechRec =
      (window as unknown as { SpeechRecognition?: new () => unknown; webkitSpeechRecognition?: new () => unknown })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => unknown }).webkitSpeechRecognition;

    if (!SpeechRec) {
      toast.error("Voice recognition requires Chrome or Edge. You can type your answer below.");
      return;
    }

    const recognition = new SpeechRec() as {
      lang: string;
      interimResults: boolean;
      continuous: boolean;
      onresult: (e: {
        results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }>;
      }) => void;
      onerror: () => void;
      onend: () => void;
      start: () => void;
      stop: () => void;
    };

    recognition.lang = language === "hi" ? "hi-IN" : "en-US";
    recognition.interimResults = true;
    recognition.continuous = false;
    recognitionRef.current = recognition;
    setListening(true);
    setHumanSubtitle("");

    let latestTranscript = "";

    recognition.onresult = (e) => {
      let combined = "";
      for (let i = 0; i < e.results.length; i++) {
        combined += e.results[i][0].transcript + " ";
      }
      latestTranscript = combined.trim();
      setHumanSubtitle(latestTranscript);
    };

    recognition.onerror = () => {
      setListening(false);
    };

    recognition.onend = () => {
      setListening(false);
      if (latestTranscript.trim().length > 0) {
        sendTurn(latestTranscript);
      } else {
        setHumanSubtitle("");
      }
    };

    try {
      recognition.start();
    } catch {
      setListening(false);
    }
  }

  function toggleMic() {
    clearGapTimer();
    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }
    startMicListening();
  }

  async function startInterview() {
    clearGapTimer();
    clearSubtitleTimer();
    stopAllAudio();
    setLoading(true);
    setMessages([]);
    setFinalReport(null);
    setSessionId(undefined);
    setAiSubtitle("");
    setHumanSubtitle("");

    try {
      const res = await fetch("/api/interview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "turn",
          roleTitle,
          mode,
          difficulty: "Medium",
          history: [],
          language,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Could not start mock interview");
        return;
      }
      setStarted(true);
      if (data.sessionId) setSessionId(data.sessionId);
      setMessages([{ role: "interviewer", content: data.reply }]);
      speakText(data.reply, true);
    } finally {
      setLoading(false);
    }
  }

  async function generateMockTest() {
    setMockLoading(true);
    setMockSubmitted(false);
    setSelectedAnswers({});
    try {
      const res = await fetch("/api/interview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "mock-test", roleTitle }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Could not generate mock test");
        return;
      }
      setMockQuestions(data.questions ?? []);
      toast.success("Mock test generated from your resume skills");
    } finally {
      setMockLoading(false);
    }
  }

  const mockCorrectCount = mockQuestions.filter(
    (q) => selectedAnswers[q.id] === q.correctIndex
  ).length;
  const mockScorePct = mockQuestions.length
    ? Math.round((mockCorrectCount / mockQuestions.length) * 100)
    : 0;

  return (
    <div className="space-y-6 w-full">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">AI Interview &amp; Mock Test</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Practice live AI interviews and technical mock tests tailored directly to your uploaded resume.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value as "en" | "hi")}
            className="h-9 rounded-lg border border-border bg-background px-3 text-sm"
            aria-label="Interview Language"
          >
            <option value="en">English</option>
            <option value="hi">Hindi (हिंदी)</option>
          </select>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              const next = !voiceEnabled;
              setVoiceEnabled(next);
              if (!next) stopAllAudio();
            }}
          >
            {voiceEnabled ? <Volume2 className="h-4 w-4 text-primary" /> : <VolumeX className="h-4 w-4" />}
            {voiceEnabled ? "Voice On" : "Muted"}
          </Button>
        </div>
      </div>

      {/* Resume Context Banner */}
      <Card className={cvFileName || resumeSkills.length ? "border-primary/30 bg-primary/5" : "border-dashed"}>
        <CardContent className="p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-sm font-medium">
              <FileText className="h-4 w-4 text-primary" />
              {resumeLoading ? (
                <span>Loading your resume profile...</span>
              ) : cvFileName ? (
                <span>
                  Tailored to your Resume: <span className="text-primary">{cvFileName}</span>
                </span>
              ) : resumeSkills.length > 0 ? (
                <span>Tailored to your {resumeSkills.length} profile skills</span>
              ) : (
                <span>Upload your CV in Profile for resume-specific questions</span>
              )}
            </div>
            {resumeSkills.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {resumeSkills.slice(0, 10).map((s) => (
                  <Badge key={s} variant="secondary" className="text-[11px]">
                    {s}
                  </Badge>
                ))}
                {resumeSkills.length > 10 && (
                  <Badge variant="outline" className="text-[11px]">
                    +{resumeSkills.length - 10} more
                  </Badge>
                )}
              </div>
            )}
          </div>
          <Link href="/dashboard/profile" className="shrink-0">
            <Button variant="outline" size="sm">
              {cvFileName ? "Update CV" : "Upload CV"} <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </CardContent>
      </Card>

      {/* Mode Switcher: AI Interview vs Resume Mock Test */}
      <div className="grid grid-cols-2 gap-1 rounded-xl bg-muted p-1 max-w-md">
        <button
          type="button"
          onClick={() => setTab("INTERVIEW")}
          className={`flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-medium transition-colors cursor-pointer ${
            tab === "INTERVIEW"
              ? "bg-card text-foreground shadow-xs"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <Bot className="h-4 w-4 text-primary" /> AI Interview (Voice &amp; Text)
        </button>
        <button
          type="button"
          onClick={() => setTab("MOCK_TEST")}
          className={`flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-medium transition-colors cursor-pointer ${
            tab === "MOCK_TEST"
              ? "bg-card text-foreground shadow-xs"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <ClipboardCheck className="h-4 w-4 text-primary" /> Resume Mock Test
        </button>
      </div>

      {tab === "INTERVIEW" ? (
        <>
          {finalReport && (
            <Card className="border-emerald-500/30">
              <CardHeader className="flex-row flex-wrap items-center justify-between gap-3">
                <div>
                  <CardTitle className="text-lg">Interview Evaluation Report</CardTitle>
                  <CardDescription>{finalReport.summary}</CardDescription>
                </div>
                <Badge variant={finalReport.overallScore >= 75 ? "success" : "warning"} className="text-xs px-3 py-1">
                  Overall {finalReport.overallScore}/100
                </Badge>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="grid gap-3 sm:grid-cols-3">
                  {[
                    { label: "Technical Depth", value: finalReport.technicalDepth },
                    { label: "Communication", value: finalReport.communication },
                    { label: "Problem Solving", value: finalReport.problemSolving },
                  ].map((metric) => (
                    <div key={metric.label} className="rounded-xl border border-border bg-muted/20 p-3 space-y-1.5">
                      <div className="flex justify-between text-xs">
                        <span className="text-muted-foreground">{metric.label}</span>
                        <span className="font-semibold">{metric.value}%</span>
                      </div>
                      <Progress value={metric.value} />
                    </div>
                  ))}
                </div>

                <div className="grid gap-4 md:grid-cols-2 text-xs">
                  <div className="rounded-xl border border-border p-4 space-y-2">
                    <p className="font-medium text-foreground flex items-center gap-1.5">
                      <CheckCircle2 className="h-4 w-4 text-emerald-500" /> Key Strengths
                    </p>
                    {finalReport.strengths.map((s, i) => (
                      <p key={i} className="text-muted-foreground">• {s}</p>
                    ))}
                  </div>
                  <div className="rounded-xl border border-border p-4 space-y-2">
                    <p className="font-medium text-foreground flex items-center gap-1.5">
                      <AlertTriangle className="h-4 w-4 text-amber-500" /> Areas to Improve
                    </p>
                    {finalReport.improvements.map((s, i) => (
                      <p key={i} className="text-muted-foreground">• {s}</p>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          <div className="grid gap-6 lg:grid-cols-12 items-start">
            <Card className="lg:col-span-8 overflow-hidden">
              <CardHeader className="border-b border-border py-3.5 flex-row flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Bot className="h-4 w-4 text-primary" />
                  <CardTitle className="text-sm">Resume-Based AI Interviewer</CardTitle>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {MODES.map((m) => (
                    <button
                      key={m.value}
                      type="button"
                      disabled={started && !finalReport}
                      onClick={() => setMode(m.value)}
                      className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer disabled:opacity-60 ${
                        mode === m.value
                          ? "border-primary bg-primary/10 text-primary"
                          : "border-border text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                  {started && !finalReport && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={loading || messages.length < 2}
                      onClick={() => sendTurn("", true)}
                    >
                      <Flag className="h-3.5 w-3.5 text-amber-500" />
                      End &amp; Evaluate
                    </Button>
                  )}
                  {started && (
                    <Button onClick={startInterview} disabled={loading} variant="outline" size="sm">
                      <RotateCcw className="h-3.5 w-3.5" />
                      Restart
                    </Button>
                  )}
                </div>
              </CardHeader>

              <CardContent className="p-6 sm:p-8 flex flex-col items-center space-y-6">
                <div className="flex flex-col items-center space-y-3 py-1">
                  <div
                    className={`relative flex h-28 w-28 items-center justify-center rounded-full border-2 transition-all duration-300 ${
                      aiSpeaking
                        ? "border-primary bg-primary/15 shadow-[0_0_35px_rgba(37,99,235,0.4)] scale-105"
                        : loading
                          ? "border-amber-500/60 bg-amber-500/10"
                          : listening
                            ? "border-emerald-500 bg-emerald-500/15 shadow-[0_0_25px_rgba(16,185,129,0.3)]"
                            : "border-border bg-muted/40"
                    }`}
                  >
                    {loading ? (
                      <Loader2 className="h-10 w-10 animate-spin text-primary" />
                    ) : aiSpeaking ? (
                      <AudioWaveform className="h-11 w-11 text-primary animate-pulse" />
                    ) : (
                      <Bot className="h-11 w-11 text-primary" />
                    )}
                  </div>
                  <span className="text-sm font-semibold text-foreground">AI Interviewer</span>
                  <span className="text-xs font-medium text-muted-foreground text-center">
                    {!started
                      ? "Questions are automatically tailored to your uploaded CV & skills"
                      : finalReport
                        ? "Interview completed — review your evaluation above"
                        : loading
                          ? "Evaluating your response..."
                          : aiSpeaking
                            ? "Interviewer is speaking..."
                            : countdown !== null
                              ? `Mic opens in ${countdown}s...`
                              : listening
                                ? "Listening to your answer..."
                                : "Ready — speak or type your answer below"}
                  </span>
                </div>

                {started && (
                  <div className="w-full space-y-3">
                    <div className="rounded-xl border border-border bg-muted/30 p-4 space-y-1.5 min-h-[72px]">
                      <div className="flex items-center gap-2 text-xs font-medium text-primary">
                        <Bot className="h-3.5 w-3.5" />
                        <span>AI Interviewer</span>
                      </div>
                      <p className="text-sm leading-relaxed text-foreground">{aiSubtitle}</p>
                    </div>

                    <div className="rounded-xl border border-border bg-background p-4 space-y-1.5 min-h-[72px]">
                      <div className="flex items-center gap-2 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                        <User className="h-3.5 w-3.5" />
                        <span>Your Response</span>
                      </div>
                      <p className="text-sm leading-relaxed text-muted-foreground">{humanSubtitle || "—"}</p>
                    </div>
                  </div>
                )}

                {!started ? (
                  <Button type="button" size="lg" onClick={startInterview} disabled={loading} className="rounded-full px-8">
                    <Sparkles className="h-5 w-5" />
                    Start Resume Interview
                  </Button>
                ) : !finalReport ? (
                  <div className="w-full space-y-3">
                    <div className="flex justify-center">
                      <Button
                        type="button"
                        size="lg"
                        variant={listening ? "destructive" : "default"}
                        disabled={loading}
                        onClick={toggleMic}
                        className="rounded-full px-8"
                      >
                        {listening ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
                        {listening ? "Stop & Send" : "Tap to Speak"}
                      </Button>
                    </div>

                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        sendTurn(typedAnswer);
                      }}
                      className="flex gap-2"
                    >
                      <Input
                        value={typedAnswer}
                        onChange={(e) => setTypedAnswer(e.target.value)}
                        placeholder="Or type your interview answer here..."
                        disabled={loading}
                      />
                      <Button type="submit" variant="outline" disabled={loading || typedAnswer.trim().length < 2}>
                        <Send className="h-4 w-4" />
                        Send
                      </Button>
                    </form>
                  </div>
                ) : null}
              </CardContent>
            </Card>

            {/* Right Sidebar: Session Guide & Evaluation Rubric */}
            <div className="lg:col-span-4 space-y-4">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm">Session Overview</CardTitle>
                  <CardDescription className="text-xs">
                    6-question project deep-dive interview based on your resume.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3 text-xs">
                  <div className="flex justify-between py-1.5 border-b border-border/60">
                    <span className="text-muted-foreground">Active Round</span>
                    <span className="font-medium">{MODES.find((m) => m.value === mode)?.label}</span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-border/60">
                    <span className="text-muted-foreground">Questions Answered</span>
                    <span className="font-medium">
                      {messages.filter((m) => m.role === "candidate").length} / 6
                    </span>
                  </div>
                  <div className="flex justify-between py-1.5">
                    <span className="text-muted-foreground">Response Modes</span>
                    <span className="font-medium">Voice &amp; Text</span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm">Evaluation Criteria</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2.5 text-xs text-muted-foreground">
                  <div className="rounded-lg border border-border/70 bg-muted/20 p-2.5">
                    <p className="font-medium text-foreground">Technical Depth</p>
                    <p>Accuracy on your resume stack, architecture &amp; edge cases.</p>
                  </div>
                  <div className="rounded-lg border border-border/70 bg-muted/20 p-2.5">
                    <p className="font-medium text-foreground">Communication</p>
                    <p>Clarity, structure, and concise explanation of projects.</p>
                  </div>
                  <div className="rounded-lg border border-border/70 bg-muted/20 p-2.5">
                    <p className="font-medium text-foreground">Problem Solving</p>
                    <p>Trade-offs, debugging approach, and real-world metrics.</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </>
      ) : (
        <Card>
          <CardHeader className="flex-row flex-wrap items-center justify-between gap-3">
            <div>
              <CardTitle className="text-base flex items-center gap-2">
                <ClipboardCheck className="h-4 w-4 text-primary" />
                Resume-Based Technical Mock Test
              </CardTitle>
              <CardDescription>
                5 multiple-choice questions generated from the skills detected in your resume.
              </CardDescription>
            </div>
            <Button onClick={generateMockTest} disabled={mockLoading} size="sm">
              {mockLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              {mockQuestions.length ? "New Mock Test" : "Generate Mock Test"}
            </Button>
          </CardHeader>
          <CardContent className="space-y-5">
            {mockQuestions.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border p-8 text-center space-y-3">
                <ClipboardCheck className="h-8 w-8 text-primary mx-auto" />
                <p className="text-sm font-medium">Test your resume skills under interview conditions</p>
                <p className="text-xs text-muted-foreground max-w-md mx-auto">
                  Click <span className="text-foreground font-medium">Generate Mock Test</span> to get 5 questions based on your CV skills.
                </p>
                <Button onClick={generateMockTest} disabled={mockLoading}>
                  {mockLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                  Generate Mock Test
                </Button>
              </div>
            ) : (
              <>
                {mockSubmitted && (
                  <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold">
                        Mock Test Score: {mockCorrectCount}/{mockQuestions.length} ({mockScorePct}%)
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Review explanations below for each skill tested.
                      </p>
                    </div>
                    <Badge variant={mockScorePct >= 60 ? "success" : "warning"}>
                      {mockScorePct >= 80 ? "Strong" : mockScorePct >= 60 ? "Good" : "Needs Review"}
                    </Badge>
                  </div>
                )}

                <div className="space-y-4">
                  {mockQuestions.map((q, qIdx) => {
                    const chosen = selectedAnswers[q.id];
                    return (
                      <div key={q.id} className="rounded-xl border border-border p-4 space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-sm font-medium">
                            {qIdx + 1}. {q.question}
                          </p>
                          <Badge variant="secondary" className="shrink-0 text-[10px]">
                            {q.skill}
                          </Badge>
                        </div>

                        <div className="grid gap-2">
                          {q.options.map((opt, optIdx) => {
                            const isSelected = chosen === optIdx;
                            const isCorrect = q.correctIndex === optIdx;
                            let style = "border-border hover:bg-muted/40";
                            if (mockSubmitted) {
                              if (isCorrect) style = "border-emerald-500 bg-emerald-500/10 text-emerald-500";
                              else if (isSelected) style = "border-red-500 bg-red-500/10 text-red-500";
                            } else if (isSelected) {
                              style = "border-primary bg-primary/10 text-primary";
                            }
                            return (
                              <button
                                key={optIdx}
                                type="button"
                                disabled={mockSubmitted}
                                onClick={() => setSelectedAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                                className={`text-left rounded-lg border px-3 py-2 text-xs transition-colors cursor-pointer disabled:cursor-default ${style}`}
                              >
                                {opt}
                              </button>
                            );
                          })}
                        </div>

                        {mockSubmitted && (
                          <p className="text-xs text-muted-foreground rounded-lg bg-muted/40 px-3 py-2">
                            <span className="font-medium text-foreground">Explanation:</span> {q.explanation}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>

                {!mockSubmitted && (
                  <Button
                    onClick={() => setMockSubmitted(true)}
                    disabled={Object.keys(selectedAnswers).length < mockQuestions.length}
                    className="w-full"
                  >
                    Submit Mock Test ({Object.keys(selectedAnswers).length}/{mockQuestions.length} answered)
                  </Button>
                )}
              </>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
