import mongoose from "mongoose";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import dns from "dns";
import { User, Post, MediaAsset } from "../models/index.js";
import { getMongoUri } from "./db.js";

try {
  dns.setServers(["8.8.8.8", "1.1.1.1"]);
} catch {
  // ignore
}

dotenv.config();

const FIRST_NAMES = [
  "Aarav", "Vivaan", "Aditya", "Vihaan", "Arjun", "Sai", "Reyansh", "Ayaan", "Krishna", "Ishaan",
  "Shaurya", "Atharv", "Advik", "Pranav", "Kabir", "Rohan", "Parth", "Manav", "Dev", "Rishi",
  "Ananya", "Diya", "Saanvi", "Aadhya", "Aarohi", "Myra", "Ira", "Pari", "Riya", "Sanya",
  "Meera", "Kavya", "Navya", "Tanvi", "Nisha", "Pooja", "Sneha", "Aditi", "Priya", "Shruti",
];

const LAST_NAMES = [
  "Kadam", "More", "Pawar", "Shinde", "Gaikwad", "Bhosale", "Jadhav", "Naik", "Kamble", "Sawant",
  "Choudhary", "Rathod", "Solanki", "Parmar", "Gohil", "Thakur", "Chauhan", "Bansal", "Garg", "Mittal",
];

const DEPTS = [
  "TY B.Sc. IT",
  "SY B.Sc. IT",
  "FY B.Sc. IT",
  "TY B.Sc. CS",
  "SY B.Sc. CS",
  "TY B.Sc. Data Science",
  "TY B.Com (Accounting & Finance)",
  "TY BMS",
];

const SKILLS = [
  "React", "Node.js", "MongoDB", "Express", "Java", "Spring Boot", "Python",
  "Docker", "TypeScript", "TailwindCSS", "SQL", "AWS", "Figma", "REST APIs",
  "Next.js", "Linux", "Git", "Machine Learning",
];

const POST_TEMPLATES = [
  { tag: "General", text: "Just finished debugging our REST API pagination for the campus directory — MongoDB queries are running under 40ms now." },
  { tag: "Project Update", stack: ["React", "Node.js", "MongoDB"], text: "Pushed our sprint 2 release with real-time image previews and Cloudinary/disk upload validation." },
  { tag: "Announcement", text: "Department Notice: All TY B.Sc. IT teams must upload their capstone SRS documents before Friday 5:00 PM." },
  { tag: "Event", text: "Weekend Web & Cloud Study Jam happening this Saturday in Seminar Hall 2 — laptops required, beginners welcome!" },
  { tag: "Placement", text: "Reminder for batch 2027: Update your technical skills in Skill Discovery before the upcoming FinTech placement drive." },
  { tag: "Assignment", text: "Lab Assignment 4 (Mongoose Schema Indexing & Aggregation Pipelines) is now posted for Semester V batches." },
  { tag: "General", text: "Anyone around the library 2nd floor studying Operating Systems or DBMS? Happy to review past exam papers together." },
  { tag: "Project Update", stack: ["Python", "FastAPI", "NLP"], text: "Trained our lecture slide summarizer on 200 PDFs — accuracy on key concept extraction jumped to 91%." },
  { tag: "Event", text: "Robotics Club workshop on ESP32 telemetry and motor controllers starts tomorrow at 3:30 PM in Maker Lab." },
  { tag: "Placement", text: "Tips from today's mock interview session: focus on SQL joins, REST status codes, and explaining your capstone trade-offs clearly." },
  { tag: "General", text: "Great energy at the inter-department cricket qualifiers this morning — finals schedule will be posted on Events." },
  { tag: "Announcement", text: "Library extended hours start next Monday (8:00 AM to 9:00 PM) ahead of internal practical examinations." },
  { tag: "Project Update", stack: ["Docker", "Kubernetes", "Express"], text: "Containerized our CampusConnect backend services and configured health check probes." },
  { tag: "Assignment", text: "Software Testing mini-project rubrics updated — include unit tests and API integration assertions in your submission." },
  { tag: "Event", text: "Open Source Campus Sprint: Looking for contributors for UI accessibility, dark mode testing, and documentation." },
];

const TOPIC_DETAILS = [
  "Morning lab batch A",
  "Semester V CS/IT cohort",
  "Hackathon track participants",
  "Campus Tech Council",
  "AI & Data Science wing",
  "Placement preparation group",
  "Final year capstone teams",
  "Developer student community",
  "Systems & Networking lab",
];

