export type NodeStatus = "locked" | "in-progress" | "completed"

export interface RoadmapNode {
  id: string
  title: string
  description: string
  status: NodeStatus
  category: string
  duration: string
  children: string[]
}

export interface ScheduleBlock {
  id: string
  title: string
  day: string
  startTime: string
  endTime: string
  category: string
  nodeId?: string
  notified?: boolean
}

export interface UserProgress {
  streak: number
  coins: number
  completedNodes: number
  totalNodes: number
  weeklyHours: number
  quizScores: { topic: string; score: number }[]
  badges: string[]
}

// Sample roadmap data - "Full-Stack Web Development"
export const sampleRoadmapNodes: RoadmapNode[] = [
  {
    id: "html-basics",
    title: "HTML Fundamentals",
    description: "Learn semantic HTML, forms, tables, and document structure.",
    status: "completed",
    category: "Frontend",
    duration: "1 week",
    children: ["css-basics"],
  },
  {
    id: "css-basics",
    title: "CSS & Layouts",
    description: "Master Flexbox, Grid, responsive design, and animations.",
    status: "completed",
    category: "Frontend",
    duration: "2 weeks",
    children: ["js-fundamentals"],
  },
  {
    id: "js-fundamentals",
    title: "JavaScript Core",
    description: "Variables, functions, DOM manipulation, async/await, and ES6+.",
    status: "completed",
    category: "Frontend",
    duration: "3 weeks",
    children: ["react-basics", "node-basics"],
  },
  {
    id: "react-basics",
    title: "React Framework",
    description: "Components, hooks, state management, and the React ecosystem.",
    status: "in-progress",
    category: "Frontend",
    duration: "3 weeks",
    children: ["nextjs"],
  },
  {
    id: "node-basics",
    title: "Node.js & Express",
    description: "Server-side JavaScript, REST APIs, middleware, and routing.",
    status: "in-progress",
    category: "Backend",
    duration: "2 weeks",
    children: ["databases"],
  },
  {
    id: "nextjs",
    title: "Next.js",
    description: "SSR, SSG, API routes, and full-stack React applications.",
    status: "locked",
    category: "Frontend",
    duration: "2 weeks",
    children: ["testing"],
  },
  {
    id: "databases",
    title: "Databases",
    description: "SQL, PostgreSQL, Prisma ORM, and database design patterns.",
    status: "locked",
    category: "Backend",
    duration: "2 weeks",
    children: ["auth"],
  },
  {
    id: "auth",
    title: "Authentication",
    description: "JWT, OAuth, session management, and security best practices.",
    status: "locked",
    category: "Backend",
    duration: "1 week",
    children: ["testing"],
  },
  {
    id: "testing",
    title: "Testing",
    description: "Unit tests, integration tests, E2E with Jest and Cypress.",
    status: "locked",
    category: "DevOps",
    duration: "2 weeks",
    children: ["deployment"],
  },
  {
    id: "deployment",
    title: "Deployment",
    description: "CI/CD, Docker, cloud platforms, and production best practices.",
    status: "locked",
    category: "DevOps",
    duration: "1 week",
    children: [],
  },
]

export const sampleSchedule: ScheduleBlock[] = [
  { id: "s1", title: "React Components", day: "Monday", startTime: "09:00", endTime: "10:30", category: "Frontend", nodeId: "react-basics" },
  { id: "s2", title: "Node.js APIs", day: "Monday", startTime: "14:00", endTime: "15:30", category: "Backend", nodeId: "node-basics" },
  { id: "s3", title: "React Hooks Deep Dive", day: "Tuesday", startTime: "10:00", endTime: "11:30", category: "Frontend", nodeId: "react-basics" },
  { id: "s4", title: "Express Middleware", day: "Wednesday", startTime: "09:00", endTime: "10:30", category: "Backend", nodeId: "node-basics" },
  { id: "s5", title: "State Management", day: "Wednesday", startTime: "14:00", endTime: "15:00", category: "Frontend", nodeId: "react-basics" },
  { id: "s6", title: "REST API Design", day: "Thursday", startTime: "10:00", endTime: "11:30", category: "Backend", nodeId: "node-basics" },
  { id: "s7", title: "React Project", day: "Friday", startTime: "09:00", endTime: "11:00", category: "Frontend", nodeId: "react-basics" },
  { id: "s8", title: "Weekly Review", day: "Friday", startTime: "15:00", endTime: "16:00", category: "Review" },
]

export const sampleProgress: UserProgress = {
  streak: 12,
  coins: 2450,
  completedNodes: 3,
  totalNodes: 10,
  weeklyHours: 14.5,
  quizScores: [
    { topic: "HTML", score: 92 },
    { topic: "CSS", score: 85 },
    { topic: "JavaScript", score: 78 },
    { topic: "React", score: 65 },
  ],
  badges: ["First Steps", "Week Warrior", "Code Ninja", "Quiz Master"],
}

export const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
export const HOURS = Array.from({ length: 14 }, (_, i) => `${String(i + 7).padStart(2, "0")}:00`)

export const categoryColors: Record<string, string> = {
  Frontend: "bg-primary text-primary-foreground",
  Backend: "bg-accent text-accent-foreground",
  DevOps: "bg-chart-3 text-foreground",
  Review: "bg-chart-4 text-primary-foreground",
}

export const categoryDotColors: Record<string, string> = {
  Frontend: "bg-primary",
  Backend: "bg-accent",
  DevOps: "bg-chart-3",
  Review: "bg-chart-4",
}
