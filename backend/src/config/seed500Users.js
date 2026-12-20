import mongoose from "mongoose";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import dns from "dns";
import User from "../models/User.js";
import { getMongoUri } from "./db.js";

try {
  dns.setServers(["8.8.8.8", "1.1.1.1"]);
} catch {
  // fallback
}

dotenv.config();

const SEED_BATCH = "campusconnect-500-v1";
const COLLEGE_NAME = "Thakur College of Science and Commerce";

const FIRST_NAMES = [
  "Aarav", "Vivaan", "Aditya", "Vihaan", "Arjun", "Sai", "Reyansh", "Ayaan", "Krishna", "Ishaan",
  "Shaurya", "Atharv", "Advik", "Pranav", "Kabir", "Rohan", "Parth", "Manav", "Dev", "Rishi",
  "Ananya", "Diya", "Saanvi", "Aadhya", "Aarohi", "Myra", "Ira", "Pari", "Riya", "Sanya",
  "Meera", "Kavya", "Navya", "Tanvi", "Nisha", "Pooja", "Sneha", "Aditi", "Priya", "Shruti",
  "Karan", "Siddharth", "Nikhil", "Varun", "Harsh", "Yash", "Omkar", "Tushar", "Akash", "Rahul",
];

const LAST_NAMES = [
  "Sharma", "Verma", "Patel", "Gupta", "Mehta", "Iyer", "Nair", "Rao", "Kulkarni", "Joshi",
  "Deshmukh", "Chavan", "Sawant", "Sheikh", "Khan", "D'costa", "Fernandes", "Chaurasia", "Mishra", "Tiwari",
  "Singh", "Yadav", "Jain", "Agarwal", "Kapoor", "Malhotra", "Bhat", "Menon", "Pillai", "Kamble",
];

const STUDENT_DEPTS = [
  "TY B.Sc. IT",
  "SY B.Sc. IT",
  "TY B.Sc. CS",
  "SY B.Sc. CS",
  "TY B.Sc. Data Science",
  "TY B.Com (Accounting & Finance)",
  "TY BMS",
  "SY B.Sc. Data Science",
];

const FACULTY_DEPTS = [
  "Dept. of Information Technology",
  "Dept. of Computer Science",
  "Dept. of Data Science",
  "Dept. of Electronics",
  "Dept. of Commerce",
  "Dept. of Management Studies",
];

const SKILL_POOL = [
  "React", "Node.js", "MongoDB", "Express", "Java", "Spring Boot", "Python",
  "Docker", "TypeScript", "TailwindCSS", "SQL", "AWS", "Figma", "REST APIs",
  "Data Structures", "Machine Learning", "Git", "Linux",
];

const CLUB_TOPICS = [
  "Robotics", "Technical Council", "Literary", "Sports", "Coding", "AI & ML",
  "Photography", "Music", "Drama", "Entrepreneurship", "Cybersecurity", "Design",
  "Open Source", "Astronomy", "Quiz", "Debate", "Environment", "NSS", "Rotaract", "FinTech",
];

function pickSkills(index) {
  const count = 3 + (index % 3);
  const out = [];
  for (let i = 0; i < count; i++) {
    out.push(SKILL_POOL[(index * 3 + i) % SKILL_POOL.length]);
  }
  return [...new Set(out)];
}

function buildUniqueName(index, prefix = "") {
  const first = FIRST_NAMES[index % FIRST_NAMES.length];
  const last = LAST_NAMES[Math.floor(index / FIRST_NAMES.length) % LAST_NAMES.length];
  const suffixNum = index + 1;
  return `${prefix}${first} ${last} #${String(suffixNum).padStart(3, "0")}`.trim();
}

