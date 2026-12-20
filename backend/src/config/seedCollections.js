import mongoose from "mongoose";
import dotenv from "dotenv";
import dns from "dns";
import fs from "fs/promises";
import path from "path";
import zlib from "zlib";
import {
  User,
  Post,
  Event,
  EventRegistration,
  Job,
  JobApplication,
  Project,
  MarketItem,
  LostAndFound,
  Conversation,
  Message,
  Notification,
  ModerationReport,
  MediaAsset,
  GalleryItem,
} from "../models/index.js";
import { getMongoUri } from "./db.js";
import { UPLOADS_ROOT } from "./cloudinary.js";

try {
  dns.setServers(["8.8.8.8", "1.1.1.1"]);
} catch {
  // ignore
}

dotenv.config();

const BASE_UPLOAD_URL = process.env.BACKEND_PUBLIC_URL || `http://localhost:${process.env.PORT || 5000}`;

// Pure Node PNG generator (valid RGBA PNG with vibrant gradient)
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) {
      c = (c >>> 1) ^ (c & 1 ? 0xedb88320 : 0);
    }
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, "ascii");
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function buildGradientPng(width, height, c1, c2, c3) {
  const raw = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y++) {
    const rowStart = y * (width * 4 + 1);
    raw[rowStart] = 0; // filter type None
    const ty = y / Math.max(1, height - 1);
    for (let x = 0; x < width; x++) {
      const tx = x / Math.max(1, width - 1);
      const t = (tx * 0.65 + ty * 0.35);
      let r, g, b;
      if (t < 0.5) {
        const k = t * 2;
        r = Math.round(c1[0] + (c2[0] - c1[0]) * k);
        g = Math.round(c1[1] + (c2[1] - c1[1]) * k);
        b = Math.round(c1[2] + (c2[2] - c1[2]) * k);
      } else {
        const k = (t - 0.5) * 2;
        r = Math.round(c2[0] + (c3[0] - c2[0]) * k);
        g = Math.round(c2[1] + (c3[1] - c2[1]) * k);
        b = Math.round(c2[2] + (c3[2] - c2[2]) * k);
      }

      // Subtle geometric diagonal highlight stripe
      const band = Math.abs((tx - ty * 0.8) - 0.15) < 0.04;
      if (band) {
        r = Math.min(255, r + 28);
        g = Math.min(255, g + 28);
        b = Math.min(255, b + 28);
      }

      const px = rowStart + 1 + x * 4;
      raw[px] = r;
      raw[px + 1] = g;
      raw[px + 2] = b;
      raw[px + 3] = 255;
    }
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const idat = zlib.deflateSync(raw);
  return Buffer.concat([
    Buffer.from("89504e470d0a1a0a", "hex"),
    pngChunk("IHDR", ihdr),
    pngChunk("IDAT", idat),
    pngChunk("IEND", Buffer.alloc(0)),
  ]);
}

async function ensureLocalImage(ownerId, folder, filename, colors) {
  const publicId = `local:${folder}/${filename}`;
  const existing = await MediaAsset.findOne({ publicId });
  const targetDir = path.join(UPLOADS_ROOT, folder);
  await fs.mkdir(targetDir, { recursive: true });
  const targetPath = path.join(targetDir, filename);
  const url = `${BASE_UPLOAD_URL}/uploads/${folder}/${filename}`;

  let fileSize = 0;
  try {
    const st = await fs.stat(targetPath);
    fileSize = st.size;
  } catch {
    const pngBuf = buildGradientPng(640, 420, colors[0], colors[1], colors[2]);
    await fs.writeFile(targetPath, pngBuf);
    fileSize = pngBuf.length;
  }

  if (existing) {
    return existing;
  }

  return MediaAsset.create({
    owner: ownerId,
    url,
    publicId,
    folder,
    format: "png",
    bytes: fileSize,
    width: 640,
    height: 420,
    originalName: filename,
    mimeType: "image/png",
  });
}

