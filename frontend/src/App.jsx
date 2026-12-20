import React, { useState, useEffect } from "react";
import {
  Home, Compass, Calendar, Briefcase, Award, FolderKanban, ShoppingBag,
  Search as SearchIcon, MessageSquare, Bell, Settings as SettingsIcon,
  LayoutDashboard, Plus, Heart, MessageCircle, Bookmark, CheckCircle2,
  X, LogOut, Menu, ChevronLeft, MapPin, Send, Sparkles, Sun, Moon,
  Users, TrendingUp, Activity, ShieldAlert, GraduationCap, BookOpen,
  Clock, ArrowRight, Share2, Filter, AlertCircle, Check, ChevronRight,
  ShieldCheck, ExternalLink, Tag, FileText, CheckCheck, Terminal,
  Building, Radio, Compass as CompassIcon, Layers, Shield
} from "lucide-react";
import {
  apiLogin, apiRegister, apiGetPosts, apiCreatePost, apiToggleLike, apiAddComment,
  apiGetEvents, apiCreateEvent, apiRegisterEvent, apiGetJobs, apiCreateJob, apiApplyJob,
  apiGetProjects, apiCreateProject, apiJoinProject, apiGetMarket, apiCreateMarketItem,
  apiMarkItemSold, apiGetLostFound, apiReportLostFound, apiUpdateLostFoundStatus,
  apiGetNotifications, apiMarkNotificationRead,
} from "./api";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { resolveInstitution, DEFAULT_INSTITUTION, INSTITUTIONS } from "./institutionConfig";

/* =========================================================================
   CampusConnect — Master UI Transformation
   Bespoke institutional product design inspired by:
   - Motion Primitives (tactile micro-interactions, entrance motion, live indicators)
   - Haikei (architectural blueprint grids, geometric badges, organic mesh)
   - Realtime Colors (cohesive high-contrast academic palette)
   - Godly (art-directed editorial layout, purposeful asymmetry, refined typography)
   ========================================================================= */

const COLLEGE = "Thakur College of Science and Commerce";
const COLLEGE_SHORT = "TCSC Autonomous";
const COLLEGE_META = "Autonomous · Estd 1992 · Grade 'A' Accredited";

const ROLE_META = {
  student: {
    label: "Student",
    badgeVariant: "student",
    color: "hsl(24 88% 48%)",
    icon: GraduationCap,
    desc: "Academic profile, coursework, events & job applications",
  },
  faculty: {
    label: "Faculty",
    badgeVariant: "faculty",
    color: "hsl(154 45% 36%)",
    icon: BookOpen,
    desc: "Notices, syllabus tracking & student mentorship",
  },
  club: {
    label: "Club Coordinator",
    badgeVariant: "club",
    color: "hsl(268 70% 55%)",
    icon: Users,
    desc: "Campus societies, cultural activities & workshops",
  },
  placement: {
    label: "Placement Cell",
    badgeVariant: "placement",
    color: "hsl(38 92% 50%)",
    icon: Briefcase,
    desc: "Corporate recruitments, internships & CTC analytics",
  },
  admin: {
    label: "Administrator",
    badgeVariant: "admin",
    color: "hsl(0 0% 18%)",
    icon: ShieldCheck,
    desc: "Campus operations, system moderation & user registry",
  },
};

const PALETTE = ["#EA6C11", "#155E75", "#7C3AED", "#B45309", "#1F2937", "#0F766E", "#C2410C"];

