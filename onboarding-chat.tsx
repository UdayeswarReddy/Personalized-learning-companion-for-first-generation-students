"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import {
  Bot,
  User,
  Send,
  Sparkles,
  ArrowRight,
  BookOpen,
  Clock,
  Target,
  Brain,
  Rocket,
  CheckCircle2,
  ChevronRight,
} from "lucide-react"
import { cn } from "@/lib/utils"

export interface OnboardingAnswers {
  problem: string
  field: string
  hours: string
  goal: string
}

interface Message {
  id: number
  role: "bot" | "user"
  text: string
}

const FIELD_OPTIONS = [
  { label: "Web Development", icon: "code" },
  { label: "Data Science & AI", icon: "brain" },
  { label: "Mobile Development", icon: "phone" },
  { label: "Cybersecurity", icon: "shield" },
  { label: "Cloud & DevOps", icon: "cloud" },
  { label: "UI/UX Design", icon: "palette" },
]

const HOUR_OPTIONS = [
  { label: "1-2 hours/day", desc: "Casual pace" },
  { label: "3-4 hours/day", desc: "Steady learner" },
  { label: "5-6 hours/day", desc: "Dedicated grind" },
  { label: "7+ hours/day", desc: "Full-time focus" },
]

const GOAL_OPTIONS = [
  { label: "Get a job / switch careers", icon: Target },
  { label: "Build my own project", icon: Rocket },
  { label: "Improve existing skills", icon: Brain },
  { label: "Academic / exam prep", icon: BookOpen },
]

const STEPS = [
  { label: "Challenge", icon: Brain },
  { label: "Field", icon: BookOpen },
  { label: "Commitment", icon: Clock },
  { label: "Goal", icon: Target },
]

const BOT_QUESTIONS = [
  "Hey there! I'm your AI Study Companion. Before we get started, I'd love to learn a little about you so I can tailor your learning roadmap.\n\nWhat's the biggest challenge you're facing in your studies right now?",
  "Got it! That really helps me understand where you're coming from. Now, which field are you most interested in studying?",
  "Great choice! How many hours per day can you realistically dedicate to learning?",
  "Almost done! What's your main goal with this learning journey?",
]

