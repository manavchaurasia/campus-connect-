import mongoose from "mongoose";
import dotenv from "dotenv";
import dns from "dns";
import fs from "fs/promises";
import path from "path";
import User from "../models/User.js";
import { getMongoUri } from "./db.js";
import { UPLOADS_ROOT } from "./cloudinary.js";

try {
  dns.setServers(["8.8.8.8", "1.1.1.1"]);
} catch {
  // ignore
}

dotenv.config();

const BASE_URL = process.env.BACKEND_PUBLIC_URL || `http://localhost:${process.env.PORT || 5000}`;

const BG_PALETTES = [
  ["#833AB4", "#E1306C"],
  ["#E1306C", "#F77737"],
  ["#F77737", "#FCAF45"],
  ["#6366F1", "#EC4899"],
  ["#8B5CF6", "#F43F5E"],
  ["#0EA5E9", "#833AB4"],
  ["#EC4899", "#F59E0B"],
  ["#10B981", "#3B82F6"],
];

const SKIN_TONES = ["#F6C9A8", "#E6AC83", "#C8875B", "#9D613C", "#F9D6BE", "#D99B72"];
const HAIR_COLORS = ["#1F1B24", "#3B2820", "#5C3A21", "#141418", "#4A2C2A", "#2C221E"];
const SHIRT_COLORS = ["#FFFFFF", "#1E1B4B", "#9D174D", "#C2410C", "#0F766E", "#4C1D95"];