function initials(name) {
  return (name || "?")
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function avatarColor(seed) {
  let h = 0;
  for (const c of seed || "?") h = (h * 31 + c.charCodeAt(0)) % PALETTE.length;
  return PALETTE[h];
}

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

/* ------------------------------- seed data ------------------------------ */

const SEED_POSTS = [
  {
    id: uid(),
    authorEmail: "anita.rao@tcsc.edu.in",
    authorName: "Dr. Anita Rao",
    role: "faculty",
    dept: "Dept. of Information Technology",
    time: "1h ago",
    refCode: "TCSC/IT/2026/089",
    priority: "HIGH PRIORITY",
    text: "Official Academic Circular: Database Systems internal laboratory practical evaluation has been scheduled for Friday, 10:00 AM in Lab 3. Practical syllabus covers Units 1–4 (Normalization, ACID Transactions & Query Profiling). Please ensure your laboratory journals are signed by your lab batch mentor.",
    tag: "Announcement",
    likedBy: ["manav.c@tcsc.edu.in", "parth.gupta@tcsc.edu.in"],
    comments: [
      { a: "Sanya Mehta", t: "Noted ma'am! Are external monitors allowed for query profiling?" },
      { a: "Dr. Anita Rao", t: "Standard lab equipment only, Sanya." }
    ],
    savedBy: []
  },
  {
    id: uid(),
    authorEmail: "placement@tcsc.edu.in",
    authorName: "Placement & Training Cell",
    role: "placement",
    dept: "T&P Directorate",
    time: "3h ago",
    company: "Infosys Springboard",
    ctc: "₹4.5 LPA",
    driveRole: "Systems Engineer (Full Stack)",
    text: "Infosys Springboard Campus Drive 2026 is officially open for TY B.Sc. IT & CS students. 45 Systems Engineer openings. Pre-placement briefing in Seminar Hall 2 tomorrow at 11:30 AM.",
    tag: "Placement",
    likedBy: ["parth.gupta@tcsc.edu.in", "melbourne.dc@tcsc.edu.in"],
    comments: [
      { a: "Parth Gupta", t: "Applied through the portal! Thank you for the quick briefing." }
    ],
    savedBy: ["parth.gupta@tcsc.edu.in"]
  },
  {
    id: uid(),
    authorEmail: "manav.c@tcsc.edu.in",
    authorName: "Manav Chaurasia",
    role: "student",
    dept: "TY IT — Batch 2026",
    time: "5h ago",
    commitRef: "commit #8a1f4c · main branch",
    stack: ["JWT", "Spring Boot", "MySQL", "Docker"],
    text: "Shipped the complete auth & RBAC microservice for our capstone project! Implemented rotating refresh tokens, rate limiting via Redis, and institutional domain validation tested end-to-end.",
    tag: "Project Update",
    likedBy: ["parth.gupta@tcsc.edu.in", "anita.rao@tcsc.edu.in"],
    comments: [
      { a: "Melbourne D'costa", t: "Clean implementation! Will hook up the React Native client tonight." }
    ],
    savedBy: []
  },
  {
    id: uid(),
    authorEmail: "robotics@tcsc.edu.in",
    authorName: "TCSC Robotics Club",
    role: "club",
    dept: "Technical Council",
    time: "7h ago",
    eventDate: "20 JUL 2026",
    venue: "Main Auditorium",
    text: "RoboWars 2026 official registrations are officially live! National autonomous combat tournament. Teams of up to 4. ₹200 team fee with ₹50,000 prize pool. Early bird slots close on 20 July.",
    tag: "Event",
    likedBy: ["ayaan.sheikh@tcsc.edu.in"],
    comments: [],
    savedBy: []
  },
];

const SEED_EVENTS = [
  {
    id: uid(),
    title: "RoboWars 2026: Combat Arena",
    host: "TCSC Robotics Club",
    date: "20 Jul 2026",
    time: "10:00 AM",
    venue: "Main Campus Auditorium",
    cap: 120,
    registered: 94,
    fee: "₹200/team",
    desc: "National combat robot championship with live wireless telemetry, obstacle courses, and heavyweight arena clashes.",
    tags: ["Technical", "Tournament", "Cash Prize"]
  },
  {
    id: uid(),
    title: "Corporate Placement Orientation — Batch 2027",
    host: "Placement & Training Cell",
    date: "22 Jul 2026",
    time: "11:30 AM",
    venue: "Seminar Hall 2",
    cap: 300,
    registered: 245,
    fee: "Free",
    desc: "Mandatory corporate orientation covering ATS resume optimization, coding round benchmarks, and technical interview etiquette.",
    tags: ["Placement", "Mandatory", "Career"]
  },
  {
    id: uid(),
    title: "Design Systems & Figma Sprint",
    host: "Dept. of Information Technology",
    date: "25 Jul 2026",
    time: "09:30 AM",
    venue: "Design Lab, 4th Floor",
    cap: 40,
    registered: 38,
    fee: "₹100",
    desc: "Hands-on UI/UX intensive on tokenized design systems, auto-layout mastery, micro-animations, and handoff workflows.",
    tags: ["Workshop", "UI/UX", "Hands-on"]
  },
  {
    id: uid(),
    title: "Alumni Spotlight: Cloud Architecture at Scale",
    host: "Alumni Relations Cell",
    date: "29 Jul 2026",
    time: "04:00 PM",
    venue: "Live on Google Meet",
    cap: 500,
    registered: 182,
    fee: "Free",
    desc: "Distinguished TCSC alumni now at AWS, Google Cloud, and Microsoft share system design insights and early-career roadmaps.",
    tags: ["Alumni", "Cloud", "Online"]
  },
];

const SEED_JOBS = [
  {
    id: uid(),
    company: "Infosys Springboard",
    role: "Systems Engineer (Full Stack)",
    ctc: "₹4.5 LPA",
    type: "Full-time",
    deadline: "18 Jul 2026",
    applicants: 218,
    location: "Pune / Mumbai",
    criteria: "60%+ throughout, zero active backlogs"
  },
  {
    id: uid(),
    company: "Zeta Cloud Labs",
    role: "Backend Engineer Intern → FTE",
    ctc: "₹25k/mo + ₹6.8 LPA",
    type: "Internship+PPO",
    deadline: "21 Jul 2026",
    applicants: 72,
    location: "Bandra Kurla Complex",
    criteria: "Strong Java/Go fundamentals, REST & Docker knowledge"
  },
  {
    id: uid(),
    company: "NovaBank Fintech",
    role: "Associate Software Engineer",
    ctc: "₹7.2 LPA",
    type: "Full-time",
    deadline: "25 Jul 2026",
    applicants: 114,
    location: "Goregaon East",
    criteria: "B.Sc. IT/CS 2026 Batch, minimum 7.5 CGPA"
  },
  {
    id: uid(),
    company: "PixelForge Studios",
    role: "Frontend Engineer (React/TypeScript)",
    ctc: "₹5.5 LPA",
    type: "Full-time",
    deadline: "30 Jul 2026",
    applicants: 53,
    location: "Remote / Hybrid",
    criteria: "Proficiency in modern React, Tailwind, and Web APIs"
  },
];

const SEED_PROJECTS = [
  {
    id: uid(),
    title: "Campus Carpool & Green Commute Matcher",
    owner: "Rohan Iyer",
    need: ["React", "Node.js", "Leaflet Maps", "Redis"],
    members: 2,
    seats: 4,
    desc: "Intelligent peer-to-peer ride matching connecting students commuting from Borivali, Kandivali, and Malad stations.",
    joinedBy: []
  },
  {
    id: uid(),
    title: "Smart Attendance Portal with QR Encryption",
    owner: "Manav Chaurasia",
    need: ["Express", "JWT", "MongoDB", "TailwindCSS"],
    members: 3,
    seats: 5,
    desc: "Time-synchronized rotative QR attendance mechanism with teacher approval dashboards and batch analytics.",
    joinedBy: []
  },
  {
    id: uid(),
    title: "AI Academic Notes Summarizer",
    owner: "Sanya Mehta",
    need: ["Python", "FastAPI", "NLP", "Vector DB"],
    members: 2,
    seats: 3,
    desc: "Extracts key takeaways, definitions, and mock quizzes directly from professor lecture slides and reference books.",
    joinedBy: []
  },
  {
    id: uid(),
    title: "CampusConnect Companion App",
    owner: "Melbourne D'costa",
    need: ["React Native", "Expo", "WebSocket", "Figma"],
    members: 1,
    seats: 3,
    desc: "Lightweight mobile companion client for push notifications, digital ID pass, and lost item broadcasts.",
    joinedBy: []
  },
];

const SEED_SKILL_STUDENTS = [
  {
    name: "Manav Chaurasia",
    roll: "261738",
    dept: "TY B.Sc. IT",
    email: "manav.c@tcsc.edu.in",
    skills: ["Spring Boot", "Java", "MySQL", "REST APIs", "Docker"],
    projects: 5,
    verified: true,
    bio: "Backend lead building high-availability campus microservices, automated pipelines, and cloud APIs.",
  },
  {
    name: "Parth Gupta",
    roll: "261777",
    dept: "TY B.Sc. IT",
    email: "parth.gupta@tcsc.edu.in",
    skills: ["React", "Java", "Spring Boot", "MySQL", "TailwindCSS"],
    projects: 4,
    verified: true,
    bio: "Full-stack engineer passionate about clean UI systems, robust enterprise backends, and cloud orchestration.",
  },
  {
    name: "Melbourne D'costa",
    roll: "261782",
    dept: "TY B.Sc. IT",
    email: "melbourne.dc@tcsc.edu.in",
    skills: ["React Native", "Figma", "UI Design", "TypeScript"],
    projects: 6,
    verified: true,
    bio: "Product designer and mobile engineer focused on accessible micro-interactions and sleek cross-platform UX.",
  },
  {
    name: "Sanya Mehta",
    roll: "261701",
    dept: "TY B.Sc. IT",
    email: "sanya.mehta@tcsc.edu.in",
    skills: ["Python", "NLP", "Pandas", "Scikit-Learn", "Flask"],
    projects: 3,
    verified: true,
    bio: "Data science and AI researcher building automated synthesis tools for academic literature and curricula.",
  },
  {
    name: "Ayaan Sheikh",
    roll: "261715",
    dept: "TY B.Sc. IT",
    email: "ayaan.sheikh@tcsc.edu.in",
    skills: ["AWS", "DevOps", "Docker", "Kubernetes", "Linux"],
    projects: 3,
    verified: true,
    bio: "Cloud infrastructure enthusiast configuring automated CI/CD pipelines and campus server telemetry.",
  },
];

const SEED_MARKET = [
  {
    id: uid(),
    title: "Data Structures & Algorithms in Java (4th Edition)",
    price: "₹280",
    seller: "Ayaan Sheikh",
    cond: "Like New",
    cat: "Books",
    badge: "Semester III Core",
    desc: "Unmarked pages with all chapter practice exercises and lab references intact."
  },
  {
    id: uid(),
    title: "Engineering Drafter Kit + Precision Geometry Set",
    price: "₹180",
    seller: "Sanya Mehta",
    cond: "Good",
    cat: "Stationery",
    badge: "Lab Verified",
    desc: "Heavy-duty steel clamp mini drafter with protective carrying sleeve and scale."
  },
  {
    id: uid(),
    title: "Casio fx-991CW Advanced Matrix Calculator",
    price: "₹650",
    seller: "Rohan Iyer",
    cond: "Like New",
    cat: "Electronics",
    badge: "Exam Approved",
    desc: "Fully allowed for university exams. Features matrix, calculus, and equation solvers."
  },
  {
    id: uid(),
    title: "Operating Systems Principles (Silberschatz)",
    price: "₹320",
    seller: "Parth Gupta",
    cond: "Good",
    cat: "Books",
    badge: "Semester V Core",
    desc: "Standard university textbook for IT & CS. Highlighted memory management chapters."
  },
];

const SEED_LOSTFOUND = [
  {
    id: uid(),
    code: "INC-26-081",
    type: "Lost",
    item: "Casio fx-991EX Calculator in Blue Sleeve",
    where: "Lab 3 (3rd Floor, IT Wing)",
    when: "Yesterday, 3:30 PM",
    by: "Rohan Iyer",
    status: "Open",
    desc: "Has initials 'R.I.' written in silver permanent marker on the rear battery compartment."
  },
  {
    id: uid(),
    code: "INC-26-084",
    type: "Found",
    item: "Boat Airdopes Wireless Earbuds (Black Case)",
    where: "Central Canteen, Table 12",
    when: "Today, 11:15 AM",
    by: "Main Security Desk",
    status: "Open",
    desc: "Deposited at Gate 1 Security. Owner can verify device pairing name to claim."
  },
  {
    id: uid(),
    code: "INC-26-079",
    type: "Found",
    item: "Titan Neo Silver Analog Wristwatch",
    where: "Library 2nd Floor Reading Room",
    when: "10 Jul",
    by: "Librarian Counter",
    status: "Resolved",
    desc: "Verified by ID card and returned to student on 12 Jul."
  },
];

const SEED_CLUBS = [
  { name: "TCSC Robotics Club", members: 78, events: 14, coordinator: "Manav Chaurasia", badge: "Technical" },
  { name: "Technical Council", members: 240, events: 22, coordinator: "Melbourne D'costa", badge: "Governing" },
  { name: "Literary & Debating Society", members: 92, events: 11, coordinator: "Sanya Mehta", badge: "Cultural" },
  { name: "Sports & Athletics Committee", members: 165, events: 26, coordinator: "Ayaan Sheikh", badge: "Sports" },
];

function seedData() {
  return {
    posts: SEED_POSTS,
    events: SEED_EVENTS,
    myEventIds: [],
    jobs: SEED_JOBS,
    myApplications: [],
    projects: SEED_PROJECTS,
    market: SEED_MARKET,
    lostFound: SEED_LOSTFOUND,
    threads: [
      {
        id: uid(),
        name: "Manav Chaurasia",
        role: "TY IT Lead",
        messages: [
          { from: "them", text: "Hey Parth, pushed the JWT verification middleware to main. Can you test the login route?" },
          { from: "me", text: "Testing it now. Will run the integration tests across desktop and mobile." },
          { from: "them", text: "Awesome! Let me know if the token expiry payload matches." }
        ]
      },
      {
        id: uid(),
        name: "Dr. Anita Rao",
        role: "Faculty Advisor",
        messages: [
          { from: "them", text: "Parth, please bring the signed capstone synopsis hardcopy during office hours tomorrow." },
          { from: "me", text: "Good evening ma'am. Yes, our team has printed and bound all 3 copies." }
        ]
      },
      {
        id: uid(),
        name: "Placement Directorate",
        role: "T&P Desk",
        messages: [
          { from: "them", text: "Your profile has been shortlisted for the Infosys technical assessment round." }
        ]
      },
    ],
    notifications: [
      { id: uid(), text: "Dr. Anita Rao published an announcement in Database Systems Lab.", time: "15m ago", unread: true, category: "academic" },
      { id: uid(), text: "Your Skill Discovery portfolio was reviewed by Placement Cell.", time: "2h ago", unread: true, category: "placement" },
      { id: uid(), text: "RoboWars 2026 early bird registrations close in 4 days.", time: "4h ago", unread: true, category: "event" },
      { id: uid(), text: "New marketplace listing: Silberschatz OS book posted in Books.", time: "50m ago", unread: true, category: "market" },
      { id: uid(), text: "Found item reported at Main Gate Security — check Lost & Found.", time: "1h ago", unread: false, category: "lostfound" },
      { id: uid(), text: "Infosys Springboard drive applications close on Friday.", time: "6h ago", unread: false, category: "placement" },
    ],
    settings: {
      notifEvents: true,
      notifPlacement: true,
      notifFaculty: true,
      notifDM: true,
      notifMarket: true,
      privPortfolio: true,
      privEmail: true,
      privClubDM: true,
    },
  };
}

/* --------------------------------- storage ------------------------------- */
async function storageGet(key, fallback) {
  try {
    const val = localStorage.getItem(key);
    return val ? JSON.parse(val) : fallback;
  } catch {
    return fallback;
  }
}
async function storageSet(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

/* --------------------------------- toasts -------------------------------- */
function useToasts() {
  const [toasts, setToasts] = useState([]);
  function push(msg) {
    const id = uid();
    setToasts((t) => [...t, { id, msg }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3000);
  }
  return { toasts, push };
}

function ToastWrap({ toasts }) {
  return (
    <div className="fixed bottom-6 right-6 z-[999] flex flex-col gap-2.5 items-end pointer-events-none max-w-sm w-full">
      {toasts.map((t) => (
        <div key={t.id} className="cc-toast pointer-events-auto">
          <div className="w-2 h-2 rounded-full bg-primary flex-none animate-ping" />
          <span className="flex-1 text-[13px] font-medium leading-snug">{t.msg}</span>
        </div>
      ))}
    </div>
  );
}

/* ------------------------------ shared visual atoms ----------------------------- */

function CampusConnectLogo({ size = 28, showText = true, className = "" }) {
  return (
    <div className={cn("flex items-center gap-2 select-none", className)}>
      <div
        className="rounded-lg bg-primary text-primary-foreground flex items-center justify-center flex-none font-bold shadow-xs"
        style={{ width: size, height: size }}
      >
        <svg width={size * 0.55} height={size * 0.55} viewBox="0 0 24 24" fill="none">
          <path d="M12 3L2 8L12 13L22 8L12 3Z" fill="currentColor" />
          <path d="M5 11.5V16.5C5 19 8.1 21 12 21C15.9 21 19 19 19 16.5V11.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <path d="M22 9V16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </div>
      {showText && (
        <span className="font-semibold text-sm tracking-tight text-foreground leading-none">
          Campus<span className="text-primary font-bold">Connect</span>
        </span>
      )}
    </div>
  );
}

const CollegeLogoMark = CampusConnectLogo;

function CcAvatar({ name, size = 32, role }) {
  return (
    <Avatar
      className="flex-none rounded-full"
      style={{
        width: size,
        height: size,
      }}
    >
      <AvatarFallback
        style={{
          background: avatarColor(name),
          color: "#ffffff",
          fontWeight: 600,
          fontSize: Math.max(10, Math.round(size * 0.38)),
        }}
      >
        {initials(name)}
      </AvatarFallback>
    </Avatar>
  );
}

function RoleBadge({ role }) {
  const m = ROLE_META[role] || ROLE_META.student;
  const Icon = m.icon;
  return (
    <Badge variant={m.badgeVariant} className="text-[10px] font-semibold tracking-wide py-0.5 px-2 gap-1 rounded-md">
      <Icon size={10} className="flex-none opacity-80" />
      <span>{m.label}</span>
    </Badge>
  );
}

function SectionHead({ title, sub, action, eyebrow }) {
  return (
    <div className="flex justify-between items-start mb-6 gap-4 flex-wrap">
      <div>
        {eyebrow && <div className="cc-eyebrow mb-1.5">{eyebrow}</div>}
        <h1 className="font-display font-extrabold text-2xl sm:text-3xl tracking-tight text-foreground leading-tight">
          {title}
        </h1>
        {sub && <p className="text-muted-foreground text-sm mt-1 max-w-xl leading-relaxed">{sub}</p>}
      </div>
      {action && <div className="flex-none pt-1">{action}</div>}
    </div>
  );
}

function Empty({ title = "No records located", children }) {
  return (
    <div className="cc-empty">
      <div className="w-12 h-12 rounded-2xl bg-muted/60 flex items-center justify-center text-muted-foreground/80 mb-1">
        <Sparkles size={22} />
      </div>
      <div className="font-display font-bold text-base text-foreground">{title}</div>
      <div className="text-muted-foreground text-xs max-w-sm">{children}</div>
    </div>
  );
}

function ProgressBar({ value, color }) {
  return (
    <div className="cc-progress-bar">
      <div className="cc-progress-fill" style={{ width: `${Math.min(100, Math.max(0, value))}%`, background: color }} />
    </div>
  );
}

/* ================================ ROOT APP ================================ */

export default function App() {
  const [booted, setBooted] = useState(false);
  const [view, setView] = useState("splash");
  const [authStep, setAuthStep] = useState("login");
  const [users, setUsers] = useState([]);
  const [session, setSession] = useState(null);
  const [me, setMe] = useState(null);
  const [data, setData] = useState(seedData());
  const [role, setRole] = useState("student");
  const [theme, setTheme] = useState("light");
  const { toasts, push: toast } = useToasts();

  function toggleTheme() {
    setTheme((t) => {
      const next = t === "dark" ? "light" : "dark";
      storageSet("cc_theme", next);
      return next;
    });
  }

  useEffect(() => {
    (async () => {
      const savedUsers = await storageGet("cc_users", null);
      const savedSession = await storageGet("cc_session", null);
      const savedData = await storageGet("cc_data", null);
      const savedTheme = await storageGet("cc_theme", "light");
      setTheme(savedTheme);

      let u = savedUsers;
      const defaultStudent = {
        name: "Parth Gupta",
        email: "parth.gupta@tcsc.edu.in",
        password: "campus123",
        roll: "261777",
        dept: "TY B.Sc. IT",
        role: "student",
        bio: "Full-stack developer building Java/Spring Boot + React services. Capstone lead for CampusConnect.",
        skills: ["Java", "Spring Boot", "React", "MySQL", "REST APIs", "Docker"]
      };
      const defaultAdmin = {
        name: "Dr. S. K. Mishra",
        email: "admin@tcsc.edu.in",
        password: "admin123",
        roll: "FAC-019",
        dept: "Dean Academics & Platform Administration",
        role: "admin",
        bio: "System administrator with oversight of student affairs, campus safety and governance.",
        skills: ["Institutional Governance", "Academic Operations", "Accreditation"]
      };

      if (!u || !u.length) {
        u = [defaultStudent, defaultAdmin];
        await storageSet("cc_users", u);
      } else {
        if (!u.some((x) => x.email.toLowerCase() === defaultAdmin.email.toLowerCase())) {
          u = [...u, defaultAdmin];
          await storageSet("cc_users", u);
        }
      }
      setUsers(u);

      // Attempt backend API sync
      let livePosts = [], liveEvents = [], liveJobs = [], liveProjects = [], liveMarket = [], liveLostFound = [], liveNotifs = [];
      try {
        const [pRes, eRes, jRes, prRes, mRes, lRes, nRes] = await Promise.all([
          apiGetPosts(), apiGetEvents(), apiGetJobs(), apiGetProjects(), apiGetMarket(), apiGetLostFound(), apiGetNotifications(),
        ]);
        if (pRes?.success && pRes.data?.length) livePosts = pRes.data.map((p) => ({ ...p, id: p._id || p.id, authorEmail: p.authorEmail || "", likedBy: (p.likes || []).map((l) => (typeof l === "object" ? l.email || l._id : l)), comments: (p.comments || []).map((c) => ({ a: c.userName, t: c.text })), savedBy: [] }));
        if (eRes?.success && eRes.data?.length) liveEvents = eRes.data.map((e) => ({ ...e, id: e._id || e.id, registered: e.registeredCount || 0 }));
        if (jRes?.success && jRes.data?.length) liveJobs = jRes.data.map((j) => ({ ...j, id: j._id || j.id, applicants: j.applicantsCount || 0 }));
        if (prRes?.success && prRes.data?.length) liveProjects = prRes.data.map((pr) => ({ ...pr, id: pr._id || pr.id, owner: pr.ownerName || "", members: (pr.members || []).length, joinedBy: [] }));
        if (mRes?.success && mRes.data?.length) liveMarket = mRes.data.map((m) => ({ ...m, id: m._id || m.id }));
        if (lRes?.success && lRes.data?.length) liveLostFound = lRes.data.map((l) => ({ ...l, id: l._id || l.id }));
        if (nRes?.success && nRes.data?.length) liveNotifs = nRes.data.map((n) => ({ ...n, id: n._id || n.id, time: "recent" }));
      } catch (err) {
        console.warn("Backend API sync fallback to local store:", err);
      }

      const defaultData = seedData();
      const d = {
        ...defaultData,
        ...(savedData || {}),
        posts: livePosts.length ? livePosts : (savedData?.posts || defaultData.posts),
        events: liveEvents.length ? liveEvents : (savedData?.events || defaultData.events),
        jobs: liveJobs.length ? liveJobs : (savedData?.jobs || defaultData.jobs),
        projects: liveProjects.length ? liveProjects : (savedData?.projects || defaultData.projects),
        market: liveMarket.length ? liveMarket : (savedData?.market || defaultData.market),
        lostFound: liveLostFound.length ? liveLostFound : (savedData?.lostFound || defaultData.lostFound),
        notifications: liveNotifs.length ? liveNotifs : (savedData?.notifications || defaultData.notifications),
      };
      setData(d);
      if (!savedData) await storageSet("cc_data", d);

      if (savedSession) {
        const found = u.find((x) => x.email === savedSession);
        if (found) {
          setSession(savedSession);
          setMe(found);
          setRole(found.role);
          setView("home");
        } else {
          setView("splash");
        }
      } else {
        setView("splash");
      }
      setBooted(true);
    })();
  }, []);

  useEffect(() => {
    if (view === "splash") {
      const t = setTimeout(() => setView((v) => (v === "splash" ? "login" : v)), 1200);
      return () => clearTimeout(t);
    }
  }, [view]);

  // Apply dark theme class
  useEffect(() => {
    if (theme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [theme]);

  function persistUsers(next) {
    setUsers(next);
    storageSet("cc_users", next);
  }

  function persistData(updater) {
    setData((prev) => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      storageSet("cc_data", next);
      return next;
    });
  }

  async function handleLogin(email, password) {
    const apiRes = await apiLogin(email, password);
    if (apiRes.success && apiRes.user) {
      const u = apiRes.user;
      setSession(u.email);
      setMe(u);
      setRole(u.role);
      storageSet("cc_session", u.email);
      setView("home");
      toast(`Welcome back, ${u.name.split(" ")[0]}`);
      return;
    }
    const found = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (!found) return toast("No account found for that email. Register or use demo credentials.");
    if (found.password !== password) return toast("Incorrect password.");
    setSession(found.email);
    setMe(found);
    setRole(found.role);
    storageSet("cc_session", found.email);
    setView("home");
    toast(`Welcome back, ${found.name.split(" ")[0]}`);
  }

  async function handleRegister(profile) {
    if (users.some((u) => u.email.toLowerCase() === profile.email.toLowerCase())) {
      toast("An account with that email already exists.");
      return false;
    }
    try { await apiRegister(profile); } catch (e) {}
    const next = [...users, profile];
    persistUsers(next);
    setSession(profile.email);
    setMe(profile);
    setRole(profile.role);
    storageSet("cc_session", profile.email);
    setView("home");
    toast("Institutional account registered successfully.");
    return true;
  }

  function updateMe(patch) {
    const updated = { ...me, ...patch };
    setMe(updated);
    persistUsers(users.map((u) => (u.email === me.email ? updated : u)));
  }

  function logout() {
    setSession(null);
    setMe(null);
    storageSet("cc_session", null);
    setAuthStep("login");
    setView("login");
    toast("Logged out successfully");
  }

  if (!booted) return <BootScreen />;
  if (view === "splash") return <SplashScreen />;
  if (!session || view === "login" || view === "register" || view === "forgot") {
    return (
      <AuthShell
        authStep={authStep}
        setAuthStep={setAuthStep}
        onLogin={handleLogin}
        onRegister={handleRegister}
        toast={toast}
        toasts={toasts}
        theme={theme}
        toggleTheme={toggleTheme}
      />
    );
  }

  return (
    <MainApp
      me={me}
      updateMe={updateMe}
      role={role}
      setRole={setRole}
      data={data}
      persistData={persistData}
      logout={logout}
      toast={toast}
      toasts={toasts}
      theme={theme}
      toggleTheme={toggleTheme}
    />
  );
}

/* ----------------------------- Boot / Splash ----------------------------- */

function BootScreen() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background text-foreground font-sans">
      <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mb-3" />
      <span className="text-xs text-muted-foreground font-medium">Loading workspace…</span>
    </div>
  );
}

function SplashScreen() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background text-foreground relative">
      <div className="flex flex-col items-center gap-5 z-10 p-6 text-center max-w-sm">
        <CampusConnectLogo size={44} showText={false} />
        <div>
          <div className="text-2xl font-bold tracking-tight text-foreground">CampusConnect</div>
          <div className="text-xs text-muted-foreground mt-1">Multi-Institution Campus Management Platform</div>
        </div>
        <div className="w-40 h-1 rounded-full bg-muted overflow-hidden relative">
          <div className="h-full bg-primary rounded-full" style={{ animation: "ccSplashLoad 0.9s ease forwards" }} />
        </div>
      </div>
      <style>{`@keyframes ccSplashLoad { from{width:0%} to{width:100%} }`}</style>
    </div>
  );
}

/* ============================== AUTH SCREENS ============================= */

