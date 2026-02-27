"use client"

import { useState, useCallback } from "react"
import {
  Lock,
  PlayCircle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  MapPin,
  Flag,
  Car,
} from "lucide-react"
import { cn } from "@/lib/utils"
import type { RoadmapNode, NodeStatus } from "@/lib/store"
import { sampleRoadmapNodes } from "@/lib/store"
import { Badge } from "@/components/ui/badge"

function StatusIcon({ status }: { status: NodeStatus }) {
  switch (status) {
    case "completed":
      return <CheckCircle2 className="h-5 w-5 text-[var(--node-complete)]" />
    case "in-progress":
      return <PlayCircle className="h-5 w-5 text-[var(--node-active)]" />
    case "locked":
      return <Lock className="h-4 w-4 text-muted-foreground" />
  }
}

function NodeCard({
  node,
  isExpanded,
  onToggle,
  onStatusChange,
}: {
  node: RoadmapNode
  isExpanded: boolean
  onToggle: () => void
  onStatusChange: (id: string, status: NodeStatus) => void
}) {
  const statusStyles: Record<NodeStatus, string> = {
    completed: "border-[var(--node-complete)]/40 bg-[var(--node-complete)]/5",
    "in-progress": "border-[var(--node-active)]/40 bg-[var(--node-active)]/5",
    locked: "border-border bg-card/50 opacity-60",
  }

  return (
    <div
      className={cn(
        "relative rounded-2xl border-2 p-4 transition-all duration-300 cursor-pointer",
        statusStyles[node.status],
        node.status !== "locked" && "hover:scale-[1.02]"
      )}
      onClick={onToggle}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div
            className={cn(
              "mt-0.5 flex h-10 w-10 items-center justify-center rounded-full border-2",
              node.status === "completed" && "border-[var(--node-complete)] bg-[var(--node-complete)]/20",
              node.status === "in-progress" && "border-[var(--node-active)] bg-[var(--node-active)]/20",
              node.status === "locked" && "border-muted bg-muted"
            )}
          >
            <StatusIcon status={node.status} />
          </div>
          <div>
            <h3 className="font-semibold text-foreground">{node.title}</h3>
            <div className="mt-1 flex items-center gap-2">
              <Badge
                variant="outline"
                className={cn(
                  "text-xs",
                  node.category === "Frontend" && "border-primary/30 text-primary",
                  node.category === "Backend" && "border-accent/30 text-accent",
                  node.category === "DevOps" && "border-chart-3/30 text-chart-3"
                )}
              >
                {node.category}
              </Badge>
              <span className="text-xs text-muted-foreground">{node.duration}</span>
            </div>
          </div>
        </div>
        {node.status !== "locked" && (
          isExpanded ? (
            <ChevronUp className="h-4 w-4 text-muted-foreground" />
          ) : (
            <ChevronDown className="h-4 w-4 text-muted-foreground" />
          )
        )}
      </div>

      {isExpanded && node.status !== "locked" && (
        <div className="mt-4 space-y-3 border-t border-border/50 pt-4">
          <p className="text-sm text-muted-foreground leading-relaxed">
            {node.description}
          </p>
          {node.status === "in-progress" && (
            <button
              onClick={(e) => {
                e.stopPropagation()
                onStatusChange(node.id, "completed")
              }}
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/80"
            >
              <CheckCircle2 className="h-4 w-4" />
              Mark Complete
            </button>
          )}
          {node.status === "completed" && (
            <span className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--node-complete)]">
              <CheckCircle2 className="h-4 w-4" />
              Completed
            </span>
          )}
        </div>
      )}
    </div>
  )
}

