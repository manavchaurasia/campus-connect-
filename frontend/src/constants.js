import {
  Home,
  Compass,
  Calendar,
  Briefcase,
  Award,
  FolderKanban,
  ShoppingBag,
  MapPin,
  MessageSquare,
  Bell,
  Image as ImageIcon,
  Settings,
  UserCheck,
  GraduationCap,
  BookOpen,
  Users,
  ShieldCheck,
  LayoutDashboard,
} from "lucide-react";

export const ROLE_META = {
  student: {
    label: "Student",
    badgeVariant: "student",
    color: "#833AB4",
    gradient: "linear-gradient(135deg, #833AB4, #E1306C)",
    icon: GraduationCap,
    desc: "Academic profile, coursework, events & job applications",
  },
  faculty: {
    label: "Faculty",
    badgeVariant: "faculty",
    color: "#E1306C",
    gradient: "linear-gradient(135deg, #E1306C, #F77737)",
    icon: BookOpen,
    desc: "Notices, assignment resources & student mentorship",
  },
  club: {
    label: "Club Coordinator",
    badgeVariant: "club",
    color: "#FD1D1D",
    gradient: "linear-gradient(135deg, #833AB4, #FD1D1D)",
    icon: Users,
    desc: "Campus societies, cultural activities & workshops",
  },
  placement: {
    label: "Placement Cell",
    badgeVariant: "placement",
    color: "#F77737",
    gradient: "linear-gradient(135deg, #F77737, #FCAF45)",
    icon: Briefcase,
    desc: "Corporate recruitments, internships & CTC analytics",
  },
  admin: {
    label: "Administrator",
    badgeVariant: "admin",
    color: "#833AB4",
    gradient: "linear-gradient(135deg, #833AB4, #FD1D1D, #FCAF45)",
    icon: ShieldCheck,
    desc: "Campus operations, system moderation & user registry",
  },
};

export function getNavSections(role) {
  const sections = [];
  if (role && role !== "student") {
    sections.push({
      label: "Workspace",
      items: [
        { key: "dashboard", label: `${ROLE_META[role]?.label || "Role"} Console`, icon: LayoutDashboard },
      ],
    });
  }

  sections.push(
    {
      label: "Dispatches",
      items: [
        { key: "home", label: "Campus Feed", icon: Home },
        { key: "explore", label: "Directory", icon: Compass },
        { key: "messages", label: "Messages", icon: MessageSquare },
        { key: "notifications", label: "Notifications", icon: Bell },
      ],
    },
    {
      label: "Campus Life",
      items: [
        { key: "events", label: "Events & Calendar", icon: Calendar },
        { key: "gallery", label: "Shared Gallery", icon: ImageIcon },
        { key: "projects", label: "Collaboration Hub", icon: FolderKanban },
        { key: "market", label: "Marketplace", icon: ShoppingBag },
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
        { key: "profile", label: "My Profile", icon: UserCheck },
        { key: "settings", label: "Settings", icon: Settings },
      ],
    }
  );

  return sections;
}

export const GALLERY_CATEGORIES = [
  "Campus Life",
  "Events",
  "Labs & Projects",
  "Clubs",
  "Sports",
  "Achievements",
];

export const POST_TAGS = [
  "General",
  "Announcement",
  "Project Update",
  "Event",
  "Placement",
  "Assignment",
];