function AuthShell({ authStep, setAuthStep, onLogin, onRegister, toast, toasts, theme, toggleTheme }) {
  return (
    <div className="min-h-screen flex relative bg-background">
      <ToastWrap toasts={toasts} />

      {/* Theme Toggle Top-Right */}
      <Button
        variant="outline"
        size="icon"
        className="absolute top-5 right-5 z-30 h-9 w-9 rounded-md bg-card/80 border-border shadow-xs"
        onClick={toggleTheme}
        title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
      >
        {theme === "dark" ? <Sun size={15} /> : <Moon size={15} />}
      </Button>

      {/* Left Informational Panel (Clean, mature enterprise presentation) */}
      <div className="hidden lg:flex w-[44%] xl:w-[42%] bg-muted/30 border-r border-border p-10 xl:p-14 flex-col justify-between select-none">
        {/* Top Brand */}
        <div>
          <CampusConnectLogo size={32} />
          <span className="text-xs text-muted-foreground mt-1.5 block font-medium">
            Multi-Campus Management & Student Services Platform
          </span>
        </div>

        {/* Center Institutional Features */}
        <div className="space-y-6 my-auto py-8">
          <div>
            <h1 className="text-2xl xl:text-3xl font-semibold tracking-tight text-foreground leading-snug">
              A unified system of record for the modern institution.
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground mt-2.5 leading-relaxed max-w-md">
              Connecting students, faculty, placement cells, and administration through a single, role-aware institutional platform.
            </p>
          </div>

          <div className="space-y-4 pt-2">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-md bg-primary/10 text-primary flex items-center justify-center flex-none mt-0.5">
                <FileText size={16} />
              </div>
              <div>
                <div className="text-xs font-semibold text-foreground">Verified Academic Circulars</div>
                <div className="text-xs text-muted-foreground mt-0.5">Official departmental notices, practical schedules, and exam updates</div>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-md bg-primary/10 text-primary flex items-center justify-center flex-none mt-0.5">
                <Briefcase size={16} />
              </div>
              <div>
                <div className="text-xs font-semibold text-foreground">Placement & Corporate Drives</div>
                <div className="text-xs text-muted-foreground mt-0.5">Direct hiring pipelines with real-time application tracking and CTC benchmarking</div>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-md bg-primary/10 text-primary flex items-center justify-center flex-none mt-0.5">
                <Sparkles size={16} />
              </div>
              <div>
                <div className="text-xs font-semibold text-foreground">Student Identity & Portfolio Dossier</div>
                <div className="text-xs text-muted-foreground mt-0.5">Verified engineering capstones, skill discovery, and campus activities</div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-xs text-muted-foreground flex items-center gap-2 pt-4 border-t border-border">
          <ShieldCheck size={14} className="text-emerald-600 dark:text-emerald-400" />
          <span>Institutional RBAC · Multi-tenant Architecture</span>
        </div>
      </div>

      {/* Right Login Form Container */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-12 relative z-10">
        <div className="w-full max-w-md">
          {/* Mobile Logo Header */}
          <div className="lg:hidden flex items-center gap-2.5 mb-6">
            <CampusConnectLogo size={32} />
          </div>

          <Card className="border border-border bg-card rounded-xl shadow-xs">
            <CardContent className="p-6 sm:p-8">
              {authStep === "login" && (
                <LoginForm onLogin={onLogin} setAuthStep={setAuthStep} />
              )}
              {authStep === "register" && (
                <RegisterForm onRegister={onRegister} setAuthStep={setAuthStep} />
              )}
              {authStep === "forgot" && (
                <ForgotForm setAuthStep={setAuthStep} toast={toast} />
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function LoginForm({ onLogin, setAuthStep }) {
  const [email, setEmail] = useState("parth.gupta@tcsc.edu.in");
  const [password, setPassword] = useState("campus123");
  const [activePersona, setActivePersona] = useState("student");

  // Derive institution context dynamically
  const detectedInst = resolveInstitution(email);

  function setDemo(roleType) {
    setActivePersona(roleType);
    if (roleType === "student") {
      setEmail("parth.gupta@tcsc.edu.in");
      setPassword("campus123");
    } else {
      setEmail("admin@tcsc.edu.in");
      setPassword("admin123");
    }
  }

  return (
    <form onSubmit={(e) => { e.preventDefault(); onLogin(email, password); }} className="space-y-4">
      <div>
        <h2 className="text-xl font-bold text-foreground tracking-tight">Sign in to your account</h2>
        <p className="text-muted-foreground text-xs mt-1">
          {detectedInst && detectedInst.id !== "generic" ? (
            <span>Institutional Workspace: <strong className="text-foreground font-semibold">{detectedInst.name}</strong></span>
          ) : (
            "Access your institutional workspace, courses, and campus services."
          )}
        </p>
      </div>

      {/* Segmented Persona Switcher (Clean, professional control) */}
      <div className="space-y-1.5 pt-1">
        <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider block">
          Demo Persona
        </span>
        <div className="grid grid-cols-2 p-1 bg-muted/60 border border-border rounded-lg gap-1">
          <button
            type="button"
            className={cn(
              "py-1.5 px-3 rounded-md text-xs font-medium transition-colors flex items-center justify-center gap-1.5",
              activePersona === "student"
                ? "bg-card text-foreground shadow-xs font-semibold"
                : "text-muted-foreground hover:text-foreground"
            )}
            onClick={() => setDemo("student")}
          >
            <GraduationCap size={14} className="text-primary" />
            <span>Student (Parth)</span>
          </button>
          <button
            type="button"
            className={cn(
              "py-1.5 px-3 rounded-md text-xs font-medium transition-colors flex items-center justify-center gap-1.5",
              activePersona === "admin"
                ? "bg-card text-foreground shadow-xs font-semibold"
                : "text-muted-foreground hover:text-foreground"
            )}
            onClick={() => setDemo("admin")}
          >
            <ShieldCheck size={14} className="text-primary" />
            <span>Administrator (Dean)</span>
          </button>
        </div>
      </div>

      <div className="space-y-3 pt-1">
        <div>
          <label className="text-xs font-medium text-foreground block mb-1.5">
            Institutional Email Address
          </label>
          <Input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@institution.edu"
            className="h-10 rounded-md"
          />
        </div>
        <div>
          <div className="flex justify-between items-center mb-1.5">
            <label className="text-xs font-medium text-foreground">
              Password
            </label>
            <a
              href="#"
              onClick={(e) => { e.preventDefault(); setAuthStep("forgot"); }}
              className="text-xs text-primary hover:underline font-medium"
            >
              Forgot password?
            </a>
          </div>
          <Input
            required
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="h-10 rounded-md"
          />
        </div>
      </div>

      <Button type="submit" variant="default" className="w-full h-10 text-xs font-semibold gap-2 mt-2 rounded-md shadow-xs">
        <span>Sign in</span>
        <ArrowRight size={14} />
      </Button>

      <div className="pt-2 text-center text-xs text-muted-foreground">
        Need an institutional account?{" "}
        <a
          href="#"
          onClick={(e) => { e.preventDefault(); setAuthStep("register"); }}
          className="font-semibold text-primary hover:underline"
        >
          Register dossier
        </a>
      </div>
    </form>
  );
}

function RegisterForm({ onRegister, setAuthStep }) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    roll: "",
    role: "student",
    password: "",
    dept: "Dept. of Information Technology",
  });

  function set(k, v) { setForm((f) => ({ ...f, [k]: v })); }

  function submit(e) {
    e.preventDefault();
    if (!form.email || !form.email.includes("@")) {
      alert("Please provide a valid institutional email address.");
      return;
    }
    const detectedInst = resolveInstitution(form.email);
    onRegister({
      ...form,
      dept: form.dept || "Academic Department",
      institution: detectedInst,
      bio: `Student at ${detectedInst.name}.`,
      skills: ["Java", "React", "Data Structures"],
    });
  }

  return (
    <form onSubmit={submit} className="space-y-3.5">
      <div>
        <h2 className="text-xl font-bold text-foreground tracking-tight">Create Institutional Account</h2>
        <p className="text-muted-foreground text-xs mt-1">Register your student or faculty profile on CampusConnect.</p>
      </div>

      <div>
        <label className="text-xs font-medium text-foreground block mb-1">Full Name</label>
        <Input required placeholder="e.g. Sanya Mehta" value={form.name} onChange={(e) => set("name", e.target.value)} className="h-9 rounded-md" />
      </div>

      <div>
        <label className="text-xs font-medium text-foreground block mb-1">Institutional Email</label>
        <Input required type="email" placeholder="sanya@institution.edu" value={form.email} onChange={(e) => set("email", e.target.value)} className="h-9 rounded-md" />
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <div>
          <label className="text-xs font-medium text-foreground block mb-1">Roll / Identifier</label>
          <Input required placeholder="261799" value={form.roll} onChange={(e) => set("roll", e.target.value)} className="h-9 rounded-md" />
        </div>
        <div>
          <label className="text-xs font-medium text-foreground block mb-1">Role</label>
          <select className="cc-select" value={form.role} onChange={(e) => set("role", e.target.value)}>
            {Object.entries(ROLE_META).map(([k, v]) => (
              <option key={k} value={k}>{v.label}</option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="text-xs font-medium text-foreground block mb-1">Department / Branch</label>
        <Input placeholder="e.g. Dept. of Computer Science" value={form.dept} onChange={(e) => set("dept", e.target.value)} className="h-9 rounded-md" />
      </div>

      <div>
        <label className="text-xs font-medium text-foreground block mb-1">Password</label>
        <Input required type="password" placeholder="Create password" value={form.password} onChange={(e) => set("password", e.target.value)} className="h-9 rounded-md" />
      </div>

      <Button type="submit" variant="default" className="w-full mt-2 rounded-md h-9 text-xs font-semibold shadow-xs">
        Complete Registration
      </Button>

      <div className="text-center text-xs text-muted-foreground pt-1">
        Already registered?{" "}
        <a href="#" onClick={(e) => { e.preventDefault(); setAuthStep("login"); }} className="font-semibold text-primary hover:underline">
          Sign in
        </a>
      </div>
    </form>
  );
}

function ForgotForm({ setAuthStep, toast }) {
  const [email, setEmail] = useState("");
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        toast("Password recovery link sent to " + (email || "registered address"));
        setAuthStep("login");
      }}
      className="space-y-4"
    >
      <div>
        <h2 className="text-xl font-bold text-foreground tracking-tight">Account Recovery</h2>
        <p className="text-muted-foreground text-xs mt-1">Enter your institutional email and we will send password reset instructions.</p>
      </div>

      <div>
        <label className="text-xs font-medium text-foreground block mb-1.5">Institutional Email</label>
        <Input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@institution.edu" className="h-10 rounded-md" />
      </div>

      <Button type="submit" className="w-full rounded-md h-10 text-xs font-semibold shadow-xs">
        Send Reset Link
      </Button>

      <div className="text-center text-xs">
        <a href="#" onClick={(e) => { e.preventDefault(); setAuthStep("login"); }} className="font-semibold text-primary hover:underline">
          ← Return to sign in
        </a>
      </div>
    </form>
  );
}

/* ================================ MAIN WORKSPACE ================================ */

const NAV_SECTIONS = [
  {
    label: "Dispatches",
    items: [
      { key: "home", label: "Campus Feed", icon: Home },
      { key: "explore", label: "Directory", icon: Compass },
      { key: "messages", label: "Messages", icon: MessageSquare },
      { key: "notifications", label: "Bulletins", icon: Bell },
    ],
  },
  {
    label: "Campus Life",
    items: [
      { key: "events", label: "Events & Calendar", icon: Calendar },
      { key: "projects", label: "Collaboration Hub", icon: FolderKanban },
      { key: "market", label: "Swap Marketplace", icon: ShoppingBag },
      { key: "lostfound", label: "Lost & Found", icon: MapPin },
    ],
  },
  {
    label: "Career & Skills",
    items: [
      { key: "placement", label: "Placement Cell", icon: Briefcase },
      { key: "skill", label: "Skill Discovery", icon: Award },
    ],
  },
  {
    label: "Account",
    items: [
      { key: "profile", label: "Student Dossier", icon: Sparkles },
      { key: "settings", label: "Settings & Roles", icon: SettingsIcon },
    ],
  },
];

function MainApp({ me, updateMe, role, setRole, data, persistData, logout, toast, toasts, theme, toggleTheme }) {
  const [view, setView] = useState("home");
  const [navOpen, setNavOpen] = useState(false);
  const unreadCount = data.notifications.filter((n) => n.unread).length;
  const currentInst = resolveInstitution(me);

  function go(v) {
    setView(v);
    setNavOpen(false);
  }

  return (
    <div className="min-h-screen w-full bg-background flex flex-col font-sans">
      <ToastWrap toasts={toasts} />

      {/* Enterprise Top Navigation Bar (Fixed height, balanced alignment) */}
      <header className="sticky top-0 z-50 h-14 bg-card border-b border-border px-4 sm:px-6 flex items-center justify-between shadow-xs">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            className="cc-mobile-only h-8 w-8 rounded-md"
            onClick={() => setNavOpen((o) => !o)}
          >
            {navOpen ? <ChevronLeft size={16} /> : <Menu size={16} />}
          </Button>

          {/* Logo & Institution Label */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => go("home")}>
            <CampusConnectLogo size={28} />
            <div className="hidden sm:flex items-center gap-2.5">
              <span className="h-4 w-px bg-border" />
              <span className="text-xs font-medium text-muted-foreground max-w-[240px] truncate" title={currentInst.name}>
                {currentInst.name}
              </span>
            </div>
          </div>
        </div>

        {/* Compact Campus Status Indicator */}
        <div className="hidden md:flex items-center gap-2 px-2.5 py-1 rounded-md bg-muted/60 border border-border/60 text-xs text-muted-foreground">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          <span className="font-medium text-foreground text-xs">Campus Active</span>
          <span className="text-border">·</span>
          <span>{new Date().toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}</span>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Perspective Selector */}
          <div className="hidden sm:flex items-center gap-1.5">
            <span className="text-xs text-muted-foreground font-medium">Role:</span>
            <select
              value={role}
              onChange={(e) => {
                setRole(e.target.value);
                toast(`Switched perspective to ${ROLE_META[e.target.value].label}`);
              }}
              className="h-8 bg-background text-foreground font-medium text-xs border border-input rounded-md px-2 focus:ring-1 focus:ring-primary focus:outline-none cursor-pointer"
            >
              {Object.entries(ROLE_META).map(([k, v]) => (
                <option key={k} value={k}>{v.label}</option>
              ))}
            </select>
          </div>

          {/* Theme Toggle */}
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleTheme}
            className="h-8 w-8 rounded-md text-muted-foreground hover:text-foreground"
            title={theme === "dark" ? "Switch to Light mode" : "Switch to Dark mode"}
          >
            {theme === "dark" ? <Sun size={15} /> : <Moon size={15} />}
          </Button>

          {/* Notifications Bell */}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => go("notifications")}
            className="h-8 w-8 rounded-md text-muted-foreground hover:text-foreground relative"
            title="Notifications"
          >
            <Bell size={15} />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 min-w-[15px] h-3.5 rounded-full bg-primary text-primary-foreground font-bold text-[9px] flex items-center justify-center px-0.5">
                {unreadCount}
              </span>
            )}
          </Button>

          <span className="h-4 w-px bg-border hidden sm:block" />

          {/* Profile Control */}
          <div
            onClick={() => go("profile")}
            className="flex items-center gap-2 cursor-pointer select-none group p-1 rounded-md hover:bg-muted/50 transition-colors"
            title="View Profile Dossier"
          >
            <CcAvatar name={me?.name || "User"} size={28} role={role} />
            <div className="hidden lg:block text-left">
              <div className="text-xs font-medium text-foreground leading-tight group-hover:text-primary transition-colors">
                {me?.name ? me.name.split(" ")[0] : "Account"}
              </div>
              <div className="text-[10px] text-muted-foreground capitalize">
                {ROLE_META[role]?.label || role}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Layout */}
      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        {/* Left Sidebar Navigation (Restrained, clear vertical rhythm) */}
        <aside
          className={cn(
            "w-60 flex-none border-r border-border bg-card p-3 space-y-4 select-none overflow-y-auto",
            navOpen ? "cc-sidebar-open" : "cc-sidebar-closed"
          )}
          style={{ height: "calc(100vh - 56px)", position: "sticky", top: "56px" }}
        >
          {/* User Profile Mini Tile */}
          <div className="p-2.5 rounded-lg border border-border bg-muted/30 flex items-center gap-2.5">
            <CcAvatar name={me?.name} size={30} role={role} />
            <div className="min-w-0 flex-1">
              <div className="font-semibold text-xs text-foreground truncate">{me?.name}</div>
              <div className="text-[11px] text-muted-foreground truncate">{me?.dept || currentInst.shortName}</div>
            </div>
            <RoleBadge role={role} />
          </div>

          {/* Grouped Navigation Sections */}
          <div className="space-y-4">
            {NAV_SECTIONS.map((sec) => (
              <div key={sec.label} className="space-y-0.5">
                <div className="px-3 mb-1 text-[11px] font-semibold text-muted-foreground tracking-wider uppercase">
                  {sec.label}
                </div>
                {sec.items.map((item) => {
                  const Icon = item.icon;
                  const isSelected = view === item.key;
                  return (
                    <div
                      key={item.key}
                      onClick={() => go(item.key)}
                      className={cn(
                        "flex items-center gap-2.5 px-3 h-9 rounded-md text-xs font-medium transition-colors cursor-pointer select-none",
                        isSelected
                          ? "bg-primary/10 text-primary font-semibold border-l-2 border-primary rounded-l-none pl-2.5"
                          : "text-muted-foreground hover:text-foreground hover:bg-muted/70"
                      )}
                    >
                      <Icon size={16} className={isSelected ? "text-primary" : "text-muted-foreground/75"} />
                      <span className="flex-1 truncate">{item.label}</span>
                      {item.key === "notifications" && unreadCount > 0 && (
                        <span className="min-w-[16px] h-4 rounded-full bg-primary text-primary-foreground font-semibold text-[10px] flex items-center justify-center px-1">
                          {unreadCount}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>

          {/* Sign Out & Node Status */}
          <div className="pt-3 border-t border-border space-y-2">
            <Button
              variant="ghost"
              className="w-full justify-start gap-2 text-xs h-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-md"
              onClick={logout}
            >
              <LogOut size={14} />
              <span>Sign out</span>
            </Button>

            <div className="px-2.5 text-[11px] text-muted-foreground flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 flex-none" />
              <span className="truncate">{currentInst.shortName} · Online</span>
            </div>
          </div>
        </aside>

        {/* Main Content Viewport */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 pb-24">
          {view === "home" && (
            role === "student" ? (
              <HomeFeed me={me} data={data} persistData={persistData} toast={toast} onNavigate={go} role={role} />
            ) : (
              <RoleDashboard role={role} data={data} persistData={persistData} toast={toast} setView={go} me={me} />
            )
          )}
          {view === "explore" && <ExplorePeople onNavigate={go} />}
          {view === "events" && <EventsView me={me} data={data} persistData={persistData} toast={toast} />}
          {view === "placement" && <PlacementView me={me} data={data} persistData={persistData} toast={toast} />}
          {view === "skill" && <SkillDiscovery onNavigate={go} />}
          {view === "projects" && <ProjectsView me={me} data={data} persistData={persistData} toast={toast} />}
          {view === "market" && <MarketView me={me} data={data} persistData={persistData} toast={toast} />}
          {view === "lostfound" && <LostFoundView me={me} data={data} persistData={persistData} toast={toast} />}
          {view === "messages" && <MessagesView data={data} persistData={persistData} me={me} />}
          {view === "notifications" && <NotificationsView data={data} persistData={persistData} />}
          {view === "profile" && <ProfileView me={me} updateMe={updateMe} data={data} toast={toast} onNavigate={go} />}
          {view === "settings" && <SettingsView data={data} persistData={persistData} role={role} setRole={setRole} logout={logout} setView={go} theme={theme} toggleTheme={toggleTheme} />}
        </main>
      </div>

      {/* Mobile Bottom Tab Navigation */}
      <nav className="cc-bottomnav cc-mobile-only">
        {[
          ["home", Home, "Feed"],
          ["explore", Compass, "Directory"],
          ["events", Calendar, "Events"],
          ["placement", Briefcase, "Placements"],
          ["profile", Sparkles, "Dossier"],
        ].map(([key, Icon, label]) => (
          <button
            key={key}
            className={cn("cc-bottomtab", view === key && "active")}
            onClick={() => go(key)}
          >
            <Icon size={18} />
            <span>{label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}

/* =========================== VIEWS & BESPOKE ARCHITECTURE =========================== */

/* --------------------------------- 1. Home Feed ------------------------------ */

function HomeFeed({ me, data, persistData, toast, onNavigate, role }) {
  const [draft, setDraft] = useState("");
  const [selectedTag, setSelectedTag] = useState("Update");
  const [commentDraft, setCommentDraft] = useState({});
  const [openComments, setOpenComments] = useState({});

  async function addPost() {
    if (!draft.trim()) return;
    const localId = uid();
    const newPost = {
      id: localId,
      authorEmail: me.email,
      authorName: me.name,
      role: me.role,
      dept: me.dept || "Campus",
      time: "Just now",
      text: draft.trim(),
      tag: selectedTag,
      likedBy: [],
      comments: [],
      savedBy: [],
      commitRef: selectedTag === "Project Update" ? "commit #build-" + uid() : undefined,
    };
    persistData((d) => ({ ...d, posts: [newPost, ...d.posts] }));
    setDraft("");
    toast("Broadcasted to campus bulletin");
    try {
      const res = await apiCreatePost({ text: newPost.text, tag: newPost.tag });
      if (res?.success && res.data) {
        persistData((d) => ({
          ...d,
          posts: d.posts.map((p) => (p.id === localId ? { ...p, id: res.data._id || res.data.id } : p)),
        }));
      }
    } catch (e) {}
  }

  async function toggleLike(id) {
    persistData((d) => ({
      ...d,
      posts: d.posts.map((p) =>
        p.id !== id
          ? p
          : {
              ...p,
              likedBy: p.likedBy.includes(me.email)
                ? p.likedBy.filter((e) => e !== me.email)
                : [...p.likedBy, me.email],
            }
      ),
    }));
    try { await apiToggleLike(id); } catch (e) {}
  }

  function toggleSave(id) {
    persistData((d) => ({
      ...d,
      posts: d.posts.map((p) =>
        p.id !== id
          ? p
          : {
              ...p,
              savedBy: p.savedBy.includes(me.email)
                ? p.savedBy.filter((e) => e !== me.email)
                : [...p.savedBy, me.email],
            }
      ),
    }));
    toast("Saved to your personal dossier");
  }

  async function addComment(id) {
    const text = (commentDraft[id] || "").trim();
    if (!text) return;
    persistData((d) => ({
      ...d,
      posts: d.posts.map((p) =>
        p.id === id ? { ...p, comments: [...p.comments, { a: me.name, t: text }] } : p
      ),
    }));
    setCommentDraft((c) => ({ ...c, [id]: "" }));
    try { await apiAddComment(id, text); } catch (e) {}
  }

  const currentInst = resolveInstitution(me);
  const savedCount = data.posts.filter((p) => p.savedBy.includes(me.email)).length;

  return (
    <div className="space-y-6">
      {/* Institutional Overview / Welcome Banner */}
      <Card className="rounded-xl border border-border bg-card p-5 sm:p-6 shadow-xs relative overflow-hidden">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-5">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 rounded-md bg-muted px-2.5 py-1 text-[11px] font-medium text-muted-foreground mb-2.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              <span>{currentInst.name} · Academic Session 2025–26</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-foreground tracking-tight">
              Welcome back, {me.name.split(" ")[0]}
            </h2>
            <p className="text-muted-foreground text-xs sm:text-sm mt-1 leading-relaxed max-w-lg">
              Official institutional dispatches, academic notices, and placement opportunities across campus.
            </p>

            <div className="flex gap-2 flex-wrap mt-4">
              <Button
                variant="default"
                size="sm"
                className="h-8 rounded-lg text-xs font-semibold gap-1.5"
                onClick={() => onNavigate("events")}
              >
                <Calendar size={13} />
                <span>Campus Calendar</span>
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="h-8 rounded-lg text-xs font-semibold gap-1.5"
                onClick={() => onNavigate("placement")}
              >
                <Briefcase size={13} />
                <span>Active Drives ({data.jobs.length})</span>
              </Button>
            </div>
          </div>

          <div className="flex md:flex-col gap-2.5 flex-wrap flex-none">
            <div className="bg-muted/40 border border-border rounded-lg px-3.5 py-2.5 min-w-[140px]">
              <div className="text-[11px] text-muted-foreground font-medium">Campus Events</div>
              <div className="text-lg font-bold text-foreground mt-0.5">{data.events.length} <span className="text-xs text-muted-foreground font-normal">Active</span></div>
            </div>
            <div className="bg-muted/40 border border-border rounded-lg px-3.5 py-2.5 min-w-[140px]">
              <div className="text-[11px] text-muted-foreground font-medium">Placement Rate</div>
              <div className="text-lg font-bold text-primary mt-0.5">94.2% <span className="text-xs text-muted-foreground font-normal">Registered</span></div>
            </div>
          </div>
        </div>
      </Card>

      {/* Main Grid: Feed + Right Rail */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_310px] gap-6 items-start">
        <div className="space-y-4">
          {/* Post Composer */}
          <Card className="border border-border bg-card p-4 rounded-xl shadow-xs">
            <div className="flex gap-3">
              <CcAvatar name={me.name} size={36} role={me.role} />
              <div className="flex-1">
                <textarea
                  className="cc-textarea resize-none min-h-[64px] text-xs sm:text-sm"
                  rows={2}
                  placeholder={`Share an announcement, academic update, or query with ${currentInst.shortName}…`}
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                />

                <div className="flex items-center justify-between gap-2 mt-3 flex-wrap">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-[11px] font-medium text-muted-foreground mr-1">Category:</span>
                    {["General", "Announcement", "Project Update", "Event"].map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setSelectedTag(t)}
                        className={cn(
                          "px-2.5 py-0.5 rounded-md text-xs font-medium transition-colors border",
                          selectedTag === t
                            ? "bg-primary text-primary-foreground border-primary"
                            : "bg-muted/40 text-muted-foreground border-border hover:bg-muted"
                        )}
                      >
                        {t}
                      </button>
                    ))}
                  </div>

                  <Button
                    variant="default"
                    size="sm"
                    className="h-8 rounded-lg px-3 text-xs font-semibold gap-1.5"
                    onClick={addPost}
                  >
                    <span>Publish</span>
                    <Send size={12} />
                  </Button>
                </div>
              </div>
            </div>
          </Card>

          {/* Feed Stream */}
          <div className="space-y-4">
            {data.posts.map((p) => {
              const liked = p.likedBy.includes(me.email);
              const saved = p.savedBy.includes(me.email);
              const open = !!openComments[p.id];

              // TYPE 1: Official Department Memo / Circular
              if (p.tag === "Announcement" || p.role === "faculty") {
                return (
                  <Card key={p.id} className="rounded-xl border border-border bg-card p-4 sm:p-5 shadow-xs space-y-3">
                    <div className="flex items-center justify-between pb-2.5 border-b border-border/80 text-xs">
                      <div className="flex items-center gap-2 text-foreground font-semibold">
                        <FileText size={14} className="text-primary" />
                        <span>{currentInst.shortName} · Departmental Notice</span>
                      </div>
                      <span className="text-[11px] bg-muted text-muted-foreground px-2 py-0.5 rounded font-mono">
                        {p.refCode || `REF: ${currentInst.shortName}/ACAD/2026`}
                      </span>
                    </div>

                    <div>
                      <div className="flex items-center justify-between gap-2 flex-wrap mb-2">
                        <div className="flex items-center gap-2.5">
                          <CcAvatar name={p.authorName} size={36} role={p.role} />
                          <div>
                            <div className="font-semibold text-xs sm:text-sm text-foreground">{p.authorName}</div>
                            <div className="text-[11px] text-muted-foreground">{p.dept} · {p.time}</div>
                          </div>
                        </div>
                        <span className="text-[10px] font-semibold text-amber-700 dark:text-amber-300 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded">
                          Acknowledgment Requested
                        </span>
                      </div>

                      <p className="text-xs sm:text-sm text-foreground/90 leading-relaxed mt-2.5 bg-muted/30 p-3 rounded-lg border border-border/60">
                        {p.text}
                      </p>

                      <div className="flex items-center justify-between gap-4 mt-3 pt-2.5 border-t border-border/60 text-xs">
                        <button
                          className={cn("cc-like-btn", liked ? "text-primary bg-primary/10 font-semibold" : "text-muted-foreground")}
                          onClick={() => toggleLike(p.id)}
                        >
                          <CheckCheck size={14} />
                          <span>Acknowledged ({p.likedBy.length})</span>
                        </button>
                        <button
                          className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
                          onClick={() => setOpenComments((o) => ({ ...o, [p.id]: !o[p.id] }))}
                        >
                          <MessageCircle size={14} />
                          <span>Queries ({p.comments.length})</span>
                        </button>
                        <button
                          className={cn("ml-auto flex items-center gap-1 text-xs font-medium", saved ? "text-primary" : "text-muted-foreground hover:text-foreground")}
                          onClick={() => toggleSave(p.id)}
                        >
                          <Bookmark size={14} fill={saved ? "currentColor" : "none"} />
                          <span className="hidden sm:inline">Save</span>
                        </button>
                      </div>

                      {open && (
                        <div className="mt-3 pt-3 border-t border-border/60 space-y-2">
                          {p.comments.map((c, i) => (
                            <div key={i} className="flex gap-2 items-start text-xs bg-muted/40 p-2 rounded-lg">
                              <span className="font-semibold text-foreground">{c.a}:</span>
                              <span className="text-foreground/90">{c.t}</span>
                            </div>
                          ))}
                          <div className="flex gap-2">
                            <Input
                              className="h-8 text-xs rounded-lg"
                              placeholder="Submit a question regarding this notice…"
                              value={commentDraft[p.id] || ""}
                              onChange={(e) => setCommentDraft((c) => ({ ...c, [p.id]: e.target.value }))}
                              onKeyDown={(e) => e.key === "Enter" && addComment(p.id)}
                            />
                            <Button size="sm" className="h-8 rounded-lg text-xs font-semibold" onClick={() => addComment(p.id)}>
                              Ask
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>
                  </Card>
                );
              }

              // TYPE 2: Placement Drive Opportunity Spotlight
              if (p.tag === "Placement" || p.role === "placement") {
                return (
                  <Card key={p.id} className="rounded-xl border border-border bg-card p-4 sm:p-5 shadow-xs">
                    <div className="flex justify-between items-start gap-3">
                      <div className="flex gap-3 items-start">
                        <div className="w-10 h-10 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center font-bold text-primary text-sm flex-none">
                          {p.company ? p.company[0] : "P"}
                        </div>
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-semibold text-xs sm:text-sm text-foreground">{p.authorName}</span>
                            <Badge variant="placement" className="text-[10px]">T&P Drive</Badge>
                          </div>
                          <div className="text-[11px] text-muted-foreground mt-0.5">{p.dept} · {p.time}</div>
                        </div>
                      </div>

                      <div className="text-right">
                        <span className="text-[10px] uppercase text-muted-foreground block font-medium">Package</span>
                        <span className="font-bold text-xs sm:text-sm text-foreground">
                          {p.ctc || "₹4.5 – ₹7 LPA"}
                        </span>
                      </div>
                    </div>

                    <div className="mt-3 p-3 rounded-lg bg-muted/30 border border-border/60">
                      <div className="text-xs font-semibold text-foreground mb-1">{p.driveRole || "Campus Recruitment Drive"}</div>
                      <p className="text-xs text-muted-foreground leading-relaxed">{p.text}</p>
                    </div>

                    <div className="flex items-center justify-between gap-3 mt-3.5 pt-2.5 border-t border-border/60">
                      <div className="flex items-center gap-3">
                        <button
                          className={cn("cc-like-btn", liked ? "text-primary bg-primary/10 font-semibold" : "text-muted-foreground")}
                          onClick={() => toggleLike(p.id)}
                        >
                          <Heart size={14} fill={liked ? "currentColor" : "none"} />
                          <span>{p.likedBy.length}</span>
                        </button>
                        <button
                          className="text-xs text-muted-foreground hover:text-foreground font-medium"
                          onClick={() => setOpenComments((o) => ({ ...o, [p.id]: !o[p.id] }))}
                        >
                          {p.comments.length} Comments
                        </button>
                      </div>

                      <Button
                        variant="default"
                        size="sm"
                        className="h-8 rounded-lg text-xs font-semibold gap-1.5"
                        onClick={() => onNavigate("placement")}
                      >
                        <span>Apply via Placement Hub</span>
                        <ArrowRight size={13} />
                      </Button>
                    </div>
                  </Card>
                );
              }

              // TYPE 3: Engineering Build / Project Log
              if (p.tag === "Project Update") {
                return (
                  <Card key={p.id} className="rounded-xl border border-border bg-card p-4 sm:p-5 shadow-xs space-y-3">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-2.5">
                        <CcAvatar name={p.authorName} size={32} role="student" />
                        <div>
                          <div className="font-semibold text-xs text-foreground">{p.authorName}</div>
                          <div className="text-[11px] text-muted-foreground">{p.dept} · {p.time}</div>
                        </div>
                      </div>
                      <span className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground bg-muted px-2 py-0.5 rounded font-mono">
                        <Terminal size={11} />
                        <span>{p.commitRef || "build: v2.4-active"}</span>
                      </span>
                    </div>

                    <p className="text-xs sm:text-sm text-foreground/90 leading-relaxed">{p.text}</p>

                    {p.stack && (
                      <div className="flex gap-1.5 flex-wrap pt-2 border-t border-border/60">
                        {p.stack.map((s) => (
                          <span key={s} className="font-mono text-[10px] bg-muted px-2 py-0.5 rounded text-muted-foreground border border-border/60">
                            {s}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="flex items-center justify-between pt-2 border-t border-border/60 text-xs">
                      <button
                        className={cn("cc-like-btn", liked ? "text-primary bg-primary/10 font-semibold" : "text-muted-foreground")}
                        onClick={() => toggleLike(p.id)}
                      >
                        <Heart size={14} fill={liked ? "currentColor" : "none"} />
                        <span>{p.likedBy.length} Starred</span>
                      </button>
                      <button
                        className="text-xs text-muted-foreground hover:text-foreground font-medium"
                        onClick={() => setOpenComments((o) => ({ ...o, [p.id]: !o[p.id] }))}
                      >
                        {p.comments.length} Reviews
                      </button>
                    </div>
                  </Card>
                );
              }

              // TYPE 4: Standard Campus Update / Event
              return (
                <Card key={p.id} className="rounded-xl border border-border bg-card p-4 sm:p-5 shadow-xs">
                  <div className="flex justify-between items-start gap-2">
                    <div className="flex gap-3 items-center">
                      <CcAvatar name={p.authorName} size={36} role={p.role} />
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-xs sm:text-sm text-foreground">{p.authorName}</span>
                          <RoleBadge role={p.role} />
                        </div>
                        <div className="text-[11px] text-muted-foreground">{p.dept} · {p.time}</div>
                      </div>
                    </div>
                    <Badge variant="outline" className="text-[10px]">{p.tag}</Badge>
                  </div>

                  <p className="text-xs sm:text-sm text-foreground/90 leading-relaxed mt-3">{p.text}</p>

                  <div className="flex items-center justify-between gap-3 mt-3 pt-2.5 border-t border-border/60 text-xs">
                    <button
                      className={cn("cc-like-btn", liked ? "text-primary bg-primary/10 font-semibold" : "text-muted-foreground")}
                      onClick={() => toggleLike(p.id)}
                    >
                      <Heart size={14} fill={liked ? "currentColor" : "none"} />
                      <span>{p.likedBy.length}</span>
                    </button>
                    <button
                      className="text-muted-foreground hover:text-foreground font-medium"
                      onClick={() => setOpenComments((o) => ({ ...o, [p.id]: !o[p.id] }))}
                    >
                      {p.comments.length} Comments
                    </button>
                    <button
                      className={cn("ml-auto flex items-center gap-1", saved ? "text-primary" : "text-muted-foreground hover:text-foreground")}
                      onClick={() => toggleSave(p.id)}
                    >
                      <Bookmark size={14} fill={saved ? "currentColor" : "none"} />
                    </button>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>

        {/* Right Rail */}
        <div className="space-y-4 sticky top-[72px] hidden lg:block">
          {/* Institutional Pass */}
          <Card className="rounded-xl border border-border shadow-xs overflow-hidden bg-card">
            <div className="h-9 bg-muted/60 border-b border-border px-3.5 flex justify-between items-center text-xs">
              <span className="font-semibold text-foreground text-[11px] tracking-wide">
                {currentInst.shortName} Institutional ID
              </span>
              <span className="inline-flex items-center gap-1 text-[10px] text-emerald-600 dark:text-emerald-400 font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                Active
              </span>
            </div>
            <CardContent className="p-3.5">
              <div className="flex items-center gap-3">
                <CcAvatar name={me.name} size={40} role={me.role} />
                <div className="min-w-0">
                  <div className="font-semibold text-xs sm:text-sm text-foreground truncate">{me.name}</div>
                  <div className="text-[11px] text-muted-foreground">ID: #{me.roll}</div>
                  <div className="text-[11px] text-muted-foreground truncate">{me.dept}</div>
                </div>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="w-full mt-3 h-8 rounded-lg text-xs font-medium"
                onClick={() => onNavigate("profile")}
              >
                View Profile Details
              </Button>
            </CardContent>
          </Card>

          {/* Quick Shortcuts */}
          <Card className="rounded-xl border border-border shadow-xs p-3.5 space-y-2">
            <div className="text-[11px] uppercase tracking-wider text-muted-foreground font-semibold">
              Campus Shortcuts
            </div>
            <div className="space-y-1 text-xs">
              <button
                className="w-full text-left p-2 rounded-lg hover:bg-muted/60 transition-colors flex justify-between items-center"
                onClick={() => onNavigate("placement")}
              >
                <span className="text-foreground">Placement Drives</span>
                <span className="font-medium text-[11px] text-primary">{data.jobs.length} open</span>
              </button>
              <button
                className="w-full text-left p-2 rounded-lg hover:bg-muted/60 transition-colors flex justify-between items-center"
                onClick={() => onNavigate("events")}
              >
                <span className="text-foreground">Calendar Registrations</span>
                <span className="font-medium text-[11px] text-primary">{data.myEventIds.length} pass</span>
              </button>
              <button
                className="w-full text-left p-2 rounded-lg hover:bg-muted/60 transition-colors flex justify-between items-center"
                onClick={() => onNavigate("market")}
              >
                <span className="text-foreground">Student Marketplace</span>
                <span className="font-medium text-[11px] text-muted-foreground">{data.market.length} items</span>
              </button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

/* ----------------------------- 2. Campus Directory ---------------------------- */

function ExplorePeople({ onNavigate }) {
  const [q, setQ] = useState("");
  const [selected, setSelected] = useState(null);
  const people = SEED_SKILL_STUDENTS.filter(
    (s) =>
      s.name.toLowerCase().includes(q.toLowerCase()) ||
      s.skills.some((sk) => sk.toLowerCase().includes(q.toLowerCase()))
  );
  const selectedProjects = selected ? SEED_PROJECTS.filter((p) => p.owner === selected.name) : [];

  return (
    <div className="space-y-6">
      <SectionHead
        eyebrow="Institutional Directory"
        title="Campus Directory"
        sub="Search verified profiles, research leads, student developers, and coordinators across Thakur College."
        action={
          selected && (
            <Button variant="outline" size="sm" className="rounded-xl" onClick={() => setSelected(null)}>
              ← Back to directory
            </Button>
          )
        }
      />

      <div className="relative max-w-md">
        <SearchIcon size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <Input
          className="pl-10 h-11 rounded-xl text-sm"
          placeholder="Search by student name or technology (e.g. Java, Docker)…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>

      {selected && (
        <Card className="cc-rise border-2 border-primary/30 rounded-2xl shadow-lg p-6 bg-card">
          <div className="flex justify-between items-start gap-4 flex-wrap">
            <div className="flex gap-4 items-center">
              <CcAvatar name={selected.name} size={60} role="student" />
              <div>
                <div className="flex items-center gap-2 font-display font-bold text-xl text-foreground">
                  {selected.name}
                  {selected.verified && (
                    <Badge variant="success" className="text-[10px] gap-1">
                      <CheckCircle2 size={11} /> Verified Student
                    </Badge>
                  )}
                </div>
                <div className="font-mono text-xs text-muted-foreground mt-0.5">
                  Roll #{selected.roll} · {selected.dept}
                </div>
                <div className="font-mono text-xs text-primary mt-0.5">{selected.email}</div>
              </div>
            </div>
            <Button variant="outline" size="sm" className="rounded-xl" onClick={() => setSelected(null)}>
              Close
            </Button>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-foreground bg-muted/30 p-3.5 rounded-xl border border-border/60">
            {selected.bio}
          </p>

          <div className="mt-4">
            <div className="font-mono text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-2">
              Verified Technical Competencies:
            </div>
            <div className="flex gap-1.5 flex-wrap">
              {selected.skills.map((sk) => (
                <Badge key={sk} variant="outline" className="text-xs px-2.5 py-1 rounded-lg">
                  {sk}
                </Badge>
              ))}
            </div>
          </div>

          <div className="mt-6 pt-5 border-t border-border">
            <div className="font-display font-bold text-sm mb-3">Projects by {selected.name}</div>
            {selectedProjects.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {selectedProjects.map((pr) => (
                  <Card key={pr.id} className="p-3.5 rounded-xl border border-border/80">
                    <div className="font-bold text-sm text-foreground">{pr.title}</div>
                    <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{pr.desc}</p>
                    <div className="flex gap-1.5 flex-wrap mt-2">
                      {pr.need.map((n) => (
                        <span key={n} className="font-mono text-[10px] bg-muted px-1.5 py-0.5 rounded text-muted-foreground">
                          {n}
                        </span>
                      ))}
                    </div>
                  </Card>
                ))}
              </div>
            ) : (
              <Empty title="No public projects">No active projects listed in dossier yet.</Empty>
            )}
          </div>
        </Card>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {people.map((s) => (
          <Card
            key={s.roll}
            className="cc-hover-card p-4 rounded-2xl cursor-pointer flex gap-3.5 items-start"
            onClick={() => setSelected(s)}
          >
            <CcAvatar name={s.name} size={46} role="student" />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5 font-display font-bold text-sm text-foreground truncate">
                {s.name}
                {s.verified && <CheckCircle2 size={13} className="text-emerald-500 flex-none" />}
              </div>
              <div className="font-mono text-[11px] text-muted-foreground mt-0.5">
                #{s.roll} · {s.dept}
              </div>
              <div className="flex gap-1 flex-wrap mt-2.5">
                {s.skills.slice(0, 3).map((sk) => (
                  <Badge key={sk} variant="outline" className="text-[10px] px-1.5 py-0">
                    {sk}
                  </Badge>
                ))}
                {s.skills.length > 3 && (
                  <span className="text-[10px] text-muted-foreground font-mono self-center">
                    +{s.skills.length - 3}
                  </span>
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

/* --------------------------------- 3. Campus Events ------------------------------ */

function EventsView({ me, data, persistData, toast }) {
  const [showForm, setShowForm] = useState(false);
  const [filterTag, setFilterTag] = useState("All");
  const [form, setForm] = useState({
    title: "",
    host: me?.name || "Technical Council",
    date: "25 Oct 2026",
    time: "10:00 AM",
    venue: "Seminar Hall 2",
    cap: 100,
    fee: "Free",
    desc: "",
    tags: "Workshop",
  });

  async function createEvent(e) {
    e.preventDefault();
    if (!form.title.trim()) return;
    const localId = uid();
    const newEvent = {
      id: localId,
      title: form.title,
      host: form.host,
      date: form.date,
      time: form.time,
      venue: form.venue,
      cap: Number(form.cap) || 100,
      registered: 0,
      fee: form.fee,
      desc: form.desc,
      tags: form.tags.split(",").map((t) => t.trim()).filter(Boolean),
    };
    persistData((d) => ({ ...d, events: [newEvent, ...d.events] }));
    setShowForm(false);
    toast("Event scheduled on campus calendar");
    try {
      const res = await apiCreateEvent({
        title: newEvent.title,
        host: newEvent.host,
        date: newEvent.date,
        time: newEvent.time,
        venue: newEvent.venue,
        cap: newEvent.cap,
        fee: newEvent.fee,
        desc: newEvent.desc,
        tags: newEvent.tags,
      });
      if (res?.success && res.data) {
        persistData((d) => ({
          ...d,
          events: d.events.map((ev) => (ev.id === localId ? { ...ev, id: res.data._id || res.data.id } : ev)),
        }));
      }
    } catch (err) {}
  }

  async function toggleRegister(ev) {
    const registered = data.myEventIds.includes(ev.id);
    persistData((d) => ({
      ...d,
      myEventIds: registered ? d.myEventIds.filter((id) => id !== ev.id) : [...d.myEventIds, ev.id],
      events: d.events.map((e) =>
        e.id === ev.id ? { ...e, registered: e.registered + (registered ? -1 : 1) } : e
      ),
    }));
    toast(registered ? `Withdrew from ${ev.title}` : `RSVP confirmed for ${ev.title}`);
    if (!registered) {
      try { await apiRegisterEvent(ev.id || ev._id); } catch (err) {}
    }
  }

  const filtered = filterTag === "All"
    ? data.events
    : data.events.filter((e) => (e.tags || []).some((t) => t.toLowerCase() === filterTag.toLowerCase()));

  return (
    <div className="space-y-6">
      <SectionHead
        eyebrow="Campus Schedule"
        title="Campus Events & Symposia"
        sub="Workshops, national hackathons, cultural festivals, and placement talks at Thakur College."
        action={
          <Button
            variant="default"
            size="sm"
            className="rounded-xl font-bold gap-1.5"
            onClick={() => setShowForm((s) => !s)}
          >
            {showForm ? <X size={14} /> : <Plus size={14} />}
            <span>{showForm ? "Cancel" : "Post Event"}</span>
          </Button>
        }
      />

      <div className="flex gap-2 flex-wrap">
        {["All", "Technical", "Workshop", "Placement", "Online"].map((tag) => (
          <button
            key={tag}
            type="button"
            onClick={() => setFilterTag(tag)}
            className={cn(
              "px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all border",
              filterTag === tag
                ? "bg-primary text-primary-foreground border-primary shadow-xs"
                : "bg-card text-muted-foreground border-border hover:bg-muted"
            )}
          >
            {tag}
          </button>
        ))}
      </div>

      {showForm && (
        <Card className="cc-rise p-6 rounded-2xl border-2 border-primary/30 shadow-lg bg-card">
          <form onSubmit={createEvent} className="space-y-4">
            <div className="font-display font-bold text-lg text-foreground">Schedule New Campus Event</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input required placeholder="Event Title" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} />
              <Input required placeholder="Host / Organizing Body" value={form.host} onChange={(e) => setForm((f) => ({ ...f, host: e.target.value }))} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Input required placeholder="Date (e.g. 25 Oct 2026)" value={form.date} onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))} />
              <Input required placeholder="Time (e.g. 10:00 AM)" value={form.time} onChange={(e) => setForm((f) => ({ ...f, time: e.target.value }))} />
              <Input required placeholder="Venue (e.g. Seminar Hall 2)" value={form.venue} onChange={(e) => setForm((f) => ({ ...f, venue: e.target.value }))} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Input type="number" min={1} placeholder="Capacity limit" value={form.cap} onChange={(e) => setForm((f) => ({ ...f, cap: e.target.value }))} />
              <Input placeholder="Fee (e.g. Free or ₹100)" value={form.fee} onChange={(e) => setForm((f) => ({ ...f, fee: e.target.value }))} />
              <Input placeholder="Tags (comma separated)" value={form.tags} onChange={(e) => setForm((f) => ({ ...f, tags: e.target.value }))} />
            </div>
            <textarea
              required
              className="cc-textarea"
              placeholder="Event description, agenda and prerequisites…"
              value={form.desc}
              onChange={(e) => setForm((f) => ({ ...f, desc: e.target.value }))}
            />
            <Button type="submit" className="rounded-xl font-bold">
              Publish Event to Campus Calendar
            </Button>
          </form>
        </Card>
      )}

      {/* Ticket-Inspired Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filtered.map((ev) => {
          const registered = data.myEventIds.includes(ev.id);
          const full = ev.registered >= ev.cap;
          const pct = Math.round((ev.registered / (ev.cap || 1)) * 100);
          const tags = ev.tags || [];

          return (
            <Card
              key={ev.id}
              className="rounded-2xl border border-border/80 shadow-sm hover:shadow-lg transition-all duration-200 overflow-hidden flex flex-col justify-between"
            >
              <div className="p-5">
                <div className="flex justify-between items-start gap-3">
                  <div className="flex gap-3 items-center">
                    <div className="w-12 h-13 rounded-xl bg-primary/10 border border-primary/20 flex flex-col items-center justify-center flex-none text-primary">
                      <span className="font-mono text-[9px] uppercase font-bold tracking-widest">
                        {ev.date.split(" ")[1] || "OCT"}
                      </span>
                      <span className="font-display font-black text-lg leading-none">
                        {ev.date.split(" ")[0] || "25"}
                      </span>
                    </div>
                    <div>
                      <h3 className="font-display font-bold text-base text-foreground leading-snug">
                        {ev.title}
                      </h3>
                      <div className="text-xs text-muted-foreground mt-0.5">
                        Hosted by <span className="font-semibold text-foreground/80">{ev.host}</span>
                      </div>
                    </div>
                  </div>

                  <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-full bg-muted border border-border text-foreground flex-none">
                    {ev.fee}
                  </span>
                </div>

                <p className="text-xs text-muted-foreground mt-3 leading-relaxed">
                  {ev.desc}
                </p>

                <div className="flex items-center gap-3 text-xs text-muted-foreground mt-3 font-medium flex-wrap">
                  <span className="flex items-center gap-1"><MapPin size={12} className="text-primary" /> {ev.venue}</span>
                  <span className="flex items-center gap-1"><Clock size={12} /> {ev.time}</span>
                </div>

                <div className="mt-4 pt-3 border-t border-border/60">
                  <div className="flex justify-between text-[11px] text-muted-foreground font-mono mb-1.5">
                    <span>{ev.registered} of {ev.cap} registered</span>
                    <span className="font-bold text-foreground">{pct}% full</span>
                  </div>
                  <ProgressBar value={pct} color={pct > 85 ? "hsl(38 92% 50%)" : undefined} />
                </div>

                <div className="flex gap-1.5 flex-wrap mt-3.5">
                  {tags.map((t) => (
                    <Badge key={t} variant="secondary" className="text-[10px] rounded-md">
                      {t}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="p-4 pt-3 bg-muted/20 cc-ticket-stub flex items-center justify-between">
                <span className="text-[11px] text-muted-foreground font-mono">
                  {registered ? "✓ Pass issued to your dossier" : full ? "Capacity reached" : "Open for registration"}
                </span>
                <Button
                  disabled={!registered && full}
                  variant={registered ? "destructive" : "default"}
                  size="sm"
                  className="rounded-xl text-xs font-bold px-4"
                  onClick={() => toggleRegister(ev)}
                >
                  {registered ? "Cancel RSVP" : full ? "Waitlist" : "Register Now"}
                </Button>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

/* --------------------------------- 4. Placement Hub ------------------------------ */

function PlacementView({ me, data, persistData, toast }) {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    company: "",
    role: "",
    ctc: "",
    type: "Full-time",
    deadline: "28 Jul 2026",
    location: "Mumbai / Hybrid",
    criteria: "60%+ throughout",
  });

  async function createJob(e) {
    e.preventDefault();
    if (!form.company.trim() || !form.role.trim()) return;
    const localId = uid();
    const newJob = {
      id: localId,
      company: form.company,
      role: form.role,
      ctc: form.ctc,
      type: form.type,
      deadline: form.deadline,
      applicants: 0,
      location: form.location,
      criteria: form.criteria,
    };
    persistData((d) => ({ ...d, jobs: [newJob, ...d.jobs] }));
    setShowForm(false);
    toast("Placement drive posted to institutional board");
    try {
      const res = await apiCreateJob({
        company: newJob.company,
        role: newJob.role,
        ctc: newJob.ctc,
        type: newJob.type,
        deadline: newJob.deadline,
        location: form.location,
      });
      if (res?.success && res.data) {
        persistData((d) => ({
          ...d,
          jobs: d.jobs.map((j) => (j.id === localId ? { ...j, id: res.data._id || res.data.id } : j)),
        }));
      }
    } catch (err) {}
  }

  async function apply(job) {
    if (data.myApplications.includes(job.id)) return;
    persistData((d) => ({
      ...d,
      myApplications: [...d.myApplications, job.id],
      jobs: d.jobs.map((j) => (j.id === job.id ? { ...j, applicants: j.applicants + 1 } : j)),
    }));
    toast(`Dossier submitted to ${job.company} (${job.role})`);
    try {
      await apiApplyJob(job.id || job._id, { studentName: me?.name, studentRoll: me?.roll });
    } catch (err) {}
  }

  return (
    <div className="space-y-6">
      <SectionHead
        eyebrow="Career & Training Directorate"
        title="Placement Hub & Drives"
        sub="Official campus recruitment opportunities, technical internships, and corporate CTC packages."
        action={
          <Button
            variant="default"
            size="sm"
            className="rounded-xl font-bold gap-1.5"
            onClick={() => setShowForm((s) => !s)}
          >
            {showForm ? <X size={14} /> : <Plus size={14} />}
            <span>{showForm ? "Cancel" : "Post Drive"}</span>
          </Button>
        }
      />

      {/* BESPOKE METRIC BRIEFING STRIP (Replaces repetitive 4-card rows) */}
      <div className="cc-briefing-strip">
        <div className="cc-briefing-primary">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="font-mono text-[10px] uppercase font-bold text-primary tracking-wider">
                PLACEMENT INTELLIGENCE
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            </div>
            <div className="font-display text-3xl font-black text-foreground">94.2% Batch Placed</div>
            <div className="text-xs text-muted-foreground mt-1">
              Active Recruitment Cycle (Term II) · 128 confirmed corporate offers
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-border/60 flex items-center gap-4 text-xs font-mono text-muted-foreground">
            <span>Core: 32%</span>
            <span>·</span>
            <span>FinTech: 44%</span>
            <span>·</span>
            <span className="text-primary font-bold">Cloud/SaaS: 24%</span>
          </div>
        </div>

        <div className="cc-briefing-secondary">
          <div>
            <div className="font-mono text-[10.5px] uppercase text-muted-foreground">Open Drives</div>
            <div className="font-display text-2xl font-black text-foreground mt-0.5">{data.jobs.length} Active</div>
            <div className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">+2 this week</div>
          </div>
          <div>
            <div className="font-mono text-[10.5px] uppercase text-muted-foreground">Applications</div>
            <div className="font-display text-2xl font-black text-foreground mt-0.5">{data.myApplications.length} Submitted</div>
            <div className="text-[11px] text-muted-foreground">Active in pipeline</div>
          </div>
          <div>
            <div className="font-mono text-[10.5px] uppercase text-muted-foreground">Peak Package</div>
            <div className="font-display text-2xl font-black text-amber-600 dark:text-amber-400 mt-0.5">₹14.2 LPA</div>
            <div className="text-[11px] text-muted-foreground">Avg: ₹5.8 LPA</div>
          </div>
        </div>
      </div>

      {showForm && (
        <Card className="cc-rise p-6 rounded-2xl border-2 border-primary/30 shadow-lg bg-card">
          <form onSubmit={createJob} className="space-y-4">
            <div className="font-display font-bold text-lg text-foreground">Post New Placement / Internship Drive</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input required placeholder="Company Name (e.g. Google, Infosys)" value={form.company} onChange={(e) => setForm((f) => ({ ...f, company: e.target.value }))} />
              <Input required placeholder="Designation / Role" value={form.role} onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Input required placeholder="Package / CTC (e.g. ₹7.5 LPA)" value={form.ctc} onChange={(e) => setForm((f) => ({ ...f, ctc: e.target.value }))} />
              <select className="cc-select" value={form.type} onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}>
                <option>Full-time</option>
                <option>Internship</option>
                <option>Internship+PPO</option>
              </select>
              <Input required placeholder="Deadline (e.g. 28 Jul 2026)" value={form.deadline} onChange={(e) => setForm((f) => ({ ...f, deadline: e.target.value }))} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input placeholder="Location (e.g. Mumbai / Hybrid)" value={form.location} onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))} />
              <Input placeholder="Eligibility criteria" value={form.criteria} onChange={(e) => setForm((f) => ({ ...f, criteria: e.target.value }))} />
            </div>
            <Button type="submit" className="rounded-xl font-bold">
              Dispatch Drive to Eligible Batches
            </Button>
          </form>
        </Card>
      )}

      {/* Drives Cards Grid */}
      <div className="space-y-3.5">
        {data.jobs.map((j) => {
          const applied = data.myApplications.includes(j.id);
          return (
            <Card
              key={j.id}
              className="p-5 rounded-2xl border border-border/80 shadow-sm hover:shadow-md transition-all duration-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
            >
              <div className="flex gap-4 items-start">
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center font-display font-black text-white text-base shadow-sm flex-none"
                  style={{ background: avatarColor(j.company) }}
                >
                  {j.company[0]}
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-display font-bold text-base text-foreground">{j.company}</h3>
                    <Badge variant="secondary" className="text-[10px]">{j.type}</Badge>
                    {applied && <Badge variant="success" className="text-[10px]">Applied ✓</Badge>}
                  </div>
                  <div className="text-sm font-semibold text-foreground/90 mt-0.5">{j.role}</div>
                  <div className="flex items-center gap-3 text-xs text-muted-foreground mt-1.5 flex-wrap">
                    <span>Deadline: <strong className="text-foreground">{j.deadline}</strong></span>
                    <span>·</span>
                    <span>{j.applicants} applicants</span>
                    <span>·</span>
                    <span>{j.location || "On-Campus"}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end border-t sm:border-t-0 pt-3 sm:pt-0 border-border/60">
                <div className="text-left sm:text-right">
                  <div className="font-mono text-[10px] uppercase text-muted-foreground">Compensation</div>
                  <div className="font-display font-black text-lg text-amber-600 dark:text-amber-400">
                    {j.ctc}
                  </div>
                </div>

                <Button
                  disabled={applied}
                  variant={applied ? "outline" : "default"}
                  size="sm"
                  className={cn(
                    "rounded-xl font-bold px-5 text-xs h-10",
                    applied && "border-emerald-500/40 text-emerald-600 dark:text-emerald-400"
                  )}
                  onClick={() => apply(j)}
                >
                  {applied ? "Application Sent" : "Apply with Dossier"}
                </Button>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

/* ----------------------------- 5. Skill Discovery ----------------------------- */

function SkillDiscovery({ onNavigate }) {
  const [filter, setFilter] = useState("");
  const filtered = SEED_SKILL_STUDENTS.filter(
    (s) => !filter || s.skills.some((sk) => sk.toLowerCase().includes(filter.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      <SectionHead
        eyebrow="Academic Registry"
        title="Skill Discovery Matrix"
        sub="Search students by verified technical stack for faculty research projects, hackathons, and placement profiling."
      />

      <div className="relative max-w-md">
        <Award size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <Input
          className="pl-10 h-11 rounded-xl text-sm"
          placeholder="Filter by skill (e.g. Spring Boot, Docker, React, Python)…"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((s) => (
          <Card
            key={s.roll}
            className="cc-hover-card p-5 rounded-2xl flex flex-col justify-between"
          >
            <div>
              <div className="flex justify-between items-start">
                <CcAvatar name={s.name} size={42} role="student" />
                {s.verified && (
                  <Badge variant="success" className="text-[10px] gap-1">
                    <CheckCircle2 size={10} /> Verified
                  </Badge>
                )}
              </div>
              <div className="font-display font-bold text-base text-foreground mt-3">{s.name}</div>
              <div className="font-mono text-xs text-muted-foreground">Roll #{s.roll} · {s.dept}</div>
              <p className="text-xs text-muted-foreground mt-2 line-clamp-2">{s.bio}</p>

              <div className="flex gap-1.5 flex-wrap mt-3">
                {s.skills.map((sk) => (
                  <Badge key={sk} variant="outline" className="text-[10px] px-2 py-0.5">
                    {sk}
                  </Badge>
                ))}
              </div>
            </div>

            <div className="pt-4 mt-4 border-t border-border/60 flex items-center justify-between text-xs text-muted-foreground font-mono">
              <span>{s.projects} Projects on record</span>
              <span className="text-primary font-bold cursor-pointer hover:underline">Contact →</span>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

/* ----------------------------- 6. Collaboration Hub --------------------------- */

function ProjectsView({ me, data, persistData, toast }) {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: "", need: "", desc: "", seats: 3 });

  async function join(p) {
    if (p.joinedBy.includes(me.email)) return;
    persistData((d) => ({
      ...d,
      projects: d.projects.map((x) =>
        x.id === p.id ? { ...x, joinedBy: [...x.joinedBy, me.email], members: x.members + 1 } : x
      ),
    }));
    toast(`Joined project team for ${p.title}`);
    try { await apiJoinProject(p.id || p._id); } catch (e) {}
  }

  async function createProject(e) {
    e.preventDefault();
    if (!form.title.trim()) return;
    const localId = uid();
    const newPr = {
      id: localId,
      title: form.title,
      owner: me.name,
      need: form.need.split(",").map((s) => s.trim()).filter(Boolean),
      members: 1,
      seats: Number(form.seats) || 3,
      desc: form.desc,
      joinedBy: [],
    };
    persistData((d) => ({ ...d, projects: [newPr, ...d.projects] }));
    setForm({ title: "", need: "", desc: "", seats: 3 });
    setShowForm(false);
    toast("Capstone project published to collaboration board");
    try {
      const res = await apiCreateProject({
        title: newPr.title,
        desc: newPr.desc,
        need: newPr.need,
        seats: newPr.seats,
      });
      if (res?.success && res.data) {
        persistData((d) => ({
          ...d,
          projects: d.projects.map((pr) => (pr.id === localId ? { ...pr, id: res.data._id || res.data.id } : pr)),
        }));
      }
    } catch (err) {}
  }

  return (
    <div className="space-y-6">
      <SectionHead
        eyebrow="Peer Teaming"
        title="Project Collaboration Hub"
        sub="Find co-founders, teammates, and contributors for capstones, research papers, and hackathons."
        action={
          <Button
            variant="default"
            size="sm"
            className="rounded-xl font-bold gap-1.5"
            onClick={() => setShowForm((s) => !s)}
          >
            {showForm ? <X size={14} /> : <Plus size={14} />}
            <span>{showForm ? "Cancel" : "Post Project"}</span>
          </Button>
        }
      />

      {showForm && (
        <Card className="cc-rise p-6 rounded-2xl border-2 border-primary/30 shadow-lg bg-card">
          <form onSubmit={createProject} className="space-y-3.5">
            <div className="font-display font-bold text-lg text-foreground">Initiate Team Collaboration</div>
            <Input required placeholder="Project Title" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} />
            <Input placeholder="Skills needed (comma separated, e.g. React, Spring Boot, PyTorch)" value={form.need} onChange={(e) => setForm((f) => ({ ...f, need: e.target.value }))} />
            <textarea className="cc-textarea" placeholder="Project overview, architecture & requirements…" value={form.desc} onChange={(e) => setForm((f) => ({ ...f, desc: e.target.value }))} />
            <div className="flex gap-3 items-center">
              <Input type="number" min={1} max={10} className="max-w-[140px]" placeholder="Total seats" value={form.seats} onChange={(e) => setForm((f) => ({ ...f, seats: e.target.value }))} />
              <Button type="submit" className="rounded-xl font-bold">Publish to Board</Button>
            </div>
          </form>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {data.projects.map((p) => {
          const joined = p.joinedBy.includes(me.email);
          const full = p.members >= p.seats;

          return (
            <Card
              key={p.id}
              className="cc-card-pin p-5 rounded-2xl border border-border/80 shadow-sm hover:shadow-md transition-all duration-200 flex flex-col justify-between"
              style={{ "--stripe": "hsl(268 85% 62%)" }}
            >
              <div>
                <div className="flex justify-between items-start gap-2">
                  <h3 className="font-display font-bold text-base text-foreground leading-snug">{p.title}</h3>
                  <Badge variant="outline" className="font-mono text-[10.5px] flex-none">
                    {p.members} / {p.seats} Seats
                  </Badge>
                </div>
                <div className="text-xs text-muted-foreground mt-1">
                  Lead by <span className="font-semibold text-foreground/80">{p.owner}</span>
                </div>
                <p className="text-xs text-muted-foreground mt-2.5 leading-relaxed">{p.desc}</p>

                <div className="flex gap-1.5 flex-wrap mt-3.5">
                  {p.need.map((n) => (
                    <Badge key={n} variant="secondary" className="text-[10px] rounded-md">
                      {n}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="pt-4 mt-4 border-t border-border/60">
                <Button
                  disabled={joined || full}
                  variant={joined ? "outline" : "default"}
                  size="sm"
                  className={cn("w-full rounded-xl text-xs font-bold", joined && "text-emerald-600 border-emerald-500/40")}
                  onClick={() => join(p)}
                >
                  {joined ? "Joined Team ✓" : full ? "Team Quota Reached" : "Request to Join Team"}
                </Button>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

/* ----------------------------- 7. Student Marketplace (Classifieds) ----------- */

function MarketView({ me, data, persistData, toast }) {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: "", price: "", cond: "Like New", cat: "Books", desc: "" });

  async function sell(e) {
    e.preventDefault();
    if (!form.title.trim() || !form.price.trim()) return;
    const localId = uid();
    const newItem = {
      id: localId,
      title: form.title,
      price: form.price,
      seller: me.name,
      cond: form.cond,
      cat: form.cat,
      badge: "Campus Verified",
      desc: form.desc || "Available for inspection in IT Lab 3 or Canteen.",
    };
    persistData((d) => ({ ...d, market: [newItem, ...d.market] }));
    setShowForm(false);
    toast("Item published to Campus Classifieds");
    try {
      const res = await apiCreateMarketItem({
        title: newItem.title,
        price: newItem.price,
        cond: newItem.cond,
        cat: newItem.cat,
      });
      if (res?.success && res.data) {
        persistData((d) => ({
          ...d,
          market: d.market.map((m) => (m.id === localId ? { ...m, id: res.data._id || res.data.id } : m)),
        }));
      }
    } catch (err) {}
  }

  async function remove(id) {
    persistData((d) => ({ ...d, market: d.market.filter((m) => m.id !== id) }));
    toast("Item marked as exchanged / sold");
    try { await apiMarkItemSold(id); } catch (err) {}
  }

  return (
    <div className="space-y-6">
      <SectionHead
        eyebrow="Campus Swap Shop"
        title="Student Classifieds & Market"
        sub="Textbooks, scientific calculators, engineering drafting gear, and peripherals exchanged between Thakur College batches."
        action={
          <Button
            variant="default"
            size="sm"
            className="rounded-xl font-bold gap-1.5"
            onClick={() => setShowForm((s) => !s)}
          >
            {showForm ? <X size={14} /> : <Plus size={14} />}
            <span>{showForm ? "Cancel" : "Post Classified"}</span>
          </Button>
        }
      />

      {showForm && (
        <Card className="cc-rise p-6 rounded-2xl border-2 border-primary/30 shadow-lg bg-card">
          <form onSubmit={sell} className="space-y-3.5">
            <div className="font-display font-bold text-lg text-foreground">Post Classified Listing</div>
            <Input required placeholder="Item Title (e.g. Silberschatz Operating Systems)" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Input required placeholder="Price (₹, e.g. 350)" value={form.price} onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))} />
              <select className="cc-select" value={form.cond} onChange={(e) => setForm((f) => ({ ...f, cond: e.target.value }))}>
                <option>Like New</option>
                <option>Good</option>
                <option>Fair</option>
              </select>
              <select className="cc-select" value={form.cat} onChange={(e) => setForm((f) => ({ ...f, cat: e.target.value }))}>
                <option>Books</option>
                <option>Electronics</option>
                <option>Stationery</option>
                <option>Apparel</option>
                <option>Other</option>
              </select>
            </div>
            <Button type="submit" className="rounded-xl font-bold">Publish Listing</Button>
          </form>
        </Card>
      )}

      {/* Classified Index Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {data.market.map((m) => (
          <div key={m.id} className="cc-classified-card p-5">
            <div>
              <div className="flex justify-between items-start gap-2 mb-2">
                <span className="font-mono text-[10px] uppercase font-bold text-muted-foreground bg-muted px-2 py-0.5 rounded">
                  {m.cat}
                </span>
                <span className="cc-price-stamp">{m.price}</span>
              </div>

              <h3 className="font-display font-bold text-base text-foreground mt-2 line-clamp-1">{m.title}</h3>
              <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                <span>By <strong className="text-foreground">{m.seller}</strong></span>
                <span>·</span>
                <span className="text-primary font-medium">{m.cond}</span>
              </div>

              <p className="text-xs text-muted-foreground mt-2.5 line-clamp-2 leading-relaxed bg-muted/20 p-2.5 rounded-xl border border-border/60">
                {m.desc || "Verified student listing. Available for physical inspection."}
              </p>
            </div>

            <div className="pt-4 mt-4 border-t border-border/60">
              {m.seller === me.name ? (
                <Button variant="destructive" size="sm" className="w-full rounded-xl text-xs font-bold" onClick={() => remove(m.id)}>
                  Mark Exchanged / Remove
                </Button>
              ) : (
                <Button variant="outline" size="sm" className="w-full rounded-xl text-xs font-bold" onClick={() => toast(`Inquiry dispatched to ${m.seller}`)}>
                  Inquire via Message
                </Button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ----------------------------- 8. Lost & Found (Incident Log) ------------------ */

function LostFoundView({ me, data, persistData, toast }) {
  const [showForm, setShowForm] = useState(false);
  const [tab, setTab] = useState("All");
  const [form, setForm] = useState({ type: "Lost", item: "", where: "", desc: "" });

  async function report(e) {
    e.preventDefault();
    if (!form.item.trim()) return;
    const localId = uid();
    const newLF = {
      id: localId,
      code: "INC-26-" + Math.floor(100 + Math.random() * 900),
      type: form.type,
      item: form.item,
      where: form.where || "Central Campus",
      when: "Today",
      by: me.name,
      status: "Open",
      desc: form.desc || "Lodged in active campus security ledger.",
    };
    persistData((d) => ({ ...d, lostFound: [newLF, ...d.lostFound] }));
    setShowForm(false);
    toast("Incident registered with Security Desk");
    try {
      const res = await apiReportLostFound({
        type: newLF.type,
        item: newLF.item,
        where: newLF.where,
        when: newLF.when,
        by: newLF.by,
      });
      if (res?.success && res.data) {
        persistData((d) => ({
          ...d,
          lostFound: d.lostFound.map((l) => (l.id === localId ? { ...l, id: res.data._id || res.data.id } : l)),
        }));
      }
    } catch (err) {}
  }

  async function resolve(id) {
    persistData((d) => ({
      ...d,
      lostFound: d.lostFound.map((l) => (l.id === id ? { ...l, status: "Resolved" } : l)),
    }));
    toast("Incident marked: Resolved & Verified");
    try { await apiUpdateLostFoundStatus(id, "Resolved"); } catch (err) {}
  }

  const items = tab === "All"
    ? data.lostFound
    : data.lostFound.filter((l) => l.type.toLowerCase() === tab.toLowerCase());

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <SectionHead
        eyebrow="Campus Security & Custody"
        title="Lost & Found Incident Registry"
        sub="Security desk incident log for lost, found, and deposited student property."
        action={
          <Button
            variant="default"
            size="sm"
            className="rounded-xl font-bold gap-1.5"
            onClick={() => setShowForm((s) => !s)}
          >
            {showForm ? <X size={14} /> : <Plus size={14} />}
            <span>{showForm ? "Cancel" : "File Incident"}</span>
          </Button>
        }
      />

      <div className="flex gap-2">
        {["All", "Lost", "Found"].map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={cn(
              "px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all border",
              tab === t
                ? "bg-primary text-primary-foreground border-primary"
                : "bg-card text-muted-foreground border-border hover:bg-muted"
            )}
          >
            {t} Log Entries
          </button>
        ))}
      </div>

      {showForm && (
        <Card className="cc-rise p-6 rounded-2xl border-2 border-primary/30 shadow-lg bg-card">
          <form onSubmit={report} className="space-y-3.5">
            <div className="font-display font-bold text-lg text-foreground">File Incident Report</div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <select className="cc-select" value={form.type} onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}>
                <option>Lost</option>
                <option>Found</option>
              </select>
              <div className="sm:col-span-2">
                <Input required placeholder="Item Specification (e.g. Casio fx-991EX)" value={form.item} onChange={(e) => setForm((f) => ({ ...f, item: e.target.value }))} />
              </div>
            </div>
            <Input placeholder="Location last spotted or deposited (e.g. Lab 3, Canteen)" value={form.where} onChange={(e) => setForm((f) => ({ ...f, where: e.target.value }))} />
            <Button type="submit" className="rounded-xl font-bold">Lodge Report with Security</Button>
          </form>
        </Card>
      )}

      {/* Incident Log Cards */}
      <div className="space-y-3">
        {items.map((l) => (
          <div key={l.id} className="cc-incident-card">
            <div className="flex gap-3.5 items-start">
              <div
                className={cn(
                  "w-12 h-12 rounded-xl flex flex-col items-center justify-center font-mono font-bold text-[10px] flex-none",
                  l.type === "Lost"
                    ? "bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30"
                    : "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30"
                )}
              >
                <span>{l.type.toUpperCase()}</span>
                <span className="text-[9px] opacity-70">REPORT</span>
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[10px] font-bold text-muted-foreground">{l.code || "INC-2026"}</span>
                  <span className="opacity-40">·</span>
                  <span className="font-display font-bold text-sm text-foreground">{l.item}</span>
                </div>
                <div className="text-xs text-muted-foreground mt-0.5">
                  Spotted at <strong className="text-foreground/90">{l.where}</strong> · {l.when} · Filed by {l.by}
                </div>
                {l.desc && <p className="text-xs text-muted-foreground mt-1">{l.desc}</p>}
              </div>
            </div>

            <div className="flex items-center gap-2 self-end sm:self-auto">
              <Badge variant={l.status === "Resolved" ? "success" : "outline"} className="text-xs font-mono">
                {l.status}
              </Badge>
              {l.status === "Open" && (
                <Button variant="outline" size="sm" className="rounded-xl text-xs font-bold" onClick={() => resolve(l.id)}>
                  Mark Claimed
                </Button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ----------------------------- 9. Direct Messages ----------------------------- */

function MessagesView({ data, persistData, me }) {
  const [active, setActive] = useState(0);
  const [draft, setDraft] = useState("");
  const thread = data.threads[active] || data.threads[0];

  function send() {
    if (!draft.trim() || !thread) return;
    persistData((d) => ({
      ...d,
      threads: d.threads.map((t, i) =>
        i === active ? { ...t, messages: [...t.messages, { from: "me", text: draft.trim() }] } : t
      ),
    }));
    setDraft("");
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <SectionHead
        eyebrow="Direct Communications"
        title="Direct Messages"
        sub="Encrypted peer communications between students, faculty advisors, and placement coordinators."
      />

      <Card className="rounded-2xl border border-border/80 shadow-md overflow-hidden flex flex-col md:flex-row min-h-[480px]">
        <div className="w-full md:w-64 border-b md:border-b-0 md:border-r border-border bg-card/50 flex-none p-2 space-y-1">
          <div className="font-mono text-[10px] uppercase font-bold text-muted-foreground px-3 py-2">
            Active Conversations
          </div>
          {data.threads.map((t, i) => (
            <div
              key={t.id}
              onClick={() => setActive(i)}
              className={cn(
                "p-3 rounded-xl cursor-pointer transition-all flex items-center gap-3",
                i === active
                  ? "bg-accent text-foreground font-semibold shadow-sm"
                  : "hover:bg-muted/50 text-muted-foreground"
              )}
            >
              <CcAvatar name={t.name} size={36} />
              <div className="min-w-0 flex-1">
                <div className="text-xs font-bold text-foreground truncate">{t.name}</div>
                <div className="text-[11px] text-muted-foreground truncate">
                  {t.messages[t.messages.length - 1]?.text}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="flex-1 flex flex-col bg-card">
          <div className="p-4 border-b border-border flex items-center gap-3">
            <CcAvatar name={thread.name} size={36} />
            <div>
              <div className="font-display font-bold text-sm text-foreground">{thread.name}</div>
              <div className="text-[10px] font-mono text-muted-foreground">{thread.role || "Campus Member"}</div>
            </div>
          </div>

          <div className="flex-1 p-4 overflow-y-auto max-h-[340px] space-y-3">
            {thread.messages.map((m, i) => (
              <div key={i} className={cn("flex", m.from === "me" ? "justify-end" : "justify-start")}>
                <div
                  className={cn(
                    "px-4 py-2.5 rounded-2xl text-xs max-w-[80%] leading-relaxed shadow-sm",
                    m.from === "me"
                      ? "bg-primary text-primary-foreground rounded-br-xs"
                      : "bg-muted text-foreground rounded-bl-xs"
                  )}
                >
                  {m.text}
                </div>
              </div>
            ))}
          </div>

          <div className="p-3 border-t border-border flex gap-2">
            <Input
              className="rounded-xl text-xs"
              placeholder={`Message ${thread.name}…`}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && send()}
            />
            <Button variant="default" size="icon" className="rounded-xl flex-none" onClick={send}>
              <Send size={14} />
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}

/* ----------------------------- 10. Notifications ------------------------------ */

function NotificationsView({ data, persistData }) {
  function markRead(id) {
    persistData((d) => ({
      ...d,
      notifications: d.notifications.map((n) => (n.id === id ? { ...n, unread: false } : n)),
    }));
  }

  function markAllRead() {
    persistData((d) => ({
      ...d,
      notifications: d.notifications.map((n) => ({ ...n, unread: false })),
    }));
  }

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <SectionHead
        eyebrow="Broadcast Center"
        title="Institutional Notifications"
        sub="Timely alerts regarding examination schedules, placement shortlisted profiles, and club activities."
        action={
          <Button variant="outline" size="sm" className="rounded-xl text-xs font-semibold" onClick={markAllRead}>
            Mark all as read
          </Button>
        }
      />

      <div className="space-y-2.5">
        {data.notifications.map((n) => (
          <Card
            key={n.id}
            onClick={() => markRead(n.id)}
            className={cn(
              "p-4 rounded-2xl cursor-pointer transition-all duration-200 border flex items-start gap-3.5",
              n.unread
                ? "bg-card border-l-4 border-l-primary border-border/80 shadow-sm"
                : "bg-card/60 border-border/60 opacity-80"
            )}
          >
            <div className={cn("w-2 h-2 rounded-full mt-1.5 flex-none", n.unread ? "bg-primary animate-ping" : "bg-muted-foreground/30")} />
            <div className="flex-1">
              <div className="text-xs sm:text-sm text-foreground leading-relaxed">{n.text}</div>
              <div className="font-mono text-[10.5px] text-muted-foreground mt-1">{n.time}</div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

/* ----------------------------- 11. Profile Dossier ---------------------------- */

function ProfileView({ me, updateMe, data, toast, onNavigate }) {
  const [bio, setBio] = useState(me.bio || "");
  const [skillsText, setSkillsText] = useState((me.skills || []).join(", "));
  const [editing, setEditing] = useState(false);
  const mySaved = data.posts.filter((p) => p.savedBy.includes(me.email));

  function save() {
    updateMe({
      bio,
      skills: skillsText.split(",").map((s) => s.trim()).filter(Boolean),
    });
    setEditing(false);
    toast("Institutional dossier synchronized");
  }

  return (
    <div className="space-y-6">
      <SectionHead
        eyebrow="Student Registry"
        title="My Student Dossier"
        sub="Verified academic profile, credentials, and listed competencies visible to placement recruiters."
      />

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_310px] gap-6 items-start">
        <div className="space-y-6">
          <Card className="rounded-2xl border border-border/80 shadow-md overflow-hidden">
            <div className="h-28 bg-gradient-to-r from-slate-900 via-primary to-indigo-800 relative">
              <div className="absolute top-3 right-3 font-mono text-[10px] font-bold text-white/80 bg-black/30 backdrop-blur px-2.5 py-1 rounded-md">
                TCSC VERIFIED
              </div>
            </div>
            <CardContent className="p-6 pt-0 relative">
              <div className="flex justify-between items-end -mt-12 mb-4 flex-wrap gap-4">
                <CcAvatar name={me.name} size={76} role={me.role} />
                {!editing ? (
                  <Button variant="outline" size="sm" className="rounded-xl font-bold" onClick={() => setEditing(true)}>
                    Edit Profile
                  </Button>
                ) : (
                  <div className="flex gap-2">
                    <Button variant="default" size="sm" className="rounded-xl font-bold" onClick={save}>Save</Button>
                    <Button variant="outline" size="sm" className="rounded-xl" onClick={() => setEditing(false)}>Cancel</Button>
                  </div>
                )}
              </div>

              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="font-display font-extrabold text-xl text-foreground">{me.name}</h2>
                  <RoleBadge role={me.role} />
                </div>
                <div className="font-mono text-xs text-muted-foreground mt-1">
                  Roll #{me.roll} · {me.dept} · {me.email}
                </div>
              </div>

              {!editing ? (
                <div className="mt-4">
                  <p className="text-sm text-foreground/90 leading-relaxed bg-muted/30 p-3.5 rounded-xl border border-border/60">
                    {me.bio || "No biography added yet."}
                  </p>
                  <div className="mt-4">
                    <div className="font-mono text-[10.5px] uppercase font-bold text-muted-foreground mb-2">
                      Listed Technical Proficiencies:
                    </div>
                    <div className="flex gap-1.5 flex-wrap">
                      {(me.skills || []).map((s) => (
                        <Badge key={s} variant="success" className="text-xs py-1 px-2.5 rounded-lg gap-1">
                          <Check size={11} /> {s}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="mt-4 space-y-3">
                  <div>
                    <label className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider block mb-1">
                      Bio Statement
                    </label>
                    <textarea className="cc-textarea" value={bio} onChange={(e) => setBio(e.target.value)} />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider block mb-1">
                      Skills (Comma separated)
                    </label>
                    <Input value={skillsText} onChange={(e) => setSkillsText(e.target.value)} />
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <div>
            <h3 className="font-display font-bold text-base text-foreground mb-3">Saved Bulletin Posts</h3>
            {mySaved.length === 0 ? (
              <Empty title="No saved posts">
                Save announcements and placement notices to your dossier using the bookmark icon on any post.
              </Empty>
            ) : (
              <div className="space-y-3">
                {mySaved.map((p) => (
                  <Card key={p.id} className="p-4 rounded-xl border border-border/80">
                    <div className="flex justify-between text-xs text-muted-foreground mb-1">
                      <span className="font-bold text-foreground">{p.authorName}</span>
                      <span>{p.time}</span>
                    </div>
                    <p className="text-xs text-foreground/90">{p.text}</p>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="space-y-4 sticky top-[76px] hidden lg:block">
          <Card className="rounded-2xl border border-border/80 p-5 shadow-sm space-y-3">
            <div className="font-mono text-[11px] font-bold uppercase text-muted-foreground">
              Institutional Summary
            </div>
            {[
              ["College UID", `#${me.roll}`],
              ["Department", me.dept],
              ["Role Privileges", ROLE_META[me.role]?.label || me.role],
              ["Registered Events", data.myEventIds.length],
              ["Drive Submissions", data.myApplications.length],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between items-center text-xs py-1 border-b border-border/60 last:border-0">
                <span className="text-muted-foreground">{k}</span>
                <span className="font-mono font-bold text-foreground">{v}</span>
              </div>
            ))}
          </Card>

          <Button
            variant="outline"
            size="sm"
            className="w-full rounded-xl text-xs font-semibold"
            onClick={() => onNavigate("settings")}
          >
            Manage Privacy & Preferences
          </Button>
        </div>
      </div>
    </div>
  );
}

/* ----------------------------- 12. Settings ----------------------------------- */

function SettingsView({ data, persistData, role, setRole, logout, setView, theme, toggleTheme }) {
  function toggle(key) {
    persistData((d) => ({
      ...d,
      settings: { ...d.settings, [key]: !d.settings[key] },
    }));
  }

  const notifs = [
    ["notifEvents", "Event Reminders & Pass Releases"],
    ["notifPlacement", "Placement Drive Alerts & Shortlists"],
    ["notifFaculty", "Departmental Internal Evaluation Notices"],
    ["notifDM", "Direct Peer Messages"],
    ["notifMarket", "Marketplace Inquiry Dispatches"],
  ];

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <SectionHead
        eyebrow="System Configuration"
        title="Settings & Role Perspectives"
        sub="Customize institutional notifications, privacy boundaries, and preview administrative perspectives."
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <Card className="p-5 rounded-2xl border border-border/80 shadow-sm">
          <div className="font-display font-bold text-base text-foreground mb-1">Color Theme & Appearance</div>
          <p className="text-xs text-muted-foreground mb-4">Choose light architectural chalk or deep obsidian dark mode.</p>
          <div className="grid grid-cols-2 gap-3">
            <Button
              variant={theme === "light" ? "default" : "outline"}
              className="rounded-xl text-xs font-bold gap-2"
              onClick={() => theme !== "light" && toggleTheme()}
            >
              <Sun size={14} /> Light Mode
            </Button>
            <Button
              variant={theme === "dark" ? "default" : "outline"}
              className="rounded-xl text-xs font-bold gap-2"
              onClick={() => theme !== "dark" && toggleTheme()}
            >
              <Moon size={14} /> Dark Mode
            </Button>
          </div>
        </Card>

        <Card className="p-5 rounded-2xl border border-border/80 shadow-sm">
          <div className="font-display font-bold text-base text-foreground mb-1">Simulate Perspective</div>
          <p className="text-xs text-muted-foreground mb-3">Instantly preview how CampusConnect operates under different roles.</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {Object.entries(ROLE_META).map(([k, v]) => (
              <button
                key={k}
                type="button"
                onClick={() => setRole(k)}
                className={cn(
                  "p-2 rounded-xl text-xs font-semibold text-center border transition-all",
                  role === k
                    ? "bg-primary text-primary-foreground border-primary shadow-xs"
                    : "bg-muted/40 text-muted-foreground border-border hover:bg-muted"
                )}
              >
                {v.label}
              </button>
            ))}
          </div>
        </Card>

        <Card className="p-5 rounded-2xl border border-border/80 shadow-sm md:col-span-2">
          <div className="font-display font-bold text-base text-foreground mb-1">Notification Dispatches</div>
          <p className="text-xs text-muted-foreground mb-3">Choose which events trigger instant portal notifications.</p>
          <div className="space-y-2">
            {notifs.map(([k, label]) => (
              <label key={k} className="flex justify-between items-center py-2 border-b border-border/60 last:border-0 text-xs text-foreground cursor-pointer">
                <span>{label}</span>
                <input
                  type="checkbox"
                  checked={data.settings[k]}
                  onChange={() => toggle(k)}
                  className="w-4 h-4 rounded text-primary focus:ring-primary cursor-pointer accent-primary"
                />
              </label>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

/* =========================== ROLE-SPECIFIC DASHBOARDS =========================== */

function RoleDashboard({ role, data, persistData, toast, setView, me }) {
  if (role === "faculty") return <FacultyDashboard data={data} toast={toast} me={me} />;
  if (role === "club") return <ClubDashboard data={data} toast={toast} />;
  if (role === "placement") return <PlacementDashboard data={data} setView={setView} toast={toast} />;
  if (role === "admin") return <AdminDashboard data={data} toast={toast} />;
  return null;
}

function FacultyDashboard({ data, toast, me }) {
  const [noticeDraft, setNoticeDraft] = useState("");

  function postNotice() {
    if (!noticeDraft.trim()) return;
    toast("Departmental notice broadcast to batch");
    setNoticeDraft("");
  }

  return (
    <div className="space-y-6">
      <SectionHead
        eyebrow="Faculty Directorate"
        title="Faculty Academic Control"
        sub="Publish internal lab circulars, track syllabus benchmarks, and review student capstones."
      />

      {/* BESPOKE FACULTY BRIEFING STRIP */}
      <div className="cc-briefing-strip">
        <div className="cc-briefing-primary">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="font-mono text-[10px] uppercase font-bold text-primary tracking-wider">
                ACADEMIC LOAD
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            </div>
            <div className="font-display text-3xl font-black text-foreground">3 Assigned Batches</div>
            <div className="text-xs text-muted-foreground mt-1">
              184 Total Enrolled Students · TY B.Sc. IT Semester V
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-border/60 flex items-center gap-3 text-xs font-mono text-muted-foreground">
            <span>Room: IT Lab 3</span>
            <span>·</span>
            <span>Office Hours: 2:00 – 4:00 PM</span>
          </div>
        </div>

        <div className="cc-briefing-secondary">
          <div>
            <div className="font-mono text-[10.5px] uppercase text-muted-foreground">Lab Evaluations</div>
            <div className="font-display text-2xl font-black text-foreground mt-0.5">4 Scheduled</div>
            <div className="text-[11px] text-primary font-medium">Units 1 – 4</div>
          </div>
          <div>
            <div className="font-mono text-[10.5px] uppercase text-muted-foreground">Capstones</div>
            <div className="font-display text-2xl font-black text-foreground mt-0.5">12 Guided</div>
            <div className="text-[11px] text-muted-foreground">All teams active</div>
          </div>
          <div>
            <div className="font-mono text-[10.5px] uppercase text-muted-foreground">Syllabus Pace</div>
            <div className="font-display text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-0.5">76.7%</div>
            <div className="text-[11px] text-muted-foreground">On target</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <Card className="p-5 rounded-2xl border border-border/80 shadow-sm">
          <div className="font-display font-bold text-base text-foreground mb-1">Broadcast Department Circular</div>
          <p className="text-xs text-muted-foreground mb-3">Sends high-priority bulletin to enrolled TY B.Sc. IT students.</p>
          <textarea
            className="cc-textarea"
            placeholder="e.g. Laboratory practical submission deadline moved to Monday 10:00 AM…"
            value={noticeDraft}
            onChange={(e) => setNoticeDraft(e.target.value)}
          />
          <Button variant="default" size="sm" className="mt-3 rounded-xl font-bold" onClick={postNotice}>
            Broadcast Circular
          </Button>
        </Card>

        <Card className="p-5 rounded-2xl border border-border/80 shadow-sm space-y-3">
          <div className="font-display font-bold text-base text-foreground">Semester V Syllabus Benchmarks</div>
          {[
            ["Database Systems & Query Profiling", 85],
            ["Linux System Administration", 70],
            ["Advanced Web Architecture (React + Node)", 92],
            ["Software Testing & Automation", 60],
          ].map(([subject, pct]) => (
            <div key={subject} className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="font-medium text-foreground">{subject}</span>
                <span className="font-mono text-muted-foreground">{pct}%</span>
              </div>
              <ProgressBar value={pct} color="hsl(160 84% 39%)" />
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
}

function ClubDashboard({ data, toast }) {
  return (
    <div className="space-y-6">
      <SectionHead
        eyebrow="Societies Council"
        title="Club & Society Coordinator"
        sub="Organize campus competitions, track registered memberships, and review event venues."
      />

      <div className="cc-briefing-strip">
        <div className="cc-briefing-primary">
          <div>
            <span className="font-mono text-[10px] uppercase font-bold text-primary tracking-wider block mb-1">
              CAMPUS SOCIETIES
            </span>
            <div className="font-display text-3xl font-black text-foreground">{SEED_CLUBS.length} Active Bodies</div>
            <div className="text-xs text-muted-foreground mt-1">575 Registered Student Members across departments</div>
          </div>
          <div className="mt-4 pt-3 border-t border-border/60 text-xs font-mono text-muted-foreground">
            Flagship Event: RoboWars 2026 (July)
          </div>
        </div>

        <div className="cc-briefing-secondary">
          <div>
            <div className="font-mono text-[10.5px] uppercase text-muted-foreground">Events Hosted</div>
            <div className="font-display text-2xl font-black text-foreground mt-0.5">73 Symposia</div>
          </div>
          <div>
            <div className="font-mono text-[10.5px] uppercase text-muted-foreground">Total Budget</div>
            <div className="font-display text-2xl font-black text-foreground mt-0.5">₹4.8 Lakh</div>
          </div>
          <div>
            <div className="font-mono text-[10.5px] uppercase text-muted-foreground">Audit Status</div>
            <div className="font-display text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-0.5">Approved</div>
          </div>
        </div>
      </div>

      <Card className="rounded-2xl border border-border/80 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-border/60 font-display font-bold text-sm text-foreground">
          Recognized Student Societies
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-muted/40 font-mono text-[10.5px] uppercase text-muted-foreground border-b border-border">
              <tr>
                <th className="p-3.5">Society Name</th>
                <th className="p-3.5">Category</th>
                <th className="p-3.5">Coordinator</th>
                <th className="p-3.5">Members</th>
                <th className="p-3.5">Annual Events</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {SEED_CLUBS.map((c) => (
                <tr key={c.name} className="hover:bg-muted/30 transition-colors">
                  <td className="p-3.5 font-bold text-foreground">{c.name}</td>
                  <td className="p-3.5"><Badge variant="outline">{c.badge}</Badge></td>
                  <td className="p-3.5 text-muted-foreground">{c.coordinator}</td>
                  <td className="p-3.5 font-mono text-foreground font-semibold">{c.members}</td>
                  <td className="p-3.5 font-mono text-foreground font-semibold">{c.events}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

function PlacementDashboard({ data, setView, toast }) {
  return (
    <div className="space-y-6">
      <SectionHead
        eyebrow="Corporate Relations"
        title="Placement Cell Control Room"
        sub="Track corporate recruitment drives, applicant pipelines, and batch CTC distribution."
        action={
          <Button variant="default" size="sm" className="rounded-xl font-bold" onClick={() => setView("placement")}>
            Manage Open Drives
          </Button>
        }
      />

      <div className="cc-briefing-strip">
        <div className="cc-briefing-primary">
          <div>
            <span className="font-mono text-[10px] uppercase font-bold text-primary tracking-wider block mb-1">
              RECRUITMENT INDEX
            </span>
            <div className="font-display text-3xl font-black text-foreground">94.2% Batch Placed</div>
            <div className="text-xs text-muted-foreground mt-1">128 Total Offers Extended · Batch 2026-27</div>
          </div>
          <div className="mt-4 pt-3 border-t border-border/60 text-xs font-mono text-muted-foreground">
            Top Recruiter: Infosys Springboard (45 openings)
          </div>
        </div>

        <div className="cc-briefing-secondary">
          <div>
            <div className="font-mono text-[10.5px] uppercase text-muted-foreground">Active Drives</div>
            <div className="font-display text-2xl font-black text-foreground mt-0.5">{data.jobs.length} Open</div>
          </div>
          <div>
            <div className="font-mono text-[10.5px] uppercase text-muted-foreground">Top CTC</div>
            <div className="font-display text-2xl font-black text-amber-600 dark:text-amber-400 mt-0.5">₹14.2 LPA</div>
          </div>
          <div>
            <div className="font-mono text-[10.5px] uppercase text-muted-foreground">Avg Package</div>
            <div className="font-display text-2xl font-black text-foreground mt-0.5">₹5.8 LPA</div>
          </div>
        </div>
      </div>

      <Card className="rounded-2xl border border-border/80 shadow-sm p-5">
        <div className="font-display font-bold text-sm text-foreground mb-3">Top Matched Student Profiles</div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {SEED_SKILL_STUDENTS.slice(0, 4).map((s) => (
            <div key={s.roll} className="p-3 rounded-xl border border-border/60 bg-muted/20 flex justify-between items-center">
              <div>
                <div className="font-bold text-xs text-foreground">{s.name}</div>
                <div className="font-mono text-[10px] text-muted-foreground">Roll #{s.roll} · {s.dept}</div>
                <div className="flex gap-1 flex-wrap mt-1.5">
                  {s.skills.slice(0, 3).map((sk) => (
                    <Badge key={sk} variant="outline" className="text-[9px] px-1.5 py-0">{sk}</Badge>
                  ))}
                </div>
              </div>
              <Button variant="outline" size="sm" className="rounded-xl text-[11px] h-7" onClick={() => toast(`Dossier fetched for ${s.name}`)}>
                Dossier
              </Button>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

function AdminDashboard({ data, toast }) {
  const [flagged, setFlagged] = useState([]);

  return (
    <div className="space-y-6">
      <SectionHead
        eyebrow="System Governance"
        title="Central Administrator Console"
        sub="Platform telemetry, user registry moderation, and security incident queues."
      />

      <div className="cc-briefing-strip">
        <div className="cc-briefing-primary">
          <div>
            <span className="font-mono text-[10px] uppercase font-bold text-primary tracking-wider block mb-1">
              TELEMETRY CORE
            </span>
            <div className="font-display text-3xl font-black text-foreground">99.98% Gateway Uptime</div>
            <div className="text-xs text-muted-foreground mt-1">1,842 Registered Identities · 640 Sessions Today</div>
          </div>
          <div className="mt-4 pt-3 border-t border-border/60 text-xs font-mono text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Campus Cluster Status: Healthy</span>
          </div>
        </div>

        <div className="cc-briefing-secondary">
          <div>
            <div className="font-mono text-[10.5px] uppercase text-muted-foreground">Pending Audits</div>
            <div className="font-display text-2xl font-black text-amber-600 dark:text-amber-400 mt-0.5">2 Items</div>
          </div>
          <div>
            <div className="font-mono text-[10.5px] uppercase text-muted-foreground">Auth Domain</div>
            <div className="font-display text-xl font-black text-foreground mt-0.5">@tcsc.edu.in</div>
          </div>
          <div>
            <div className="font-mono text-[10.5px] uppercase text-muted-foreground">Encryption</div>
            <div className="font-display text-xl font-black text-foreground mt-0.5">TLS 1.3 Active</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <Card className="p-5 rounded-2xl border border-border/80 shadow-sm space-y-3">
          <div className="font-display font-bold text-sm text-foreground">User Registry Audit</div>
          {SEED_SKILL_STUDENTS.map((s) => (
            <div key={s.roll} className="flex justify-between items-center py-1.5 border-b border-border/60 last:border-0 text-xs">
              <div className="flex items-center gap-2">
                <CcAvatar name={s.name} size={28} />
                <div>
                  <div className="font-semibold text-foreground">{s.name}</div>
                  <div className="font-mono text-[10px] text-muted-foreground">#{s.roll} · {s.dept}</div>
                </div>
              </div>
              <Button
                variant={flagged.includes(s.roll) ? "destructive" : "outline"}
                size="sm"
                className="rounded-lg text-[11px] h-7"
                onClick={() => {
                  setFlagged((f) => [...f, s.roll]);
                  toast("User marked for compliance audit");
                }}
              >
                {flagged.includes(s.roll) ? "Auditing" : "Audit"}
              </Button>
            </div>
          ))}
        </Card>

        <Card className="p-5 rounded-2xl border border-border/80 shadow-sm space-y-3">
          <div className="font-display font-bold text-sm text-foreground">Campus Moderation Queue</div>
          {[
            "Marketplace item reported: Duplicate listing",
            "Lost & Found verification mismatch",
            "Broadcast bulletin permission request: Tech Council",
          ].map((item, idx) => (
            <div key={idx} className="p-3 rounded-xl border border-border/60 bg-muted/20 flex justify-between items-center text-xs">
              <span className="text-foreground/90">{item}</span>
              <Button variant="outline" size="sm" className="rounded-lg text-[11px] h-7" onClick={() => toast("Reviewed & cleared")}>
                Clear
              </Button>
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
}
