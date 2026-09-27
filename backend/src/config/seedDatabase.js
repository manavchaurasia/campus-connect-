import mongoose from "mongoose";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import dns from "dns";
import {
  User,
  Post,
  Event,
  Job,
  Project,
  MarketItem,
  LostAndFound,
  Notification,
} from "../models/index.js";

// Ensure DNS resolution for MongoDB Atlas SRV records
try {
  dns.setServers(["8.8.8.8", "1.1.1.1"]);
} catch (e) {
  // fallback
}

dotenv.config();

const seedData = async () => {
  try {
    if (!process.env.MONGO_URI) {
      console.error("❌ MONGO_URI is not defined in .env");
      process.exit(1);
    }

    console.log("Connecting to MongoDB for seeding...");
    await mongoose.connect(process.env.MONGO_URI);
    console.log(" Connected to MongoDB");

    // 1. Clear existing seed data (optional or clean slate)
    console.log("Clearing previous collections...");
    await Promise.all([
      User.deleteMany({}),
      Post.deleteMany({}),
      Event.deleteMany({}),
      Job.deleteMany({}),
      Project.deleteMany({}),
      MarketItem.deleteMany({}),
      LostAndFound.deleteMany({}),
      Notification.deleteMany({}),
    ]);

    // 2. Hash default password
    const hashedPassword = await bcrypt.hash("campus123", 10);

    // 3. Create Seed Users
    console.log("Creating Seed Users...");
    const users = await User.insertMany([
      {
        name: "Parth Gupta",
        email: "parth.gupta@tcsc.edu.in",
        password: hashedPassword,
        role: "student",
        roll: "261777",
        dept: "Information Technology",
        bio: "Full Stack & DevOps enthusiast.",
        skills: ["React", "Java", "Docker", "Node.js"],
      },
      {
        name: "Dr. Anita Rao",
        email: "anita.rao@tcsc.edu.in",
        password: hashedPassword,
        role: "faculty",
        dept: "IT Dept",
        bio: "Professor & Head of Department.",
      },
      {
        name: "Robotics Club",
        email: "robotics@tcsc.edu.in",
        password: hashedPassword,
        role: "club",
        dept: "Tech Council",
        bio: "Official robotics and hardware club.",
      },
      {
        name: "Placement Cell",
        email: "placement@tcsc.edu.in",
        password: hashedPassword,
        role: "placement",
        dept: "T&P Office",
        bio: "Training & Placement Cell.",
      },
      {
        name: "Campus Admin",
        email: "admin@tcsc.edu.in",
        password: hashedPassword,
        role: "admin",
        dept: "Administration",
        bio: "CampusConnect Super Admin.",
      },
    ]);

    const studentUser = users[0];
    const facultyUser = users[1];
    const clubUser = users[2];
    const placementUser = users[3];

    // 4. Create Posts
    console.log("Creating Seed Posts...");
    await Post.insertMany([
      {
        author: facultyUser._id,
        authorName: facultyUser.name,
        authorEmail: facultyUser.email,
        role: "faculty",
        dept: "IT Dept",
        text: "Reminder: Database Systems internal exam moved to Friday, 10:00 AM, Lab 3. Syllabus: Units 1–4 only.",
        tag: "Announcement",
        likes: [studentUser._id],
        comments: [
          {
            user: studentUser._id,
            userName: studentUser.name,
            userRole: "student",
            text: "Noted, thank you ma'am!",
          },
        ],
      },
      {
        author: studentUser._id,
        authorName: studentUser.name,
        authorEmail: studentUser.email,
        role: "student",
        dept: "TY IT",
        text: "Shipped the auth module for our final year project — JWT + refresh tokens + role guards working end to end.",
        tag: "Project Update",
        likes: [],
      },
      {
        author: clubUser._id,
        authorName: clubUser.name,
        authorEmail: clubUser.email,
        role: "club",
        dept: "Tech Council",
        text: "RoboWars 2026 registrations are open. Teams of up to 4, ₹200/team. Last date: 20 July.",
        tag: "Event",
        likes: [studentUser._id],
      },
      {
        author: placementUser._id,
        authorName: placementUser.name,
        authorEmail: placementUser.email,
        role: "placement",
        dept: "T&P Office",
        text: "Infosys Springboard drive — 45 openings for Systems Engineer roles. Eligibility: 60%+ throughout, no active backlogs.",
        tag: "Placement",
        likes: [],
      },
    ]);

    // 5. Create Events
    console.log("Creating Seed Events...");
    await Event.insertMany([
      {
        title: "RoboWars 2026",
        host: "Robotics Club",
        organizer: clubUser._id,
        date: "20 Jul 2026",
        time: "10:00 AM",
        venue: "Main Auditorium",
        cap: 120,
        registeredCount: 87,
        fee: "₹200/team",
        desc: "Flagship robo-combat tournament. Teams of up to 4.",
        tags: ["Technical", "Team Event"],
      },
      {
        title: "Placement Orientation — Batch 2027",
        host: "Placement Cell",
        organizer: placementUser._id,
        date: "22 Jul 2026",
        time: "11:30 AM",
        venue: "Seminar Hall 2",
        cap: 300,
        registeredCount: 212,
        fee: "Free",
        desc: "Mandatory orientation covering resume building and drive eligibility.",
        tags: ["Placement", "Mandatory"],
      },
      {
        title: "UI/UX Design Sprint",
        host: "Dept. of IT",
        organizer: facultyUser._id,
        date: "25 Jul 2026",
        time: "9:30 AM",
        venue: "Design Lab, 4th Floor",
        cap: 40,
        registeredCount: 36,
        fee: "₹100",
        desc: "A one-day intensive on Figma prototyping and usability testing.",
        tags: ["Workshop"],
      },
    ]);

    // 6. Create Jobs
    console.log("Creating Seed Jobs...");
    await Job.insertMany([
      {
        company: "Infosys Springboard",
        role: "Systems Engineer",
        ctc: "₹4.5 LPA",
        type: "Full-time",
        deadline: "18 Jul 2026",
        location: "Pune / Bangalore",
        description: "Openings for Systems Engineer across cloud and modern dev.",
        postedBy: placementUser._id,
        applicantsCount: 212,
      },
      {
        company: "Zeta Cloud Labs",
        role: "Backend Intern → FTE",
        ctc: "₹22k/mo + ₹6 LPA",
        type: "Internship+PPO",
        deadline: "21 Jul 2026",
        location: "Mumbai",
        description: "Node.js and microservices developer position.",
        postedBy: placementUser._id,
        applicantsCount: 64,
      },
      {
        company: "NovaBank Fintech",
        role: "Java Developer",
        ctc: "₹6.2 LPA",
        type: "Full-time",
        deadline: "25 Jul 2026",
        location: "Mumbai",
        description: "Core Java, Spring Boot and SQL banking backend roles.",
        postedBy: placementUser._id,
        applicantsCount: 98,
      },
    ]);

    // 7. Create Projects
    console.log("Creating Seed Projects...");
    await Project.insertMany([
      {
        title: "Campus Carpool Matcher",
        desc: "Matches students commuting from similar routes for shared rides.",
        owner: studentUser._id,
        ownerName: studentUser.name,
        need: ["React", "Node.js", "Maps API"],
        seats: 4,
        members: [studentUser._id],
      },
      {
        title: "AI Notes Summarizer",
        desc: "Summarizes lecture PDFs into structured revision notes.",
        owner: studentUser._id,
        ownerName: studentUser.name,
        need: ["Python", "NLP", "Flask"],
        seats: 4,
        members: [studentUser._id],
      },
    ]);

    // 8. Create Marketplace Items
    console.log("Creating Seed Marketplace items...");
    await MarketItem.insertMany([
      {
        title: "Data Structures (Reference Textbook)",
        price: "₹250",
        seller: studentUser._id,
        sellerName: studentUser.name,
        sellerEmail: studentUser.email,
        cond: "Good",
        cat: "Books",
        desc: "Standard reference book for 3rd sem CS/IT.",
      },
      {
        title: "Drafter Kit — barely used",
        price: "₹150",
        seller: studentUser._id,
        sellerName: studentUser.name,
        sellerEmail: studentUser.email,
        cond: "Like new",
        cat: "Stationery",
        desc: "Complete mini drafter kit with sheet container.",
      },
      {
        title: "Casio fx-991ES Plus Scientific Calculator",
        price: "₹400",
        seller: studentUser._id,
        sellerName: studentUser.name,
        sellerEmail: studentUser.email,
        cond: "Fair",
        cat: "Electronics",
        desc: "Working perfectly, original battery replaced last month.",
      },
    ]);

    // 9. Create Lost & Found Items
    console.log("Creating Seed Lost & Found...");
    await LostAndFound.insertMany([
      {
        type: "Lost",
        item: "Black Casio Calculator",
        where: "Lab 3",
        when: "11 Jul",
        by: "Parth Gupta",
        reporter: studentUser._id,
        contactInfo: "parth.gupta@tcsc.edu.in",
        status: "Open",
      },
      {
        type: "Found",
        item: "Blue Wired Earphones",
        where: "Canteen",
        when: "10 Jul",
        by: "Security Desk",
        reporter: null,
        contactInfo: "Collect from Gate 1 Security",
        status: "Open",
      },
    ]);

    // 10. Create Notifications
    console.log("Creating Seed Notifications...");
    await Notification.insertMany([
      {
        recipient: studentUser._id,
        text: "Dr. Anita Rao posted a new announcement in Database Systems.",
        type: "faculty",
        unread: true,
      },
      {
        recipient: studentUser._id,
        text: "Your Skill profile was viewed by Placement Cell.",
        type: "placement",
        unread: true,
      },
      {
        recipient: studentUser._id,
        text: "RoboWars 2026 registration closes in 8 days.",
        type: "event",
        unread: false,
      },
    ]);

    console.log(" Database seeded successfully with all collections and documents!");
    process.exit(0);
  } catch (error) {
    console.error("❌ Seeding failed:", error);
    process.exit(1);
  }
};

seedData();
