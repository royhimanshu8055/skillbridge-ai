"use client";

import { useState, useRef, useEffect } from "react";
import { toast } from "sonner";
import {
  AlertTriangle,
  AudioWaveform,
  Bot,
  Briefcase,
  CheckCircle2,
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
  technicalScore: number;
  communicationScore: number;
  confidenceScore: number;
  summary: string;
  strengths: string[];
  improvements: string[];
}

const ROLES = [
  "Full Stack Engineer",
  "Backend Engineer",
  "Frontend Engineer",
  "AI / ML Engineer",
  "Data Engineer",
  "DevOps / Cloud Engineer",
];

const MODES = [
  { value: "TECHNICAL", label: "Technical" },
  { value: "BEHAVIORAL", label: "Behavioral" },
  { value: "SYSTEM_DESIGN", label: "System Design" },
] as const;

const DIFFICULTIES = ["Easy", "Medium", "Hard"] as const;

export default function InterviewPracticePage() {
  const [roleTitle, setRoleTitle] = useState("Full Stack Engineer");
  const [mode, setMode] = useState<(typeof MODES)[number]["value"]>("TECHNICAL");
  const [difficulty, setDifficulty] = useState<(typeof DIFFICULTIES)[number]>("Medium");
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

  const recognitionRef = useRef<{ stop: () => void } | null>(null);
  const femaleVoiceRef = useRef<SpeechSynthesisVoice | null>(null);
  const hasNativeHindiRef = useRef<boolean>(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const gapTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const subtitleTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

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
          difficulty,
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
          difficulty,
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

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">AI Interview Practice</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Simulate real technical, behavioral, and system design interviews with live voice or text and instant scoring.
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
          {started && !finalReport && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={loading || messages.length < 2}
              onClick={() => sendTurn("", true)}
            >
              <Flag className="h-4 w-4 text-amber-500" />
              End &amp; Evaluate
            </Button>
          )}
          <Button onClick={startInterview} disabled={loading} size="sm">
            {started ? <RotateCcw className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
            {started ? "New Session" : "Start Interview"}
          </Button>
        </div>
      </div>

      {/* Session Configuration */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm flex items-center gap-2">
            <Briefcase className="h-4 w-4 text-primary" />
            Interview Setup
          </CardTitle>
          <CardDescription>Choose your target role, round type, and difficulty level.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-3">
          <div className="space-y-1">
            <label className="text-xs font-medium text-muted-foreground">Target Role</label>
            <select
              value={roleTitle}
              disabled={started && !finalReport}
              onChange={(e) => setRoleTitle(e.target.value)}
              className="flex h-9 w-full rounded-lg border border-border bg-background px-3 text-sm disabled:opacity-60"
            >
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-muted-foreground">Interview Round</label>
            <select
              value={mode}
              disabled={started && !finalReport}
              onChange={(e) => setMode(e.target.value as (typeof MODES)[number]["value"])}
              className="flex h-9 w-full rounded-lg border border-border bg-background px-3 text-sm disabled:opacity-60"
            >
              {MODES.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-muted-foreground">Difficulty</label>
            <select
              value={difficulty}
              disabled={started && !finalReport}
              onChange={(e) => setDifficulty(e.target.value as (typeof DIFFICULTIES)[number])}
              className="flex h-9 w-full rounded-lg border border-border bg-background px-3 text-sm disabled:opacity-60"
            >
              {DIFFICULTIES.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
        </CardContent>
      </Card>

      {/* Final Evaluation Report */}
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
                { label: "Technical Accuracy", value: finalReport.technicalScore },
                { label: "Communication", value: finalReport.communicationScore },
                { label: "Confidence", value: finalReport.confidenceScore },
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

      {/* Live Interview Studio */}
      <Card className="overflow-hidden">
        <CardHeader className="border-b border-border py-3.5 flex-row items-center justify-between">
          <CardTitle className="text-sm flex items-center gap-2">
            <Bot className="h-4 w-4 text-primary" />
            AI Technical Interviewer
          </CardTitle>
          {started && (
            <Badge variant="secondary" className="text-xs">
              {roleTitle} • {difficulty}
            </Badge>
          )}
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
            <span className="text-xs font-medium text-muted-foreground">
              {!started
                ? "Configure your round above and click Start Mock Interview"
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
              Start Mock Interview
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
    </div>
  );
}