async function run() {
  const uri = getMongoUri();
  if (!uri) {
    console.error("MONGODB_URI / MONGO_URI is missing.");
    process.exit(1);
  }

  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
  console.log(`Connected: ${mongoose.connection.host}/${mongoose.connection.name}`);

  // Pick real users from MongoDB (both existing + seeded)
  const [
    parth,
    adminMain,
    anita,
    robotics,
    placementMain,
    manav,
    seedStudents,
    seedFaculty,
    seedClubs,
    seedPlacement,
  ] = await Promise.all([
    User.findOne({ email: "parth.gupta@tcsc.edu.in" }),
    User.findOne({ email: "admin@tcsc.edu.in" }),
    User.findOne({ email: "anita.rao@tcsc.edu.in" }),
    User.findOne({ email: "robotics@tcsc.edu.in" }),
    User.findOne({ email: "placement@tcsc.edu.in" }),
    User.findOne({ email: "maanav@tcsc.edu.in" }),
    User.find({ role: "student", isSeedTestUser: true }).limit(15),
    User.find({ role: "faculty", isSeedTestUser: true }).limit(5),
    User.find({ role: "club", isSeedTestUser: true }).limit(5),
    User.find({ role: "placement", isSeedTestUser: true }).limit(3),
  ]);

  const fallbackUser = adminMain || parth || seedStudents[0];
  if (!fallbackUser) {
    console.error("No users found in MongoDB. Run `npm run seed` first.");
    process.exit(1);
  }

  const s0 = seedStudents[0] || parth || fallbackUser;
  const s1 = seedStudents[1] || manav || fallbackUser;
  const s2 = seedStudents[2] || parth || fallbackUser;
  const s3 = seedStudents[3] || s0;
  const f0 = seedFaculty[0] || anita || fallbackUser;
  const f1 = seedFaculty[1] || anita || fallbackUser;
  const c0 = seedClubs[0] || robotics || fallbackUser;
  const c1 = seedClubs[1] || robotics || fallbackUser;
  const p0 = seedPlacement[0] || placementMain || fallbackUser;

  // Generate reusable local PNG assets for visual modules
  const [
    imgPostLab,
    imgPostClub,
    imgEvtTech,
    imgEvtCultural,
    imgEvtAI,
    imgProj1,
    imgProj2,
    imgMktBook,
    imgMktCalc,
    imgLfWatch,
    imgGal1,
    imgGal2,
    imgGal3,
    imgGal4,
    imgGal5,
    imgGal6,
  ] = await Promise.all([
    ensureLocalImage(f0._id, "posts", "seed-db-lab-schedule.png", [[131, 58, 180], [225, 48, 108], [247, 119, 55]]),
    ensureLocalImage(c0._id, "posts", "seed-hackathon-banner.png", [[225, 48, 108], [253, 29, 29], [252, 175, 69]]),
    ensureLocalImage(c0._id, "events", "seed-techfest-2026.png", [[131, 58, 180], [225, 48, 108], [252, 175, 69]]),
    ensureLocalImage(c1._id, "events", "seed-cultural-night.png", [[253, 29, 29], [247, 119, 55], [252, 175, 69]]),
    ensureLocalImage(f0._id, "events", "seed-ai-symposium.png", [[88, 28, 135], [131, 58, 180], [225, 48, 108]]),
    ensureLocalImage(s0._id, "projects", "seed-proj-attendance.png", [[131, 58, 180], [225, 48, 108], [247, 119, 55]]),
    ensureLocalImage(s1._id, "projects", "seed-proj-campus-nav.png", [[225, 48, 108], [247, 119, 55], [252, 175, 69]]),
    ensureLocalImage(s2._id, "market", "seed-mkt-os-book.png", [[131, 58, 180], [193, 53, 132], [247, 119, 55]]),
    ensureLocalImage(s3._id, "market", "seed-mkt-headphones.png", [[253, 29, 29], [225, 48, 108], [131, 58, 180]]),
    ensureLocalImage(s1._id, "lostfound", "seed-lf-idcard.png", [[247, 119, 55], [252, 175, 69], [225, 48, 108]]),
    ensureLocalImage(s0._id, "gallery", "seed-gal-campus-quad.png", [[131, 58, 180], [225, 48, 108], [252, 175, 69]]),
    ensureLocalImage(c0._id, "gallery", "seed-gal-robotics-arena.png", [[253, 29, 29], [247, 119, 55], [252, 175, 69]]),
    ensureLocalImage(f0._id, "gallery", "seed-gal-cloud-lab.png", [[131, 58, 180], [193, 53, 132], [225, 48, 108]]),
    ensureLocalImage(c1._id, "gallery", "seed-gal-annual-fest.png", [[225, 48, 108], [253, 29, 29], [247, 119, 55]]),
    ensureLocalImage(s2._id, "gallery", "seed-gal-cricket-finals.png", [[247, 119, 55], [252, 175, 69], [131, 58, 180]]),
    ensureLocalImage(p0._id, "gallery", "seed-gal-placement-honors.png", [[131, 58, 180], [225, 48, 108], [247, 119, 55]]),
  ]);

  const summary = {};

  // 1. Posts
  const postPayloads = [
    {
      author: f0._id,
      authorName: f0.name,
      authorEmail: f0.email,
      role: f0.role,
      dept: f0.dept,
      text: "Departmental Practical Schedule: Cloud & Distributed Systems viva begins Monday at 9:30 AM in Lab 4. Bring signed lab journals.",
      tag: "Announcement",
      refCode: "TCSC/IT/2026/104",
      images: [{ url: imgPostLab.url, publicId: imgPostLab.publicId, width: 640, height: 420, format: "png" }],
      attachments: [imgPostLab.url],
      likes: [s0._id, s1._id],
      comments: [{ user: s0._id, userName: s0.name, userRole: "student", text: "Thank you for the update!" }],
    },
    {
      author: c0._id,
      authorName: c0.name,
      authorEmail: c0.email,
      role: c0.role,
      dept: c0.dept,
      text: "Annual 24-Hour Campus Hackathon registrations close this Friday! Form teams of 2–4 and submit your problem track.",
      tag: "Event",
      images: [{ url: imgPostClub.url, publicId: imgPostClub.publicId, width: 640, height: 420, format: "png" }],
      attachments: [imgPostClub.url],
      likes: [s0._id, s2._id],
    },
    {
      author: s0._id,
      authorName: s0.name,
      authorEmail: s0.email,
      role: "student",
      dept: s0.dept,
      text: "Looking for 1 UI/UX designer and 1 Node.js developer to join our Smart Campus Attendance capstone team!",
      tag: "Project Update",
      stack: ["React", "Node.js", "MongoDB"],
      likes: [s1._id],
    },
    {
      author: p0._id,
      authorName: p0.name,
      authorEmail: p0.email,
      role: "placement",
      dept: p0.dept,
      text: "Mock technical interviews for final-year IT & CS batches start next Wednesday. Upload updated resumes in Placement Hub.",
      tag: "Placement",
      likes: [s0._id, s1._id, s2._id],
    },
    {
      author: f1._id,
      authorName: f1.name,
      authorEmail: f1.email,
      role: "faculty",
      dept: f1.dept,
      text: "Assignment 3 on Indexing & MongoDB Aggregation Pipelines has been released. Submission deadline: 28 Dec.",
      tag: "Assignment",
      refCode: "TCSC/CS/ASG-03",
      likes: [s2._id],
    },
  ];
  let postsInserted = 0;
  for (const p of postPayloads) {
    const exists = await Post.findOne({ text: p.text });
    if (!exists) {
      await Post.create(p);
      postsInserted++;
    }
  }
  summary.postsInserted = postsInserted;

  // 2. Events & Registrations
  const eventPayloads = [
    {
      title: "TechFest Hackathon 2026",
      host: c0.name,
      organizer: c0._id,
      date: "28 Dec 2026",
      time: "09:00 AM",
      venue: "Main Auditorium",
      cap: 150,
      registeredCount: 0,
      fee: "Free",
      desc: "24-hour inter-departmental software and hardware buildathon with mentorship from alumni.",
      tags: ["Technical", "Hackathon"],
      bannerUrl: imgEvtTech.url,
      bannerPublicId: imgEvtTech.publicId,
    },
    {
      title: "Winter Cultural & Music Showcase",
      host: c1.name,
      organizer: c1._id,
      date: "05 Jan 2027",
      time: "05:30 PM",
      venue: "Open Amphitheatre",
      cap: 300,
      registeredCount: 0,
      fee: "₹50",
      desc: "Evening performances by campus music, drama, and dance societies.",
      tags: ["Cultural", "Community"],
      bannerUrl: imgEvtCultural.url,
      bannerPublicId: imgEvtCultural.publicId,
    },
    {
      title: "Applied AI & MongoDB Atlas Workshop",
      host: f0.name,
      organizer: f0._id,
      date: "12 Jan 2027",
      time: "11:00 AM",
      venue: "Seminar Hall 1",
      cap: 80,
      registeredCount: 0,
      fee: "Free",
      desc: "Hands-on workshop on vector search, schema design, and scalable Express APIs.",
      tags: ["Workshop", "Technical"],
      bannerUrl: imgEvtAI.url,
      bannerPublicId: imgEvtAI.publicId,
    },
  ];
  let eventsInserted = 0;
  for (const ev of eventPayloads) {
    let doc = await Event.findOne({ title: ev.title });
    if (!doc) {
      doc = await Event.create(ev);
      eventsInserted++;
    }
    const registrants = [parth, adminMain, manav, s0, s1, s2].filter(Boolean);
    for (const u of registrants) {
      const regExists = await EventRegistration.findOne({ event: doc._id, user: u._id });
      if (!regExists) {
        await EventRegistration.create({ event: doc._id, user: u._id, status: "confirmed" });
        doc.registeredCount = (doc.registeredCount || 0) + 1;
      }
    }
    await doc.save();
  }
  summary.eventsInserted = eventsInserted;

  // 3. Jobs & Applications
  const jobPayloads = [
    {
      company: "CloudScale Systems",
      role: "Full-Stack MERN Engineer",
      ctc: "₹8.5 LPA",
      type: "Full-time",
      deadline: "15 Jan 2027",
      location: "Mumbai / Hybrid",
      description: "Build React + Node.js + MongoDB cloud dashboards.",
      criteria: "7.0+ CGPA, no active backlogs",
      postedBy: p0._id,
      applicantsCount: 0,
    },
    {
      company: "FinEdge Analytics",
      role: "Data & Backend Intern",
      ctc: "₹30k/mo + ₹7.2 LPA",
      type: "Internship+PPO",
      deadline: "20 Jan 2027",
      location: "BKC, Mumbai",
      description: "Python/Node APIs and real-time portfolio analytics.",
      criteria: "TY B.Sc. IT/CS/DS eligible",
      postedBy: p0._id,
      applicantsCount: 0,
    },
  ];
  let jobsInserted = 0;
  for (const j of jobPayloads) {
    let jobDoc = await Job.findOne({ company: j.company, role: j.role });
    if (!jobDoc) {
      jobDoc = await Job.create(j);
      jobsInserted++;
    }
    for (const st of [parth, manav, s0, s1, s2].filter(Boolean)) {
      const appExists = await JobApplication.findOne({ job: jobDoc._id, student: st._id });
      if (!appExists) {
        await JobApplication.create({
          job: jobDoc._id,
          student: st._id,
          studentName: st.name,
          studentRoll: st.roll || "N/A",
          studentDept: st.dept || "IT",
          cgpa: 8.4,
          status: "Applied",
        });
        jobDoc.applicantsCount = (jobDoc.applicantsCount || 0) + 1;
      }
    }
    await jobDoc.save();
  }
  summary.jobsInserted = jobsInserted;

  // 4. Projects
  const projectPayloads = [
    {
      title: "Smart QR Attendance & Analytics",
      desc: "Dynamic rotating QR attendance platform with MongoDB analytics for faculty.",
      owner: s0._id,
      ownerName: s0.name,
      need: ["React", "Node.js", "MongoDB"],
      seats: 4,
      members: [s0._id, s1._id],
      coverImage: imgProj1.url,
      coverImagePublicId: imgProj1.publicId,
    },
    {
      title: "Campus Navigation & Timetable Bot",
      desc: "Interactive classroom locator and real-time schedule reminder assistant.",
      owner: s1._id,
      ownerName: s1.name,
      need: ["React", "Express", "TailwindCSS"],
      seats: 5,
      members: [s1._id],
      coverImage: imgProj2.url,
      coverImagePublicId: imgProj2.publicId,
    },
  ];
  let projectsInserted = 0;
  for (const pr of projectPayloads) {
    const exists = await Project.findOne({ title: pr.title });
    if (!exists) {
      await Project.create(pr);
      projectsInserted++;
    }
  }
  summary.projectsInserted = projectsInserted;

  // 5. Market Items
  const marketPayloads = [
    {
      title: "Database System Concepts (7th Ed.)",
      price: "₹350",
      seller: s2._id,
      sellerName: s2.name,
      sellerEmail: s2.email,
      cond: "Like New",
      cat: "Books",
      desc: "Clean hardcover copy, ideal for Semester V/VI.",
      imageUrl: imgMktBook.url,
      imagePublicId: imgMktBook.publicId,
    },
    {
      title: "Wireless Studio Headphones",
      price: "₹950",
      seller: s3._id,
      sellerName: s3.name,
      sellerEmail: s3.email,
      cond: "Good",
      cat: "Electronics",
      desc: "Great battery backup, includes USB-C charging cable.",
      imageUrl: imgMktCalc.url,
      imagePublicId: imgMktCalc.publicId,
    },
  ];
  let marketInserted = 0;
  for (const m of marketPayloads) {
    const exists = await MarketItem.findOne({ title: m.title });
    if (!exists) {
      await MarketItem.create(m);
      marketInserted++;
    }
  }
  summary.marketInserted = marketInserted;

  // 6. Lost & Found
  const lfPayloads = [
    {
      code: "INC-26-201",
      type: "Found",
      item: "Campus Library RFID Smart Card",
      where: "Reading Hall, 2nd Floor",
      when: "Today",
      by: s1.name,
      reporter: s1._id,
      contactInfo: s1.email,
      desc: "Submitted to Library Desk; verify roll number to collect.",
      imageUrl: imgLfWatch.url,
      imagePublicId: imgLfWatch.publicId,
      status: "Open",
    },
    {
      code: "INC-26-202",
      type: "Lost",
      item: "Silver Stainless Flask Bottle",
      where: "IT Lab 2",
      when: "Yesterday",
      by: s0.name,
      reporter: s0._id,
      contactInfo: s0.email,
      desc: "Has a small blue sticker on the cap.",
      status: "Open",
    },
  ];
  let lfInserted = 0;
  for (const l of lfPayloads) {
    const exists = await LostAndFound.findOne({ code: l.code });
    if (!exists) {
      await LostAndFound.create(l);
      lfInserted++;
    }
  }
  summary.lostFoundInserted = lfInserted;

  // 7. Shared Campus Gallery (all 6 categories populated!)
  const galleryPayloads = [
    {
      title: "Morning Sun Over Central Campus Quad",
      caption: "Students heading into morning practical labs.",
      category: "Campus Life",
      imageUrl: imgGal1.url,
      imagePublicId: imgGal1.publicId,
      width: 640,
      height: 420,
      format: "png",
      uploadedBy: s0._id,
      uploaderName: s0.name,
      uploaderRole: "student",
      uploaderDept: s0.dept,
      likes: [parth?._id || s1._id, adminMain?._id || s2._id],
    },
    {
      title: "Robotics Arena Finals Preparation",
      caption: "Teams calibrating autonomous bots ahead of RoboWars.",
      category: "Events",
      imageUrl: imgGal2.url,
      imagePublicId: imgGal2.publicId,
      width: 640,
      height: 420,
      format: "png",
      uploadedBy: c0._id,
      uploaderName: c0.name,
      uploaderRole: "club",
      uploaderDept: c0.dept,
      likes: [s0._id, s1._id],
    },
    {
      title: "Cloud Architecture & MERN Lab Session",
      caption: "Final-year capstone teams testing REST APIs and MongoDB Atlas.",
      category: "Labs & Projects",
      imageUrl: imgGal3.url,
      imagePublicId: imgGal3.publicId,
      width: 640,
      height: 420,
      format: "png",
      uploadedBy: f0._id,
      uploaderName: f0.name,
      uploaderRole: "faculty",
      uploaderDept: f0.dept,
      likes: [s0._id],
    },
    {
      title: "Cultural & Music Night Stage Lights",
      caption: "Opening performance at the amphitheatre.",
      category: "Clubs",
      imageUrl: imgGal4.url,
      imagePublicId: imgGal4.publicId,
      width: 640,
      height: 420,
      format: "png",
      uploadedBy: c1._id,
      uploaderName: c1.name,
      uploaderRole: "club",
      uploaderDept: c1.dept,
      likes: [s2._id],
    },
    {
      title: "Inter-Department Cricket Finals",
      caption: "TY IT vs TY CS championship match highlights.",
      category: "Sports",
      imageUrl: imgGal5.url,
      imagePublicId: imgGal5.publicId,
      width: 640,
      height: 420,
      format: "png",
      uploadedBy: s2._id,
      uploaderName: s2.name,
      uploaderRole: "student",
      uploaderDept: s2.dept,
      likes: [s0._id, s1._id],
    },
    {
      title: "2026 Placement Honors & Orientation",
      caption: "Celebrating shortlisted candidates from campus drives.",
      category: "Achievements",
      imageUrl: imgGal6.url,
      imagePublicId: imgGal6.publicId,
      width: 640,
      height: 420,
      format: "png",
      uploadedBy: p0._id,
      uploaderName: p0.name,
      uploaderRole: "placement",
      uploaderDept: p0.dept,
      likes: [parth?._id || s0._id],
    },
  ];
  let galleryInserted = 0;
  for (const g of galleryPayloads) {
    const exists = await GalleryItem.findOne({ title: g.title });
    if (!exists) {
      await GalleryItem.create(g);
      galleryInserted++;
    }
  }
  summary.galleryInserted = galleryInserted;

  // 8. Conversations & Messages (between existing users + seeded users so Admin/Parth/Manav see live chats!)
  const threadPairs = [
    [
      adminMain || fallbackUser,
      f0,
      [
        { sender: f0, text: "Hello Admin, we have uploaded the Semester V internal lab schedule." },
        { sender: adminMain || fallbackUser, text: "Received, Dr. — all student directories and circular alerts are live." },
      ],
    ],
    [
      adminMain || fallbackUser,
      p0,
      [
        { sender: p0, text: "CloudScale Systems drive is live on Placement Hub. 8.5 LPA CTC confirmed." },
      ],
    ],
    [
      parth || s0,
      manav || s1,
      [
        { sender: manav || s1, text: "Hey Parth, checked the MongoDB Atlas cluster — all 506 users are synced!" },
        { sender: parth || s0, text: "Awesome! Testing the Shared Gallery and Messaging views now." },
      ],
    ],
    [
      parth || s0,
      f0,
      [
        { sender: f0, text: "Please bring your capstone synopsis tomorrow afternoon." },
      ],
    ],
  ];

  let convInserted = 0;
  let msgInserted = 0;
  for (const [uA, uB, msgs] of threadPairs) {
    if (!uA || !uB || uA._id.toString() === uB._id.toString()) continue;
    let conv = await Conversation.findOne({
      participants: { $all: [uA._id, uB._id], $size: 2 },
    });
    if (!conv) {
      conv = await Conversation.create({
        participants: [uA._id, uB._id],
        lastMessage: msgs[msgs.length - 1].text,
        lastMessageAt: new Date(),
      });
      convInserted++;
      for (const m of msgs) {
        await Message.create({
          conversationId: conv._id,
          sender: m.sender._id,
          senderName: m.sender.name,
          text: m.text,
          readBy: [m.sender._id],
        });
        msgInserted++;
      }
    }
  }
  summary.conversationsInserted = convInserted;
  summary.messagesInserted = msgInserted;

  // 9. Notifications (for Admin, Parth, Manav, Anita, Robotics, Placement, and top seeded users)
  const notifTargets = [adminMain, parth, manav, anita, robotics, placementMain, s0, s1].filter(Boolean);
  let notifInserted = 0;
  for (const recipient of notifTargets) {
    const existingCount = await Notification.countDocuments({ recipient: recipient._id });
    if (existingCount === 0 || recipient.email === "admin@tcsc.edu.in" || recipient.email === "maanav@tcsc.edu.in") {
      const defaults = [
        {
          recipient: recipient._id,
          text: "500 seeded campus member accounts are now active in MongoDB Directory.",
          type: "system",
          link: "explore",
          unread: true,
        },
        {
          recipient: recipient._id,
          text: "New photo album published in Shared Campus Gallery.",
          type: "gallery",
          link: "gallery",
          unread: true,
        },
        {
          recipient: recipient._id,
          text: "TechFest Hackathon 2026 event banner and registrations are open.",
          type: "event",
          link: "events",
          unread: false,
        },
      ];
      for (const n of defaults) {
        const exists = await Notification.findOne({ recipient: n.recipient, text: n.text });
        if (!exists) {
          await Notification.create(n);
          notifInserted++;
        }
      }
    }
  }
  summary.notificationsInserted = notifInserted;

  // 10. Moderation Reports (linked to real Posts / MarketItems so Admin Console Moderation Queue is populated!)
  const samplePost = await Post.findOne();
  const sampleMarket = await MarketItem.findOne();
  const sampleLF = await LostAndFound.findOne();
  const reportPayloads = [];
  if (samplePost) {
    reportPayloads.push({
      targetType: "post",
      targetId: samplePost._id,
      reportedBy: s0._id,
      reporterName: s0.name,
      text: "Verify circular reference number before pinning to Campus Feed",
      status: "pending",
    });
  }
  if (sampleMarket) {
    reportPayloads.push({
      targetType: "market_item",
      targetId: sampleMarket._id,
      reportedBy: s1._id,
      reporterName: s1.name,
      text: "Confirm textbook edition matches current Semester V syllabus",
      status: "pending",
    });
  }
  if (sampleLF) {
    reportPayloads.push({
      targetType: "lost_found",
      targetId: sampleLF._id,
      reportedBy: s2._id,
      reporterName: s2.name,
      text: "Security desk verification completed for reported item",
      status: "reviewed",
      actionTaken: "Verified by campus security",
      reviewedBy: (adminMain || fallbackUser)._id,
    });
  }
  let reportsInserted = 0;
  for (const r of reportPayloads) {
    const exists = await ModerationReport.findOne({ targetId: r.targetId, text: r.text });
    if (!exists) {
      await ModerationReport.create(r);
      reportsInserted++;
    }
  }
  summary.moderationReportsInserted = reportsInserted;

  // Print final live collection totals
  const finalTotals = {
    users: await User.countDocuments(),
    posts: await Post.countDocuments(),
    events: await Event.countDocuments(),
    eventregistrations: await EventRegistration.countDocuments(),
    jobs: await Job.countDocuments(),
    jobapplications: await JobApplication.countDocuments(),
    projects: await Project.countDocuments(),
    marketitems: await MarketItem.countDocuments(),
    lostandfounds: await LostAndFound.countDocuments(),
    galleryitems: await GalleryItem.countDocuments(),
    mediaassets: await MediaAsset.countDocuments(),
    conversations: await Conversation.countDocuments(),
    messages: await Message.countDocuments(),
    notifications: await Notification.countDocuments(),
    moderationreports: await ModerationReport.countDocuments(),
  };

  console.log("\n=== Collection Seeding Summary ===");
  console.log("Newly inserted:", summary);
  console.log("Live MongoDB counts:", finalTotals);
  console.log("==================================\n");

  await mongoose.disconnect();
  process.exit(0);
}

run().catch((err) => {
  console.error("Collection seeding failed:", err);
  process.exit(1);
});
