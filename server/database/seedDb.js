const path = require('path');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const { connectDB } = require('../src/config/db');
const User = require('../src/models/User');
const Team = require('../src/models/Team');
const Recruitment = require('../src/models/Recruitment');
const JoinRequest = require('../src/models/JoinRequest');
const Message = require('../src/models/Message');
const Notification = require('../src/models/Notification');

async function seedDatabase() {
  const connected = await connectDB();
  if (!connected) {
    console.error('❌ Could not connect to MongoDB. Aborting seed.');
    process.exit(1);
  }

  try {
    console.log('Clearing existing MongoDB collections...');
    await Promise.all([
      Notification.deleteMany({}),
      Message.deleteMany({}),
      JoinRequest.deleteMany({}),
      Recruitment.deleteMany({}),
      Team.deleteMany({}),
      User.deleteMany({})
    ]);

    console.log('Hashing passwords...');
    const defaultPassword = 'Password@123';
    const hashedPassword = await bcrypt.hash(defaultPassword, 10);

    // 1. Seed Users (with embedded skills)
    console.log('Seeding users...');
    const users = await User.insertMany([
      {
        name: 'Aarav Sharma',
        email: 'aarav.sharma@example.com',
        password_hash: hashedPassword,
        college: 'KIET Group of Institutions, Ghaziabad',
        bio: 'Full Stack MERN Developer. 2x hackathon winner, passionate about health-tech and logistics.',
        github_url: 'https://github.com/aarav-sharma',
        skills: ['React', 'Node.js', 'Express', 'MongoDB', 'Tailwind CSS']
      },
      {
        name: 'Sneha Patel',
        email: 'sneha.patel@example.com',
        password_hash: hashedPassword,
        college: 'VJTI, Mumbai',
        bio: 'AI/ML enthusiast and Python programmer exploring sustainable tech and smart campus solutions.',
        github_url: 'https://github.com/sneha-patel',
        skills: ['Python', 'TensorFlow', 'FastAPI', 'Pandas', 'Data Analysis']
      },
      {
        name: 'Rohit Verma',
        email: 'rohit.verma@example.com',
        password_hash: hashedPassword,
        college: 'SRM Institute of Science and Technology, Chennai',
        bio: 'Frontend craftsman specializing in React, Tailwind CSS, and interactive state management.',
        github_url: 'https://github.com/rohit-verma',
        skills: ['React', 'JavaScript', 'Tailwind CSS', 'Redux', 'HTML5']
      },
      {
        name: 'Ananya Iyer',
        email: 'ananya.iyer@example.com',
        password_hash: hashedPassword,
        college: 'RV College of Engineering, Bengaluru',
        bio: 'UI/UX Designer who loves crafting human-centered design systems and design-to-code workflows.',
        github_url: 'https://github.com/ananya-iyer',
        skills: ['Figma', 'UI/UX Design', 'User Research', 'Wireframing', 'Prototyping']
      },
      {
        name: 'Vikram Singh',
        email: 'vikram.singh@example.com',
        password_hash: hashedPassword,
        college: 'DTU, New Delhi',
        bio: 'Backend & systems programmer interested in database optimization, APIs, and microservices.',
        github_url: 'https://github.com/vikram-singh',
        skills: ['Node.js', 'MongoDB', 'Docker', 'REST APIs', 'Express']
      },
      {
        name: 'Priya Nair',
        email: 'priya.nair@example.com',
        password_hash: hashedPassword,
        college: 'BITS Pilani, Goa Campus',
        bio: 'Mobile and web app developer skilled in Flutter, React, and RESTful service integrations.',
        github_url: 'https://github.com/priya-nair',
        skills: ['Flutter', 'React', 'JavaScript', 'Git', 'Firebase']
      }
    ]);

    // 2. Seed Teams (with leader & confirmed members embedded)
    console.log('Seeding teams...');
    const team1 = await Team.create({
      team_name: 'CodeCraft Innovators',
      leader_id: users[0]._id,
      hackathon_name: 'Smart India Hackathon 2026',
      project_title: 'MedSync – Rural Healthcare Drone & Telemedicine Dispatch',
      project_description:
        'An automated emergency medicine delivery and triage network connecting remote primary healthcare centers with district hospitals. Features real-time GPS telemetry, cold-chain inventory alerts, and instant doctor telemedicine consultations.',
      max_members: 4,
      members: [
        { user_id: users[0]._id, member_role: 'Team Leader & Full Stack' },
        { user_id: users[2]._id, member_role: 'Frontend Developer' }
      ]
    });

    const team2 = await Team.create({
      team_name: 'EcoByte Collective',
      leader_id: users[1]._id,
      hackathon_name: 'HackIndia 2026',
      project_title: 'CarbonTrace – Campus Food Surplus & Energy Optimizer',
      project_description:
        'An IoT and analytics dashboard that tracks cafeteria surplus food distribution and hostel energy consumption to reduce university carbon footprints and feed local shelters.',
      max_members: 4,
      members: [
        { user_id: users[1]._id, member_role: 'Team Leader & ML Engineer' },
        { user_id: users[3]._id, member_role: 'UI/UX Designer' }
      ]
    });

    const team3 = await Team.create({
      team_name: 'FinFlow Labs',
      leader_id: users[4]._id,
      hackathon_name: 'FinTech Breakthrough Hackathon 2026',
      project_title: 'MicroLend – Peer-to-Peer Microcredit for Student Builders',
      project_description:
        'Decentralized micro-lending platform allowing college students to crowdfund campus startup projects with transparent milestone-based fund releases and verified peer reviews.',
      max_members: 3,
      members: [
        { user_id: users[4]._id, member_role: 'Team Leader & Backend Developer' }
      ]
    });

    // 3. Seed Recruitments
    console.log('Seeding recruitment posts...');
    const recruitments = await Recruitment.insertMany([
      {
        team_id: team1._id,
        position_title: 'Frontend React Developer',
        required_skills: 'React, Tailwind CSS, REST APIs, JavaScript',
        openings: 1,
        deadline: new Date('2026-11-20'),
        description:
          'We need an enthusiastic React developer to build interactive drone telemetry widgets, live map route visualization, and emergency triage order forms.',
        status: 'open'
      },
      {
        team_id: team1._id,
        position_title: 'UI/UX & Product Designer',
        required_skills: 'Figma, Wireframing, User Research, Prototyping',
        openings: 1,
        deadline: new Date('2026-11-15'),
        description:
          'Looking for a designer to craft clean, accessible dashboards for emergency medical personnel and field clinics under low connectivity conditions.',
        status: 'open'
      },
      {
        team_id: team2._id,
        position_title: 'Backend Node.js & Database Architect',
        required_skills: 'Node.js, Express, MongoDB, REST APIs',
        openings: 1,
        deadline: new Date('2026-11-25'),
        description:
          'Need a dependable backend engineer to design scalable IoT ingestion endpoints, aggregate sensor telemetry, and structure MongoDB Mongoose schemas.',
        status: 'open'
      },
      {
        team_id: team2._id,
        position_title: 'Computer Vision & Python Specialist',
        required_skills: 'Python, OpenCV, PyTorch, FastAPI',
        openings: 0,
        deadline: new Date('2026-11-05'),
        description: 'Position filled. Built automated tray scanning for cafeteria surplus monitoring.',
        status: 'closed'
      },
      {
        team_id: team3._id,
        position_title: 'Mobile App Developer',
        required_skills: 'React Native, Mobile UI, Axios, State Management',
        openings: 1,
        deadline: new Date('2026-11-30'),
        description:
          'Build intuitive cross-platform mobile client for student borrowers and mentors to review loan milestone disbursements.',
        status: 'open'
      }
    ]);

    // 4. Seed Join Requests
    console.log('Seeding join requests...');
    const joinRequests = await JoinRequest.insertMany([
      {
        recruitment_id: recruitments[0]._id,
        applicant_id: users[5]._id, // Priya Nair
        introduction:
          'Hi Aarav! I have built 3 hackathon projects using React and Tailwind. I would love to build the emergency triage and drone telemetry dashboard!',
        status: 'pending'
      },
      {
        recruitment_id: recruitments[2]._id,
        applicant_id: users[4]._id, // Vikram Singh
        introduction:
          'Hello Sneha, I have deep experience in Node.js, Express, and MongoDB optimizations. Would be thrilled to architect the IoT backend for EcoByte!',
        status: 'pending'
      }
    ]);

    // 5. Seed Contact Messages
    console.log('Seeding contact messages...');
    const contactMsg = await Message.create({
      team_id: team1._id,
      sender_id: users[4]._id, // Vikram Singh
      subject: 'Question regarding telemetry architecture',
      message:
        'Hey Aarav, awesome project idea! Are you planning on adding offline-first synchronization for rural clinics with weak cellular network reception?'
    });

    // 6. Seed Notifications
    console.log('Seeding notifications...');
    await Notification.insertMany([
      {
        user_id: users[0]._id,
        type: 'join_request',
        title: 'New application for Frontend React Developer',
        message: 'Priya Nair applied to join CodeCraft Innovators as Frontend React Developer.',
        related_id: joinRequests[0]._id,
        is_read: false
      },
      {
        user_id: users[0]._id,
        type: 'new_message',
        title: 'New inquiry for CodeCraft Innovators',
        message: 'Vikram Singh sent a message: "Question regarding telemetry architecture"',
        related_id: contactMsg._id,
        is_read: false
      },
      {
        user_id: users[1]._id,
        type: 'join_request',
        title: 'New application for Backend Node.js & Database Architect',
        message: 'Vikram Singh applied to join EcoByte Collective as Backend Node.js & Database Architect.',
        related_id: joinRequests[1]._id,
        is_read: false
      }
    ]);

    console.log('✅ MongoDB seeded successfully with realistic student hackathon data!');
    console.log('Sample login credentials:');
    console.log('  Email: aarav.sharma@example.com (Team Leader)');
    console.log('  Email: rohit.verma@example.com (Student/Member)');
    console.log('  Password: Password@123');
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  } finally {
    await mongoose.connection.close();
    console.log('MongoDB connection closed.');
  }
}

seedDatabase();
