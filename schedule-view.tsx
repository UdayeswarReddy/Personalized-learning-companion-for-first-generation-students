"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import {
  Sparkles,
  PenLine,
  Plus,
  Trash2,
  Bell,
  BellOff,
  Clock,
  X,
  Loader2,
} from "lucide-react"
import { cn } from "@/lib/utils"
import {
  sampleSchedule,
  DAYS,
  HOURS,
  categoryColors,
  categoryDotColors,
  type ScheduleBlock,
} from "@/lib/store"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"

function timeToMinutes(time: string) {
  const [h, m] = time.split(":").map(Number)
  return h * 60 + m
}

function NotificationToast({
  block,
  onDismiss,
}: {
  block: ScheduleBlock
  onDismiss: () => void
}) {
  return (
    <div className="fixed right-4 top-4 z-50 animate-in slide-in-from-top-2 fade-in duration-300">
      <div className="flex items-start gap-3 rounded-xl border border-primary/30 bg-card p-4 shadow-lg shadow-primary/10">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/20">
          <Bell className="h-5 w-5 text-primary" />
        </div>
        <div className="flex-1">
          <p className="text-sm font-semibold text-foreground">
            Time for: {block.title}
          </p>
          <p className="text-xs text-muted-foreground">
            {block.startTime} - {block.endTime} | {block.category}
          </p>
        </div>
        <button
          onClick={onDismiss}
          className="text-muted-foreground hover:text-foreground"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}

export function ScheduleView() {
  const [mode, setMode] = useState<"ai" | "manual">("manual")
  const [schedule, setSchedule] = useState<ScheduleBlock[]>(sampleSchedule)
  const [selectedDay, setSelectedDay] = useState("Monday")
  const [notificationsEnabled, setNotificationsEnabled] = useState(true)
  const [activeNotification, setActiveNotification] =
    useState<ScheduleBlock | null>(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const [showAddForm, setShowAddForm] = useState(false)
  const [newBlock, setNewBlock] = useState({
    title: "",
    startTime: "09:00",
    endTime: "10:00",
    category: "Frontend",
  })
  const notificationTimerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const dayBlocks = schedule
    .filter((b) => b.day === selectedDay)
    .sort((a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime))

  // Push notification checker
  useEffect(() => {
    if (!notificationsEnabled) {
      if (notificationTimerRef.current) {
        clearInterval(notificationTimerRef.current)
      }
      return
    }

    notificationTimerRef.current = setInterval(() => {
      const now = new Date()
      const currentDay = DAYS[now.getDay() === 0 ? 6 : now.getDay() - 1]
      const currentTime = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`

      const upcoming = schedule.find(
        (b) =>
          b.day === currentDay &&
          b.startTime === currentTime &&
          !b.notified
      )

      if (upcoming) {
        setActiveNotification(upcoming)
        setSchedule((prev) =>
          prev.map((b) =>
            b.id === upcoming.id ? { ...b, notified: true } : b
          )
        )
        setTimeout(() => setActiveNotification(null), 8000)
      }
    }, 30000)

    return () => {
      if (notificationTimerRef.current) {
        clearInterval(notificationTimerRef.current)
      }
    }
  }, [notificationsEnabled, schedule])

  const handleAIGenerate = useCallback(() => {
    setIsGenerating(true)
    // Simulate AI generation
    setTimeout(() => {
      const aiSchedule: ScheduleBlock[] = [
        { id: "ai1", title: "React Deep Dive - Components", day: "Monday", startTime: "08:00", endTime: "09:30", category: "Frontend", nodeId: "react-basics" },
        { id: "ai2", title: "Node.js REST APIs", day: "Monday", startTime: "10:00", endTime: "11:30", category: "Backend", nodeId: "node-basics" },
        { id: "ai3", title: "Practice: Build a Todo App", day: "Monday", startTime: "14:00", endTime: "16:00", category: "Frontend", nodeId: "react-basics" },
        { id: "ai4", title: "React Hooks Mastery", day: "Tuesday", startTime: "08:00", endTime: "09:30", category: "Frontend", nodeId: "react-basics" },
        { id: "ai5", title: "Express Middleware Patterns", day: "Tuesday", startTime: "10:00", endTime: "11:00", category: "Backend", nodeId: "node-basics" },
        { id: "ai6", title: "State Management (Context)", day: "Wednesday", startTime: "08:00", endTime: "09:30", category: "Frontend", nodeId: "react-basics" },
        { id: "ai7", title: "Database Fundamentals Prep", day: "Wednesday", startTime: "10:00", endTime: "11:30", category: "Backend", nodeId: "node-basics" },
        { id: "ai8", title: "React Router & Navigation", day: "Thursday", startTime: "09:00", endTime: "10:30", category: "Frontend", nodeId: "react-basics" },
        { id: "ai9", title: "Error Handling in Express", day: "Thursday", startTime: "14:00", endTime: "15:00", category: "Backend", nodeId: "node-basics" },
        { id: "ai10", title: "Weekly Project & Review", day: "Friday", startTime: "09:00", endTime: "12:00", category: "Review" },
        { id: "ai11", title: "Quiz Preparation", day: "Saturday", startTime: "10:00", endTime: "11:30", category: "Review" },
      ]
      setSchedule(aiSchedule)
      setIsGenerating(false)
    }, 2500)
  }, [])

  const handleAddBlock = useCallback(() => {
    if (!newBlock.title.trim()) return
    const block: ScheduleBlock = {
      id: `manual-${Date.now()}`,
      title: newBlock.title,
      day: selectedDay,
      startTime: newBlock.startTime,
      endTime: newBlock.endTime,
      category: newBlock.category,
    }
    setSchedule((prev) => [...prev, block])
    setNewBlock({ title: "", startTime: "09:00", endTime: "10:00", category: "Frontend" })
    setShowAddForm(false)
  }, [newBlock, selectedDay])

  const handleDeleteBlock = useCallback((id: string) => {
    setSchedule((prev) => prev.filter((b) => b.id !== id))
  }, [])

  const triggerDemoNotification = useCallback(() => {
    if (dayBlocks.length > 0) {
      setActiveNotification(dayBlocks[0])
      setTimeout(() => setActiveNotification(null), 5000)
    }
  }, [dayBlocks])

  return (
    <div className="mx-auto max-w-4xl">
      {/* Notification toast */}
      {activeNotification && (
        <NotificationToast
          block={activeNotification}
          onDismiss={() => setActiveNotification(null)}
        />
      )}

      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          Smart Schedule
        </h1>
        <p className="mt-1 text-muted-foreground">
          Plan your study sessions with AI or build them yourself
        </p>
      </div>

      {/* Mode toggle + Notification control */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        {/* AI / Manual toggle */}
        <div className="flex items-center rounded-xl border border-border bg-card p-1">
          <button
            onClick={() => setMode("ai")}
            className={cn(
              "flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-all",
              mode === "ai"
                ? "bg-primary text-primary-foreground shadow-md"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Sparkles className="h-4 w-4" />
            AI Mode
          </button>
          <button
            onClick={() => setMode("manual")}
            className={cn(
              "flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-all",
              mode === "manual"
                ? "bg-primary text-primary-foreground shadow-md"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <PenLine className="h-4 w-4" />
            Manual Mode
          </button>
        </div>

        {/* Notification controls */}
        <div className="flex items-center gap-4">
          <button
            onClick={triggerDemoNotification}
            className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <Bell className="h-3.5 w-3.5" />
            Test Notification
          </button>
          <div className="flex items-center gap-2">
            {notificationsEnabled ? (
              <Bell className="h-4 w-4 text-primary" />
            ) : (
              <BellOff className="h-4 w-4 text-muted-foreground" />
            )}
            <Switch
              checked={notificationsEnabled}
              onCheckedChange={setNotificationsEnabled}
            />
            <span className="text-xs text-muted-foreground">Alerts</span>
          </div>
        </div>
      </div>

      {/* AI Mode content */}
      {mode === "ai" && (
        <div className="mb-6 rounded-2xl border border-primary/20 bg-primary/5 p-6">
          <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="font-semibold text-foreground">
                AI-Powered Timetable
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Generate an optimized weekly schedule based on your roadmap
                progress and available time.
              </p>
            </div>
            <button
              onClick={handleAIGenerate}
              disabled={isGenerating}
              className="flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-all hover:bg-primary/80 disabled:opacity-50"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Generate Schedule
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Day selector */}
      <div className="mb-6 flex gap-1 overflow-x-auto rounded-xl border border-border bg-card p-1">
        {DAYS.map((day) => {
          const dayCount = schedule.filter((b) => b.day === day).length
          return (
            <button
              key={day}
              onClick={() => setSelectedDay(day)}
              className={cn(
                "flex flex-1 flex-col items-center gap-0.5 rounded-lg px-2 py-2.5 text-xs font-medium transition-all min-w-[60px]",
                selectedDay === day
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <span>{day.slice(0, 3)}</span>
              {dayCount > 0 && (
                <span
                  className={cn(
                    "h-1.5 w-1.5 rounded-full",
                    selectedDay === day ? "bg-primary-foreground" : "bg-primary"
                  )}
                />
              )}
            </button>
          )
        })}
      </div>

      {/* Schedule blocks */}
      <div className="space-y-3">
        {dayBlocks.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border py-16">
            <Clock className="mb-3 h-10 w-10 text-muted-foreground/40" />
            <p className="text-sm text-muted-foreground">
              No sessions scheduled for {selectedDay}
            </p>
            {mode === "manual" && (
              <button
                onClick={() => setShowAddForm(true)}
                className="mt-3 flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
              >
                <Plus className="h-4 w-4" />
                Add a study block
              </button>
            )}
          </div>
        ) : (
          dayBlocks.map((block) => (
            <div
              key={block.id}
              className="group relative flex items-stretch gap-4 rounded-2xl border border-border bg-card p-4 transition-all hover:border-primary/30"
            >
              {/* Time column */}
              <div className="flex w-20 shrink-0 flex-col items-center justify-center rounded-xl bg-secondary py-2">
                <span className="text-sm font-bold text-foreground">
                  {block.startTime}
                </span>
                <span className="text-[10px] text-muted-foreground">to</span>
                <span className="text-sm font-bold text-foreground">
                  {block.endTime}
                </span>
              </div>

              {/* Content */}
              <div className="flex flex-1 flex-col justify-center gap-1">
                <h4 className="font-semibold text-foreground">{block.title}</h4>
                <div className="flex items-center gap-2">
                  <Badge
                    className={cn(
                      "text-xs border-0",
                      categoryColors[block.category] || "bg-secondary text-secondary-foreground"
                    )}
                  >
                    {block.category}
                  </Badge>
                  {block.nodeId && (
                    <span className="text-xs text-muted-foreground">
                      Roadmap linked
                    </span>
                  )}
                </div>
              </div>

              {/* Delete button */}
              {mode === "manual" && (
                <button
                  onClick={() => handleDeleteBlock(block.id)}
                  className="absolute right-3 top-3 hidden rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive group-hover:block"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
          ))
        )}
      </div>

      {/* Add block (Manual mode) */}
      {mode === "manual" && !showAddForm && dayBlocks.length > 0 && (
        <button
          onClick={() => setShowAddForm(true)}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-border py-4 text-sm font-medium text-muted-foreground transition-all hover:border-primary/30 hover:text-primary"
        >
          <Plus className="h-4 w-4" />
          Add Study Block
        </button>
      )}

      {/* Add form */}
      {showAddForm && mode === "manual" && (
        <div className="mt-4 rounded-2xl border border-primary/20 bg-card p-5">
          <h4 className="mb-4 font-semibold text-foreground">New Study Block</h4>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-muted-foreground">
                Title
              </label>
              <input
                type="text"
                value={newBlock.title}
                onChange={(e) =>
                  setNewBlock({ ...newBlock, title: e.target.value })
                }
                className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                placeholder="e.g. React Hooks Deep Dive"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">
                Start Time
              </label>
              <select
                value={newBlock.startTime}
                onChange={(e) =>
                  setNewBlock({ ...newBlock, startTime: e.target.value })
                }
                className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              >
                {HOURS.map((h) => (
                  <option key={h} value={h}>
                    {h}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">
                End Time
              </label>
              <select
                value={newBlock.endTime}
                onChange={(e) =>
                  setNewBlock({ ...newBlock, endTime: e.target.value })
                }
                className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              >
                {HOURS.map((h) => (
                  <option key={h} value={h}>
                    {h}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">
                Category
              </label>
              <select
                value={newBlock.category}
                onChange={(e) =>
                  setNewBlock({ ...newBlock, category: e.target.value })
                }
                className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              >
                {["Frontend", "Backend", "DevOps", "Review"].map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="mt-4 flex gap-3">
            <button
              onClick={handleAddBlock}
              className="rounded-lg bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/80"
            >
              Add Block
            </button>
            <button
              onClick={() => setShowAddForm(false)}
              className="rounded-lg border border-border px-5 py-2 text-sm font-medium text-muted-foreground hover:text-foreground"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