async function run() {
  const uri = getMongoUri();
  if (!uri) {
    console.error("MONGODB_URI / MONGO_URI missing.");
    process.exit(1);
  }

  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
  console.log(`Connected: ${mongoose.connection.host}/${mongoose.connection.name}`);

  // 1. Add 100 more unique students (CC26S401 - CC26S500)
  const rawPassword = process.env.SEED_TEST_PASSWORD || "CampusTest@2026";
  const hashedPassword = await bcrypt.hash(rawPassword, 10);

  const existingUsers = await User.find({}, { email: 1, roll: 1 }).lean();
  const existingEmails = new Set(existingUsers.map((u) => String(u.email || "").toLowerCase()));
  const existingRolls = new Set(existingUsers.map((u) => String(u.roll || "")).filter(Boolean));

  const now = Date.now();
  const studentCandidates = [];
  for (let i = 0; i < 100; i++) {
    const seqNum = 401 + i;
    const seq = String(seqNum).padStart(3, "0");
    const first = FIRST_NAMES[i % FIRST_NAMES.length];
    const last = LAST_NAMES[Math.floor(i / FIRST_NAMES.length) % LAST_NAMES.length];
    const dept = DEPTS[i % DEPTS.length];
    const email = `${first.toLowerCase()}.${last.toLowerCase()}.stu${seq}@seed.tcsc.edu.in`;
    const roll = `CC26S${seq}`;

    if (existingEmails.has(email) || existingRolls.has(roll)) continue;
    existingEmails.add(email);
    existingRolls.add(roll);

    const ts = new Date(now - i * 120 * 1000);
    studentCandidates.push({
      name: `${first} ${last} #${seq}`,
      email,
      password: hashedPassword,
      role: "student",
      roll,
      dept,
      college: "Thakur College of Science and Commerce",
      bio: `Student in ${dept} exploring full-stack engineering and campus initiatives.`,
      skills: [
        SKILLS[i % SKILLS.length],
        SKILLS[(i + 3) % SKILLS.length],
        SKILLS[(i + 7) % SKILLS.length],
      ],
      profilePicture: null,
      profilePicturePublicId: null,
      coverImage: null,
      coverImagePublicId: null,
      status: "active",
      verified: true,
      isSeedTestUser: true,
      seedBatch: "campusconnect-extra-100-students",
      createdAt: ts,
      updatedAt: ts,
    });
  }

  let studentsInserted = 0;
  if (studentCandidates.length > 0) {
    const res = await User.insertMany(studentCandidates, { ordered: false });
    studentsInserted = res.length;
  }

  // 2. Add 45 rich posts across varied roles & seeded students
  const [students, faculty, clubs, placement, mediaAssets] = await Promise.all([
    User.find({ role: "student" }).sort({ createdAt: -1 }).limit(40),
    User.find({ role: "faculty" }).limit(10),
    User.find({ role: "club" }).limit(10),
    User.find({ role: "placement" }).limit(5),
    MediaAsset.find({ folder: { $in: ["posts", "gallery", "events", "projects"] } }).limit(10),
  ]);

  const existingPostTexts = new Set(
    (await Post.find({}, { text: 1 }).lean()).map((p) => p.text)
  );

  const postsToInsert = [];
  for (let i = 0; i < 45; i++) {
    const tpl = POST_TEMPLATES[i % POST_TEMPLATES.length];
    const detail = TOPIC_DETAILS[i % TOPIC_DETAILS.length];
    const batchNum = i + 1;

    let author;
    if (tpl.tag === "Announcement" || tpl.tag === "Assignment") {
      author = faculty[i % faculty.length] || students[0];
    } else if (tpl.tag === "Event") {
      author = clubs[i % clubs.length] || students[0];
    } else if (tpl.tag === "Placement") {
      author = placement[i % placement.length] || students[0];
    } else {
      author = students[i % students.length];
    }
    if (!author) continue;

    const fullText = `[${detail} · #${String(batchNum).padStart(2, "0")}] ${tpl.text}`;
    if (existingPostTexts.has(fullText)) continue;
    existingPostTexts.add(fullText);

    const ts = new Date(now - (i + 1) * 900 * 1000);
    const attachedAsset = i % 4 === 0 && mediaAssets.length ? mediaAssets[i % mediaAssets.length] : null;
    const likerIds = students
      .slice((i % 5), (i % 5) + 3)
      .map((s) => s._id);

    const comments = [];
    if (i % 3 === 0 && students.length > 1) {
      const commenter = students[(i + 2) % students.length];
      comments.push({
        user: commenter._id,
        userName: commenter.name,
        userRole: commenter.role,
        text: i % 2 === 0 ? "Thanks for sharing this update!" : "Count me in — looks awesome.",
        createdAt: new Date(ts.getTime() + 300 * 1000),
      });
    }

    postsToInsert.push({
      author: author._id,
      authorName: author.name,
      authorEmail: author.email,
      role: author.role,
      dept: author.dept || "Campus",
      text: fullText,
      tag: tpl.tag,
      stack: tpl.stack || [],
      refCode: tpl.tag === "Announcement" || tpl.tag === "Assignment" ? `TCSC/2026/${120 + i}` : "",
      commitRef: tpl.tag === "Project Update" ? `commit #cc${100 + i} · main` : "",
      images: attachedAsset
        ? [{
            url: attachedAsset.url,
            publicId: attachedAsset.publicId,
            width: attachedAsset.width || 640,
            height: attachedAsset.height || 420,
            format: attachedAsset.format || "jpg",
          }]
        : [],
      attachments: attachedAsset ? [attachedAsset.url] : [],
      likes: likerIds,
      comments,
      createdAt: ts,
      updatedAt: ts,
    });
  }

  let postsInserted = 0;
  if (postsToInsert.length > 0) {
    const res = await Post.insertMany(postsToInsert, { ordered: false });
    postsInserted = res.length;
  }

  const [totalUsers, totalStudents, totalPosts] = await Promise.all([
    User.countDocuments({}),
    User.countDocuments({ role: "student" }),
    Post.countDocuments({}),
  ]);

  console.log("\n=== Extra Seed Summary ===");
  console.log(`New students inserted : ${studentsInserted}`);
  console.log(`New posts inserted    : ${postsInserted}`);
  console.log(`Total users in DB     : ${totalUsers} (${totalStudents} students)`);
  console.log(`Total posts in DB     : ${totalPosts}`);
  console.log("==========================\n");

  await mongoose.disconnect();
  process.exit(0);
}

run().catch((err) => {
  console.error("Extra seed failed:", err);
  process.exit(1);
});