function generate500Users(hashedPassword) {
  const records = [];
  const baseDate = new Date("2026-06-01T09:00:00.000Z").getTime();

  const createTimestamp = (offsetIdx) => new Date(baseDate + offsetIdx * 3600 * 1000);

  // 1. 400 Students
  for (let i = 0; i < 400; i++) {
    const seq = String(i + 1).padStart(3, "0");
    const first = FIRST_NAMES[i % FIRST_NAMES.length].toLowerCase().replace(/[^a-z]/g, "");
    const last = LAST_NAMES[Math.floor(i / FIRST_NAMES.length) % LAST_NAMES.length].toLowerCase().replace(/[^a-z]/g, "");
    const dept = STUDENT_DEPTS[i % STUDENT_DEPTS.length];
    const ts = createTimestamp(i);
    records.push({
      name: buildUniqueName(i),
      email: `${first}.${last}.stu${seq}@seed.tcsc.edu.in`,
      password: hashedPassword,
      role: "student",
      roll: `CC26S${seq}`,
      dept,
      college: COLLEGE_NAME,
      bio: `Student in ${dept} at ${COLLEGE_NAME}.`,
      skills: pickSkills(i),
      profilePicture: null,
      profilePicturePublicId: null,
      coverImage: null,
      coverImagePublicId: null,
      status: "active",
      verified: true,
      isSeedTestUser: true,
      seedBatch: SEED_BATCH,
      createdAt: ts,
      updatedAt: ts,
    });
  }

  // 2. 40 Faculty
  for (let i = 0; i < 40; i++) {
    const seq = String(i + 1).padStart(3, "0");
    const dept = FACULTY_DEPTS[i % FACULTY_DEPTS.length];
    const ts = createTimestamp(400 + i);
    records.push({
      name: buildUniqueName(400 + i, "Prof. "),
      email: `faculty.${seq}@seed.tcsc.edu.in`,
      password: hashedPassword,
      role: "faculty",
      roll: `CC26F${seq}`,
      dept,
      college: COLLEGE_NAME,
      bio: `Faculty member in ${dept}.`,
      skills: ["Mentorship", "Research", ...pickSkills(i).slice(0, 2)],
      profilePicture: null,
      profilePicturePublicId: null,
      coverImage: null,
      coverImagePublicId: null,
      status: "active",
      verified: true,
      isSeedTestUser: true,
      seedBatch: SEED_BATCH,
      createdAt: ts,
      updatedAt: ts,
    });
  }

  // 3. 20 Club accounts
  for (let i = 0; i < 20; i++) {
    const seq = String(i + 1).padStart(3, "0");
    const topic = CLUB_TOPICS[i % CLUB_TOPICS.length];
    const ts = createTimestamp(440 + i);
    records.push({
      name: `${topic} Club (${seq})`,
      email: `club.${seq}@seed.tcsc.edu.in`,
      password: hashedPassword,
      role: "club",
      roll: `CC26C${seq}`,
      dept: `${topic} Wing`,
      college: COLLEGE_NAME,
      bio: `Official ${topic} student society at ${COLLEGE_NAME}.`,
      skills: ["Event Management", "Community", topic],
      profilePicture: null,
      profilePicturePublicId: null,
      coverImage: null,
      coverImagePublicId: null,
      status: "active",
      verified: true,
      isSeedTestUser: true,
      seedBatch: SEED_BATCH,
      createdAt: ts,
      updatedAt: ts,
    });
  }

  // 4. 20 Placement accounts
  for (let i = 0; i < 20; i++) {
    const seq = String(i + 1).padStart(3, "0");
    const ts = createTimestamp(460 + i);
    records.push({
      name: `Placement Coordinator ${seq}`,
      email: `placement.${seq}@seed.tcsc.edu.in`,
      password: hashedPassword,
      role: "placement",
      roll: `CC26P${seq}`,
      dept: "Training & Placement Cell",
      college: COLLEGE_NAME,
      bio: "Corporate relations and campus recruitment coordinator.",
      skills: ["Campus Hiring", "Career Advisory", "Corporate Relations"],
      profilePicture: null,
      profilePicturePublicId: null,
      coverImage: null,
      coverImagePublicId: null,
      status: "active",
      verified: true,
      isSeedTestUser: true,
      seedBatch: SEED_BATCH,
      createdAt: ts,
      updatedAt: ts,
    });
  }

  // 5. 20 Admin accounts
  for (let i = 0; i < 20; i++) {
    const seq = String(i + 1).padStart(3, "0");
    const ts = createTimestamp(480 + i);
    records.push({
      name: `Campus Admin ${seq}`,
      email: `admin.${seq}@seed.tcsc.edu.in`,
      password: hashedPassword,
      role: "admin",
      roll: `CC26A${seq}`,
      dept: "Central Administration",
      college: COLLEGE_NAME,
      bio: "Institutional platform administrator.",
      skills: ["Governance", "Compliance", "Platform Operations"],
      profilePicture: null,
      profilePicturePublicId: null,
      coverImage: null,
      coverImagePublicId: null,
      status: "active",
      verified: true,
      isSeedTestUser: true,
      seedBatch: SEED_BATCH,
      createdAt: ts,
      updatedAt: ts,
    });
  }

  return records;
}