function buildPersonAvatarSvg(index, role = "student") {
  const [bg1, bg2] = BG_PALETTES[index % BG_PALETTES.length];
  const skin = SKIN_TONES[index % SKIN_TONES.length];
  const hair = HAIR_COLORS[(index * 3) % HAIR_COLORS.length];
  const shirt = SHIRT_COLORS[(index * 5) % SHIRT_COLORS.length];
  const hasGlasses = role === "faculty" || index % 3 === 0;
  const hairStyle = index % 4;
  const collarBadge =
    role === "faculty"
      ? `<polygon points="100,152 110,168 100,185 90,168" fill="#FCAF45"/>`
      : role === "placement"
      ? `<polygon points="100,152 108,172 100,192 92,172" fill="#E1306C"/>`
      : "";

  let hairBack = "";
  let hairTop = "";
  if (hairStyle === 0) {
    hairTop = `<path d="M58 84 Q60 44 100 44 Q140 44 142 84 Q130 62 100 62 Q70 62 58 84 Z" fill="${hair}"/>`;
  } else if (hairStyle === 1) {
    hairBack = `<circle cx="100" cy="84" r="46" fill="${hair}"/><rect x="54" y="84" width="92" height="52" rx="20" fill="${hair}"/>`;
    hairTop = `<path d="M56 80 Q65 44 100 44 Q135 44 144 80 Q116 62 100 68 Q84 62 56 80 Z" fill="${hair}"/>`;
  } else if (hairStyle === 2) {
    hairTop = `<path d="M58 82 Q62 40 104 42 Q142 44 142 82 Q122 54 96 58 Q74 60 58 82 Z" fill="${hair}"/>`;
  } else {
    hairBack = `<circle cx="100" cy="50" r="18" fill="${hair}"/>`;
    hairTop = `<path d="M58 84 Q62 46 100 46 Q138 46 142 84 Q120 62 100 62 Q80 62 58 84 Z" fill="${hair}"/>`;
  }

  const glassesSvg = hasGlasses
    ? `<rect x="70" y="86" width="24" height="16" rx="5" fill="none" stroke="#1E1B24" stroke-width="2.6"/>
       <rect x="106" y="86" width="24" height="16" rx="5" fill="none" stroke="#1E1B24" stroke-width="2.6"/>
       <line x1="94" y1="93" x2="106" y2="93" stroke="#1E1B24" stroke-width="2.6"/>`
    : "";

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200">
  <defs>
    <linearGradient id="bg${index}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${bg1}"/>
      <stop offset="100%" stop-color="${bg2}"/>
    </linearGradient>
    <clipPath id="clip${index}">
      <circle cx="100" cy="100" r="100"/>
    </clipPath>
  </defs>
  <g clip-path="url(#clip${index})">
    <rect width="200" height="200" fill="url(#bg${index})"/>
    <circle cx="165" cy="35" r="45" fill="#ffffff" opacity="0.12"/>
    <circle cx="30" cy="175" r="40" fill="#ffffff" opacity="0.1"/>
    ${hairBack}
    <path d="M36 205 C38 156 64 142 100 142 C136 142 162 156 164 205 Z" fill="${shirt}"/>
    ${collarBadge}
    <rect x="87" y="122" width="26" height="28" rx="10" fill="${skin}"/>
    <circle cx="58" cy="96" r="8" fill="${skin}"/>
    <circle cx="142" cy="96" r="8" fill="${skin}"/>
    <ellipse cx="100" cy="94" rx="40" ry="44" fill="${skin}"/>
    <circle cx="82" cy="94" r="4.2" fill="#1F1B24"/>
    <circle cx="118" cy="94" r="4.2" fill="#1F1B24"/>
    <circle cx="83.4" cy="92.6" r="1.4" fill="#FFFFFF"/>
    <circle cx="119.4" cy="92.6" r="1.4" fill="#FFFFFF"/>
    <path d="M88 113 Q100 123 112 113" fill="none" stroke="#7C3A2D" stroke-width="3" stroke-linecap="round"/>
    ${glassesSvg}
    ${hairTop}
  </g>
</svg>`;
}

function buildEmblemAvatarSvg(index, role) {
  const [bg1, bg2] = BG_PALETTES[index % BG_PALETTES.length];
  let icon = "";
  if (role === "club") {
    icon = `<circle cx="100" cy="94" r="36" fill="none" stroke="#fff" stroke-width="6"/>
            <polygon points="100,66 109,88 132,88 114,102 121,124 100,110 79,124 86,102 68,88 91,88" fill="#fff"/>`;
  } else if (role === "admin") {
    icon = `<path d="M100 46 L146 66 V104 C146 134 126 152 100 162 C74 152 54 134 54 104 V66 Z" fill="#fff" fill-opacity="0.95"/>
            <path d="M84 102 L96 114 L118 88" fill="none" stroke="${bg1}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`;
  } else {
    icon = `<rect x="54" y="76" width="92" height="68" rx="12" fill="#fff" fill-opacity="0.95"/>
            <path d="M82 76 V64 C82 58 86 54 92 54 H108 C114 54 118 58 118 64 V76" fill="none" stroke="#fff" stroke-width="7"/>
            <rect x="88" y="102" width="24" height="14" rx="4" fill="${bg2}"/>`;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200">
  <defs>
    <linearGradient id="ebg${index}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${bg1}"/>
      <stop offset="100%" stop-color="${bg2}"/>
    </linearGradient>
  </defs>
  <rect width="200" height="200" rx="100" fill="url(#ebg${index})"/>
  <circle cx="155" cy="40" r="36" fill="#ffffff" opacity="0.14"/>
  ${icon}
</svg>`;
}

async function run() {
  const uri = getMongoUri();
  if (!uri) {
    console.error("MONGODB_URI / MONGO_URI missing.");
    process.exit(1);
  }

  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
  console.log(`Connected: ${mongoose.connection.host}/${mongoose.connection.name}`);

  const profilesDir = path.join(UPLOADS_ROOT, "profiles");
  await fs.mkdir(profilesDir, { recursive: true });

  const presetsByRole = {
    student: [],
    faculty: [],
    club: [],
    placement: [],
    admin: [],
  };

  // Generate 20 diverse student portrait avatars
  for (let i = 0; i < 20; i++) {
    const file = `preset-student-${String(i + 1).padStart(2, "0")}.svg`;
    await fs.writeFile(path.join(profilesDir, file), buildPersonAvatarSvg(i, "student"), "utf8");
    presetsByRole.student.push(file);
  }
  // 6 faculty portraits
  for (let i = 0; i < 6; i++) {
    const file = `preset-faculty-${String(i + 1).padStart(2, "0")}.svg`;
    await fs.writeFile(path.join(profilesDir, file), buildPersonAvatarSvg(i + 20, "faculty"), "utf8");
    presetsByRole.faculty.push(file);
  }
  // 4 club emblems
  for (let i = 0; i < 4; i++) {
    const file = `preset-club-${String(i + 1).padStart(2, "0")}.svg`;
    await fs.writeFile(path.join(profilesDir, file), buildEmblemAvatarSvg(i, "club"), "utf8");
    presetsByRole.club.push(file);
  }
  // 4 placement portraits
  for (let i = 0; i < 4; i++) {
    const file = `preset-placement-${String(i + 1).padStart(2, "0")}.svg`;
    await fs.writeFile(path.join(profilesDir, file), buildPersonAvatarSvg(i + 26, "placement"), "utf8");
    presetsByRole.placement.push(file);
  }
  // 4 admin emblems
  for (let i = 0; i < 4; i++) {
    const file = `preset-admin-${String(i + 1).padStart(2, "0")}.svg`;
    await fs.writeFile(path.join(profilesDir, file), buildEmblemAvatarSvg(i + 4, "admin"), "utf8");
    presetsByRole.admin.push(file);
  }

  // Only assign to users that do NOT already have a custom profilePicture
  const usersWithoutPhoto = await User.find({
    $or: [{ profilePicture: null }, { profilePicture: "" }, { profilePicture: { $exists: false } }],
  })
    .select("_id role")
    .lean();

  const counters = { student: 0, faculty: 0, club: 0, placement: 0, admin: 0 };
  const ops = usersWithoutPhoto.map((u) => {
    const role = presetsByRole[u.role] ? u.role : "student";
    const list = presetsByRole[role];
    const idx = counters[role]++;
    const file = list[idx % list.length];
    const url = `${BASE_URL}/uploads/profiles/${file}`;
    const publicId = `preset:profiles/${file}`;
    return {
      updateOne: {
        filter: { _id: u._id },
        update: { $set: { profilePicture: url, profilePicturePublicId: publicId } },
      },
    };
  });

  if (ops.length > 0) {
    await User.bulkWrite(ops, { ordered: false });
  }

  const [totalUsers, withPhotoCount] = await Promise.all([
    User.countDocuments({}),
    User.countDocuments({ profilePicture: { $nin: [null, ""] } }),
  ]);

  console.log(`\nAssigned avatar photos to ${ops.length} users (preserved existing custom photos).`);
  console.log(`Users with profilePicture in MongoDB: ${withPhotoCount} / ${totalUsers}\n`);

  await mongoose.disconnect();
  process.exit(0);
}

run().catch((err) => {
  console.error("Avatar seed failed:", err);
  process.exit(1);
});