export function OnboardingChat({
  onComplete,
}: {
  onComplete: (answers: OnboardingAnswers) => void
}) {
  const [messages, setMessages] = useState<Message[]>([])
  const [step, setStep] = useState(0)
  const [inputValue, setInputValue] = useState("")
  const [isTyping, setIsTyping] = useState(false)
  const [answers, setAnswers] = useState<Partial<OnboardingAnswers>>({})
  const [showOptions, setShowOptions] = useState(false)
  const [showFinalSummary, setShowFinalSummary] = useState(false)
  const [summaryReady, setSummaryReady] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const idRef = useRef(0)

  const nextId = () => {
    idRef.current += 1
    return idRef.current
  }

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages, isTyping])

  useEffect(() => {
    setIsTyping(true)
    const t = setTimeout(() => {
      setMessages([{ id: nextId(), role: "bot", text: BOT_QUESTIONS[0] }])
      setIsTyping(false)
      setShowOptions(false)
      setTimeout(() => inputRef.current?.focus(), 100)
    }, 1200)
    return () => clearTimeout(t)
  }, [])

  const addBotMessage = useCallback((text: string) => {
    setIsTyping(true)
    setShowOptions(false)
    setTimeout(() => {
      setMessages((prev) => [...prev, { id: nextId(), role: "bot", text }])
      setIsTyping(false)
      setShowOptions(true)
    }, 800 + Math.random() * 600)
  }, [])

  const handleUserReply = useCallback((text: string) => {
    const userMsg: Message = { id: nextId(), role: "user", text }
    setMessages((prev) => [...prev, userMsg])
    setInputValue("")
    setShowOptions(false)

    const nextStep = step + 1
    const newAnswers = { ...answers }

    if (step === 0) newAnswers.problem = text
    if (step === 1) newAnswers.field = text
    if (step === 2) newAnswers.hours = text
    if (step === 3) newAnswers.goal = text

    setAnswers(newAnswers)
    setStep(nextStep)

    if (nextStep < BOT_QUESTIONS.length) {
      addBotMessage(BOT_QUESTIONS[nextStep])
    } else {
      setIsTyping(true)
      setShowOptions(false)
      setTimeout(() => {
        setMessages((prev) => [
          ...prev,
          {
            id: nextId(),
            role: "bot",
            text: `Awesome! I've got everything I need. Let me build your personalized learning path...`,
          },
        ])
        setIsTyping(false)
        setShowFinalSummary(true)
        setTimeout(() => setSummaryReady(true), 800)
      }, 1000)
    }
  }, [step, answers, addBotMessage])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!inputValue.trim()) return
    handleUserReply(inputValue.trim())
  }

  const finalAnswers = answers as OnboardingAnswers

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-background p-4">
      {/* Animated background grid */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-primary/5 via-transparent to-transparent" />
        <svg className="absolute inset-0 h-full w-full opacity-[0.03]" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="grid" width="60" height="60" patternUnits="userSpaceOnUse">
              <path d="M 60 0 L 0 0 0 60" fill="none" stroke="currentColor" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
      </div>

      {/* Step path indicator */}
      <div className="relative z-10 mb-6 flex items-center gap-2">
        {STEPS.map((s, i) => {
          const StepIcon = s.icon
          const done = i < step
          const active = i === step && step < 4
          return (
            <div key={s.label} className="flex items-center gap-2">
              <div
                className={cn(
                  "flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium transition-all duration-500",
                  done
                    ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20"
                    : active
                      ? "border border-primary/50 bg-primary/10 text-primary"
                      : "border border-border bg-card text-muted-foreground"
                )}
              >
                {done ? (
                  <CheckCircle2 className="h-3.5 w-3.5" />
                ) : (
                  <StepIcon className="h-3.5 w-3.5" />
                )}
                <span className="hidden sm:inline">{s.label}</span>
              </div>
              {i < STEPS.length - 1 && (
                <div
                  className={cn(
                    "h-px w-6 transition-all duration-500",
                    i < step ? "bg-primary" : "bg-border"
                  )}
                />
              )}
            </div>
          )
        })}
      </div>

      {/* Main chat card */}
      <div className="relative z-10 flex w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-2xl shadow-primary/5">
        {/* Header */}
        <div className="flex items-center gap-3 border-b border-border bg-secondary/30 px-6 py-4">
          <div className="relative">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary shadow-lg shadow-primary/30">
              <Bot className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-card bg-chart-1" />
          </div>
          <div>
            <p className="text-sm font-semibold text-card-foreground">Study Companion AI</p>
            <p className="text-xs text-muted-foreground">
              {step < 4
                ? `Step ${step + 1} of 4 - ${STEPS[Math.min(step, 3)].label}`
                : "Building your path..."}
            </p>
          </div>
          <div className="ml-auto flex items-center gap-1.5">
            <Sparkles className="h-4 w-4 text-primary animate-pulse" />
            <span className="text-xs font-medium text-primary">AI Powered</span>
          </div>
        </div>

        {/* Chat area */}
        <div ref={scrollRef} className="flex min-h-[360px] max-h-[420px] flex-col gap-4 overflow-y-auto p-6">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={cn(
                "flex gap-3 animate-in slide-in-from-bottom-3 duration-400",
                msg.role === "user" && "flex-row-reverse"
              )}
            >
              <div
                className={cn(
                  "flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
                  msg.role === "bot"
                    ? "bg-primary shadow-md shadow-primary/20"
                    : "bg-secondary"
                )}
              >
                {msg.role === "bot" ? (
                  <Bot className="h-4 w-4 text-primary-foreground" />
                ) : (
                  <User className="h-4 w-4 text-secondary-foreground" />
                )}
              </div>
              <div
                className={cn(
                  "max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line",
                  msg.role === "bot"
                    ? "rounded-tl-sm bg-secondary text-secondary-foreground"
                    : "rounded-tr-sm bg-primary text-primary-foreground"
                )}
              >
                {msg.text}
              </div>
            </div>
          ))}

          {isTyping && (
            <div className="flex gap-3 animate-in fade-in duration-200">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary shadow-md shadow-primary/20">
                <Bot className="h-4 w-4 text-primary-foreground" />
              </div>
              <div className="flex items-center gap-1.5 rounded-2xl rounded-tl-sm bg-secondary px-4 py-3">
                <span className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground/60 [animation-delay:0ms]" />
                <span className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground/60 [animation-delay:150ms]" />
                <span className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground/60 [animation-delay:300ms]" />
              </div>
            </div>
          )}
        </div>

        {/* Quick-pick options for each step */}
        {showOptions && !isTyping && step === 1 && (
          <div className="border-t border-border/50 bg-secondary/20 px-6 py-4 animate-in fade-in slide-in-from-bottom-3 duration-400">
            <p className="mb-2.5 text-xs font-medium text-muted-foreground">Pick your field or type your own:</p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {FIELD_OPTIONS.map((opt) => (
                <button
                  key={opt.label}
                  onClick={() => handleUserReply(opt.label)}
                  className="group flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-2.5 text-left text-xs font-medium text-secondary-foreground transition-all hover:border-primary hover:bg-primary/5 hover:text-primary hover:shadow-md hover:shadow-primary/10"
                >
                  <BookOpen className="h-3.5 w-3.5 shrink-0 text-muted-foreground group-hover:text-primary" />
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {showOptions && !isTyping && step === 2 && (
          <div className="border-t border-border/50 bg-secondary/20 px-6 py-4 animate-in fade-in slide-in-from-bottom-3 duration-400">
            <p className="mb-2.5 text-xs font-medium text-muted-foreground">Select your daily commitment:</p>
            <div className="grid grid-cols-2 gap-2">
              {HOUR_OPTIONS.map((opt) => (
                <button
                  key={opt.label}
                  onClick={() => handleUserReply(opt.label)}
                  className="group flex flex-col items-start rounded-xl border border-border bg-card px-3 py-3 text-left transition-all hover:border-primary hover:bg-primary/5 hover:shadow-md hover:shadow-primary/10"
                >
                  <span className="text-xs font-semibold text-secondary-foreground group-hover:text-primary">{opt.label}</span>
                  <span className="text-[10px] text-muted-foreground">{opt.desc}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {showOptions && !isTyping && step === 3 && (
          <div className="border-t border-border/50 bg-secondary/20 px-6 py-4 animate-in fade-in slide-in-from-bottom-3 duration-400">
            <p className="mb-2.5 text-xs font-medium text-muted-foreground">What drives you?</p>
            <div className="grid grid-cols-2 gap-2">
              {GOAL_OPTIONS.map((opt) => {
                const GoalIcon = opt.icon
                return (
                  <button
                    key={opt.label}
                    onClick={() => handleUserReply(opt.label)}
                    className="group flex items-center gap-2.5 rounded-xl border border-border bg-card px-3 py-3 text-left text-xs font-medium text-secondary-foreground transition-all hover:border-primary hover:bg-primary/5 hover:text-primary hover:shadow-md hover:shadow-primary/10"
                  >
                    <GoalIcon className="h-4 w-4 shrink-0 text-muted-foreground group-hover:text-primary" />
                    {opt.label}
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {/* Summary card before entering app */}
        {showFinalSummary && (
          <div className="border-t border-border/50 bg-secondary/20 p-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="rounded-2xl border border-primary/20 bg-primary/5 p-5">
              <div className="mb-4 flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-primary" />
                <h3 className="text-sm font-bold text-foreground">Your Learning Profile</h3>
              </div>
              <div className="mb-5 grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-card p-3">
                  <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">Challenge</p>
                  <p className="mt-1 text-xs font-semibold text-foreground leading-snug">{finalAnswers.problem}</p>
                </div>
                <div className="rounded-xl bg-card p-3">
                  <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">Field</p>
                  <p className="mt-1 text-xs font-semibold text-primary leading-snug">{finalAnswers.field}</p>
                </div>
                <div className="rounded-xl bg-card p-3">
                  <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">Commitment</p>
                  <p className="mt-1 text-xs font-semibold text-foreground leading-snug">{finalAnswers.hours}</p>
                </div>
                <div className="rounded-xl bg-card p-3">
                  <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">Goal</p>
                  <p className="mt-1 text-xs font-semibold text-foreground leading-snug">{finalAnswers.goal}</p>
                </div>
              </div>
              <button
                onClick={() => onComplete(finalAnswers)}
                disabled={!summaryReady}
                className={cn(
                  "flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold transition-all duration-500",
                  summaryReady
                    ? "bg-primary text-primary-foreground shadow-lg shadow-primary/30 hover:shadow-xl hover:shadow-primary/40 hover:scale-[1.02]"
                    : "bg-muted text-muted-foreground"
                )}
              >
                {summaryReady ? (
                  <>
                    Enter Dashboard
                    <ChevronRight className="h-4 w-4" />
                  </>
                ) : (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-muted-foreground border-t-transparent" />
                    Preparing...
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* Input bar */}
        {!showFinalSummary && (
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-3 border-t border-border bg-secondary/30 px-4 py-3"
          >
            <input
              ref={inputRef}
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder={
                step === 0
                  ? "Type your challenge here..."
                  : step < BOT_QUESTIONS.length
                    ? "Type or pick an option above..."
                    : "Setting up your dashboard..."
              }
              disabled={isTyping || step >= BOT_QUESTIONS.length}
              className="flex-1 rounded-xl border border-border bg-input px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary disabled:cursor-not-allowed disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={!inputValue.trim() || isTyping || step >= BOT_QUESTIONS.length}
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground transition-all hover:bg-primary/90 hover:shadow-lg hover:shadow-primary/30 disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none"
            >
              {step >= BOT_QUESTIONS.length ? (
                <ArrowRight className="h-4 w-4" />
              ) : (
                <Send className="h-4 w-4" />
              )}
            </button>
          </form>
        )}
      </div>

      {/* Bottom text */}
      <p className="relative z-10 mt-4 text-center text-xs text-muted-foreground/50">
        Your responses help us personalize your learning experience
      </p>
    </div>
  )
}