async function run() {
  const uri = getMongoUri();
  if (!uri) {
    console.error("ERROR: MONGODB_URI / MONGO_URI is not set in backend/.env");
    process.exit(1);
  }

  const isCleanup = process.argv.includes("--cleanup");

  try {
    console.log("Connecting to MongoDB...");
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
    console.log(`Connected: ${mongoose.connection.host}/${mongoose.connection.name}`);

    if (isCleanup) {
      const res = await User.deleteMany({ isSeedTestUser: true });
      console.log(`Removed ${res.deletedCount} generated seed test users (legitimate accounts preserved).`);
      await mongoose.disconnect();
      process.exit(0);
    }

    const rawPassword = process.env.SEED_TEST_PASSWORD || "CampusTest@2026";
    const hashedPassword = await bcrypt.hash(rawPassword, 10);

    const candidates = generate500Users(hashedPassword);

    // Fetch existing emails & identifiers to ensure idempotency without deleting legitimate users
    const existingUsers = await User.find({}, { email: 1, roll: 1 }).lean();
    const existingEmails = new Set(existingUsers.map((u) => String(u.email || "").toLowerCase()));
    const existingRolls = new Set(existingUsers.map((u) => String(u.roll || "")).filter(Boolean));

    const toInsert = [];
    let skippedDuplicates = 0;

    for (const candidate of candidates) {
      if (existingEmails.has(candidate.email) || existingRolls.has(candidate.roll)) {
        skippedDuplicates += 1;
        continue;
      }
      existingEmails.add(candidate.email);
      existingRolls.add(candidate.roll);
      toInsert.push(candidate);
    }

    let insertedCount = 0;
    if (toInsert.length > 0) {
      const inserted = await User.insertMany(toInsert, { ordered: false });
      insertedCount = inserted.length;
    }

    const [seedCounts, totalSeedUsers, totalAllUsers] = await Promise.all([
      User.aggregate([
        { $match: { isSeedTestUser: true } },
        { $group: { _id: "$role", count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ]),
      User.countDocuments({ isSeedTestUser: true }),
      User.countDocuments({}),
    ]);

    console.log("\n=== 500-User Seed Summary ===");
    console.log(`Generated target records : ${candidates.length}`);
    console.log(`Inserted new records     : ${insertedCount}`);
    console.log(`Skipped existing records : ${skippedDuplicates}`);
    console.log(`Total seed users in DB   : ${totalSeedUsers}`);
    console.log(`Total users in DB        : ${totalAllUsers}`);
    console.log("Seed role distribution   :", Object.fromEntries(seedCounts.map((r) => [r._id, r.count])));
    console.log("Password hashing         : bcryptjs (10 salt rounds)");
    console.log("=============================\n");

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error("Seed script failed:", error.message);
    try {
      await mongoose.disconnect();
    } catch {
      // ignore
    }
    process.exit(1);
  }
}

run();
