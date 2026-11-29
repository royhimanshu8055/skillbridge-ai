"use client";

import { useState, useRef, useEffect } from "react";
import { toast } from "sonner";
import {
  AudioWaveform,
  Bot,
  Loader2,
  Mic,
  MicOff,
  RotateCcw,
  Sparkles,
  User,
  Volume2,
  VolumeX,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface ChatMessage {
  role: "interviewer" | "candidate";
  content: string;
}

export default function ChotaDonAssistantPage() {
  const [language, setLanguage] = useState<"hi" | "en">("hi");
  const [loading, setLoading] = useState(false);
  const [started, setStarted] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isDemoMode, setIsDemoMode] = useState(false);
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

    const pickFemaleVoice = () => {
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
        if (hindiVoices.length > 0) {
          femaleVoiceRef.current = hindiVoices[0];
          return;
        }
        femaleVoiceRef.current = null;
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

    pickFemaleVoice();
    window.speechSynthesis.addEventListener("voiceschanged", pickFemaleVoice);
    return () => {
      window.speechSynthesis.removeEventListener("voiceschanged", pickFemaleVoice);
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

  function speakViaCloudAudio(text: string) {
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

    audio.onended = () => {
      clearSubtitleTimer();
      setAiSubtitle(text);
      setAiSpeaking(false);
      startThreeSecondGap();
    };

    audio.onerror = () => {
      clearSubtitleTimer();
      setAiSubtitle(text);
      setAiSpeaking(false);
      startThreeSecondGap();
    };

    audio.play().catch(() => {
      clearSubtitleTimer();
      setAiSubtitle(text);
      setAiSpeaking(false);
      startThreeSecondGap();
    });
  }

  function speakText(text: string) {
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
          startThreeSecondGap();
        }
      }, 180);
      return;
    }

    if (language === "hi" && !hasNativeHindiRef.current) {
      speakViaCloudAudio(text);
      return;
    }

    if (!("speechSynthesis" in window)) {
      speakViaCloudAudio(text);
      return;
    }

    setAiSubtitle("");
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = language === "hi" ? "hi-IN" : "en-US";
    if (femaleVoiceRef.current) {
      utterance.voice = femaleVoiceRef.current;
    }
    utterance.rate = 1.0;
    utterance.pitch = 1.08;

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
      }, 280);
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

    utterance.onend = () => {
      clearSubtitleTimer();
      setAiSubtitle(text);
      setAiSpeaking(false);
      startThreeSecondGap();
    };

    utterance.onerror = () => {
      clearSubtitleTimer();
      setAiSubtitle(text);
      setAiSpeaking(false);
      startThreeSecondGap();
    };

    window.speechSynthesis.speak(utterance);
  }

  async function sendSpokenMessage(spokenText: string) {
    const cleaned = spokenText.trim();
    if (cleaned.length < 2) return;

    const nextHistory: ChatMessage[] = [...messages, { role: "candidate", content: cleaned }];
    setMessages(nextHistory);
    setHumanSubtitle(cleaned);
    setLoading(true);

    try {
      const res = await fetch("/api/interview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "chat",
          history: nextHistory,
          language,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Chota Don could not respond");
        return;
      }
      setMessages((prev) => [...prev, { role: "interviewer", content: data.reply }]);
      speakText(data.reply);
    } finally {
      setLoading(false);
    }
  }

  function startMicListening() {
    if (typeof window === "undefined" || listening) return;
    clearGapTimer();
    stopAllAudio();

    const SpeechRec =
      (window as unknown as { SpeechRecognition?: new () => unknown; webkitSpeechRecognition?: new () => unknown })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => unknown }).webkitSpeechRecognition;

    if (!SpeechRec) {
      toast.error("Voice recognition requires Chrome or Edge.");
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
        sendSpokenMessage(latestTranscript);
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

  async function startChat() {
    clearGapTimer();
    clearSubtitleTimer();
    stopAllAudio();
    setLoading(true);
    setMessages([]);
    setAiSubtitle("");
    setHumanSubtitle("");

    try {
      const res = await fetch("/api/interview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "chat",
          history: [],
          language,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Could not start voice chat");
        return;
      }
      setStarted(true);
      setIsDemoMode(Boolean(data.isDemoMode));
      setMessages([{ role: "interviewer", content: data.reply }]);
      speakText(data.reply);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Chota Don AI — Live Voice Assistant</h1>
          <p className="text-sm text-muted-foreground">
            Talk naturally with Chota Don just like ChatGPT Voice Mode—ask any question in Hindi or English.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {started && (
            <Badge variant={isDemoMode ? "warning" : "success"}>
              {isDemoMode ? "Demo Mode" : "Live AI"}
            </Badge>
          )}
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value as "hi" | "en")}
            className="h-9 rounded-lg border border-border bg-background px-3 text-sm"
          >
            <option value="hi">Hindi (हिंदी)</option>
            <option value="en">English</option>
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
          <Button onClick={startChat} disabled={loading} size="sm">
            {started ? <RotateCcw className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
            {started ? "New Chat" : "Start Voice Chat"}
          </Button>
        </div>
      </div>

      <Card className="overflow-hidden">
        <CardHeader className="border-b border-border py-3.5">
          <CardTitle className="text-sm flex items-center gap-2">
            <Bot className="h-4 w-4 text-primary" />
            Chota Don
          </CardTitle>
        </CardHeader>

        <CardContent className="p-6 sm:p-10 flex flex-col items-center space-y-6">
          {/* Centered AI Icon */}
          <div className="flex flex-col items-center space-y-3 py-2">
            <div
              className={`relative flex h-32 w-32 items-center justify-center rounded-full border-2 transition-all duration-300 ${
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
                <Loader2 className="h-11 w-11 animate-spin text-primary" />
              ) : aiSpeaking ? (
                <AudioWaveform className="h-12 w-12 text-primary animate-pulse" />
              ) : (
                <Bot className="h-12 w-12 text-primary" />
              )}
            </div>
            <span className="text-sm font-semibold text-foreground">Chota Don</span>
            <span className="text-xs font-medium text-muted-foreground">
              {!started
                ? "Click 'Start Voice Chat' to begin talking"
                : loading
                  ? "Chota Don is thinking..."
                  : aiSpeaking
                    ? "Chota Don is speaking..."
                    : countdown !== null
                      ? `Listening in ${countdown}s...`
                      : listening
                        ? "Listening to you..."
                        : "Ready — tap the mic to speak"}
            </span>
          </div>

          {/* Live Word-by-Word Subtitles */}
          {started && (
            <div className="w-full space-y-3">
              <div className="rounded-xl border border-border bg-muted/30 p-4 space-y-1.5 min-h-[76px]">
                <div className="flex items-center gap-2 text-xs font-medium text-primary">
                  <Bot className="h-3.5 w-3.5" />
                  <span>Chota Don</span>
                </div>
                <p className="text-sm leading-relaxed text-foreground">
                  {aiSubtitle}
                </p>
              </div>

              <div className="rounded-xl border border-border bg-background p-4 space-y-1.5 min-h-[76px]">
                <div className="flex items-center gap-2 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                  <User className="h-3.5 w-3.5" />
                  <span>You</span>
                </div>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {humanSubtitle}
                </p>
              </div>
            </div>
          )}

          {/* Voice Mic Button */}
          {started ? (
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
          ) : (
            <Button type="button" size="lg" onClick={startChat} disabled={loading} className="rounded-full px-8">
              <Sparkles className="h-5 w-5" />
              Start Voice Chat with Chota Don
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