export function RoadmapView() {
  const [nodes, setNodes] = useState<RoadmapNode[]>(sampleRoadmapNodes)
  const [expandedNode, setExpandedNode] = useState<string | null>(null)

  const handleStatusChange = useCallback(
    (id: string, newStatus: NodeStatus) => {
      setNodes((prev) => {
        const updated = prev.map((n) => (n.id === id ? { ...n, status: newStatus } : n))
        if (newStatus === "completed") {
          const completed = updated.find((n) => n.id === id)
          if (completed) {
            completed.children.forEach((childId) => {
              const child = updated.find((n) => n.id === childId)
              if (child && child.status === "locked") {
                const allParentsComplete = updated
                  .filter((n) => n.children.includes(childId))
                  .every((p) => p.id === id || p.status === "completed")
                if (allParentsComplete) {
                  child.status = "in-progress"
                }
              }
            })
          }
        }
        return [...updated]
      })
    },
    []
  )

  const completedCount = nodes.filter((n) => n.status === "completed").length
  const inProgressCount = nodes.filter((n) => n.status === "in-progress").length
  const progressPercent = Math.round((completedCount / nodes.length) * 100)

  // Find the index of the "car" (first in-progress node)
  const firstInProgressIdx = nodes.findIndex((n) => n.status === "in-progress")

  return (
    <div className="mx-auto max-w-3xl">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          Learning Roadmap
        </h1>
        <p className="mt-1 text-muted-foreground">
          Full-Stack Web Development Path
        </p>
        <div className="mt-4 flex items-center gap-4">
          <div className="flex-1 rounded-full bg-secondary h-3 overflow-hidden">
            <div
              className="h-full rounded-full bg-primary transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <span className="text-sm font-bold text-primary">{progressPercent}%</span>
        </div>
        <div className="mt-2 flex gap-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-[var(--node-complete)]" />
            {completedCount} completed
          </span>
          <span className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-[var(--node-active)]" />
            {inProgressCount} in progress
          </span>
          <span className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-[var(--node-locked)]" />
            {nodes.length - completedCount - inProgressCount} locked
          </span>
        </div>
      </div>

      {/* Road Visualization */}
      <div className="relative">
        {/* The winding road SVG background */}
        <svg
          className="absolute left-[38px] top-0 h-full w-[4px] lg:left-[39px]"
          viewBox="0 0 4 1000"
          preserveAspectRatio="none"
          style={{ height: "100%" }}
        >
          <line
            x1="2"
            y1="0"
            x2="2"
            y2="1000"
            stroke="var(--road)"
            strokeWidth="4"
          />
          <line
            x1="2"
            y1="0"
            x2="2"
            y2="1000"
            stroke="var(--road-line)"
            strokeWidth="2"
            strokeDasharray="10 10"
            className="animate-road-dash"
          />
        </svg>

        {/* START marker */}
        <div className="relative mb-6 flex items-center gap-4 pl-2">
          <div className="z-10 flex h-[76px] w-[76px] items-center justify-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-primary bg-primary/20 animate-pulse-glow">
              <Flag className="h-5 w-5 text-primary" />
            </div>
          </div>
          <span className="text-sm font-bold uppercase tracking-widest text-primary">
            Start Your Journey
          </span>
        </div>

        {/* Nodes along the road */}
        <div className="space-y-4">
          {nodes.map((node, idx) => (
            <div key={node.id} className="relative flex gap-4 pl-2">
              {/* Road node marker */}
              <div className="z-10 flex h-[76px] w-[76px] shrink-0 items-center justify-center">
                {idx === firstInProgressIdx ? (
                  <div className="relative">
                    <div
                      className={cn(
                        "flex h-12 w-12 items-center justify-center rounded-full border-2",
                        "border-[var(--node-active)] bg-[var(--node-active)]/20 animate-pulse-glow"
                      )}
                    >
                      <Car className="h-5 w-5 text-[var(--node-active)] animate-car-bounce" />
                    </div>
                    <span className="absolute -bottom-5 left-1/2 -translate-x-1/2 text-[10px] font-bold text-[var(--node-active)] whitespace-nowrap">
                      YOU ARE HERE
                    </span>
                  </div>
                ) : (
                  <div
                    className={cn(
                      "flex h-8 w-8 items-center justify-center rounded-full border-2",
                      node.status === "completed" &&
                        "border-[var(--node-complete)] bg-[var(--node-complete)]/20",
                      node.status === "in-progress" &&
                        "border-[var(--node-active)] bg-[var(--node-active)]/20",
                      node.status === "locked" && "border-muted bg-muted/40"
                    )}
                  >
                    <span className="text-xs font-bold text-muted-foreground">
                      {idx + 1}
                    </span>
                  </div>
                )}
              </div>

              {/* Node card */}
              <div className="flex-1 pb-2">
                <NodeCard
                  node={node}
                  isExpanded={expandedNode === node.id}
                  onToggle={() =>
                    setExpandedNode(expandedNode === node.id ? null : node.id)
                  }
                  onStatusChange={handleStatusChange}
                />
              </div>
            </div>
          ))}
        </div>

        {/* FINISH marker */}
        <div className="relative mt-6 flex items-center gap-4 pl-2">
          <div className="z-10 flex h-[76px] w-[76px] items-center justify-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-accent bg-accent/20">
              <MapPin className="h-5 w-5 text-accent" />
            </div>
          </div>
          <span className="text-sm font-bold uppercase tracking-widest text-accent">
            Full-Stack Developer
          </span>
        </div>
      </div>
    </div>
  )
}
