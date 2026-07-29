import * as SQLite from 'expo-sqlite';
import { Platform } from 'react-native';

let db;

export const initDB = async () => {
  if (!db) {
    if (Platform.OS === 'web') {
      const STORAGE_KEY = 'communityHubDB_v7';
      const loadMemoryDB = () => {
        let dbState = {
          Communities: [
            { id: 1, name: 'Main Community', description: 'Central hub for general networking, news, and member updates', category: 'General', city: 'New York', status: 'Active', createdAt: new Date().toISOString() },
            { id: 2, name: 'Developers & Tech Hub', description: 'Software engineering, AI models, web3, and cloud technology', category: 'Technology', city: 'San Francisco', status: 'Active', createdAt: new Date().toISOString() },
            { id: 3, name: 'Entrepreneurs & Startup Club', description: 'Founders, venture capital, mentorship, and scaling businesses', category: 'Business', city: 'Austin', status: 'Active', createdAt: new Date().toISOString() },
            { id: 4, name: 'Creative Designers Circle', description: 'UI/UX design, graphic arts, branding, and digital media', category: 'Arts & Media', city: 'London', status: 'Active', createdAt: new Date().toISOString() },
            { id: 5, name: 'Fitness & Health Network', description: 'Workouts, nutrition, wellness, and endurance events', category: 'Health & Fitness', city: 'Chicago', status: 'Active', createdAt: new Date().toISOString() },
            { id: 6, name: 'Digital Marketing Guild', description: 'SEO, social growth, performance advertising, and content strategy', category: 'Marketing', city: 'Toronto', status: 'Active', createdAt: new Date().toISOString() },
            { id: 7, name: 'Real Estate & Investors Network', description: 'Property deals, commercial investments, and portfolio growth', category: 'Finance', city: 'Miami', status: 'Active', createdAt: new Date().toISOString() },
            { id: 8, name: 'AI & Robotics Forum', description: 'Machine learning research, autonomous systems, and hardware tech', category: 'Technology', city: 'Seattle', status: 'Active', createdAt: new Date().toISOString() }
          ],
          Members: [
            { id: 1, fullName: 'John Doe', phone: '9876543210', password: 'password123', companyName: 'TechCorp Solutions', communityId: 1, status: 'Approved', photo: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80', createdAt: new Date().toISOString() },
            { id: 2, fullName: 'Sarah Smith', phone: '9876543211', password: 'password123', companyName: 'DesignStudio Agency', communityId: 4, status: 'Approved', photo: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80', createdAt: new Date().toISOString() },
            { id: 3, fullName: 'Michael Brown', phone: '9876543212', password: 'password123', companyName: 'FinTech Labs', communityId: 3, status: 'Approved', photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80', createdAt: new Date().toISOString() },
            { id: 4, fullName: 'Emily Davis', phone: '9876543213', password: 'password123', companyName: 'HealthPlus Wellness', communityId: 5, status: 'Approved', photo: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=400&q=80', createdAt: new Date().toISOString() },
            { id: 5, fullName: 'David Wilson', phone: '9876543214', password: 'password123', companyName: 'CloudVentures', communityId: 2, status: 'Approved', photo: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80', createdAt: new Date().toISOString() },
            { id: 6, fullName: 'Jessica Taylor', phone: '9876543215', password: 'password123', companyName: 'AI Innovations', communityId: 8, status: 'Approved', photo: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80', createdAt: new Date().toISOString() },
            { id: 7, fullName: 'Robert Martinez', phone: '9876543216', password: 'password123', companyName: 'CyberDefense Corp', communityId: 2, status: 'Approved', photo: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=400&q=80', createdAt: new Date().toISOString() },
            { id: 8, fullName: 'Amanda Anderson', phone: '9876543217', password: 'password123', companyName: 'MediaStream Global', communityId: 6, status: 'Approved', photo: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=400&q=80', createdAt: new Date().toISOString() },
            { id: 9, fullName: 'James Thomas', phone: '9876543218', password: 'password123', companyName: 'LegalEdge Advisory', communityId: 7, status: 'Approved', photo: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=400&q=80', createdAt: new Date().toISOString() },
            { id: 10, fullName: 'Sophia White', phone: '9876543219', password: 'password123', companyName: 'EcoEnergy Systems', communityId: 1, status: 'Approved', photo: 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&w=400&q=80', createdAt: new Date().toISOString() },
            { id: 11, fullName: 'Daniel Harris', phone: '9876543220', password: 'password123', companyName: 'QuantumSoft', communityId: 2, status: 'Approved', photo: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=400&q=80', createdAt: new Date().toISOString() },
            { id: 12, fullName: 'Olivia Martin', phone: '9876543221', password: 'password123', companyName: 'UrbanDesign Studio', communityId: 4, status: 'Approved', photo: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=400&q=80', createdAt: new Date().toISOString() },
            { id: 13, fullName: 'William Thompson', phone: '9876543222', password: 'password123', companyName: 'BioHealth Labs', communityId: 5, status: 'Approved', photo: 'https://images.unsplash.com/photo-1501196354995-cbb51c65aaea?auto=format&fit=crop&w=400&q=80', createdAt: new Date().toISOString() },
            { id: 14, fullName: 'Emma Garcia', phone: '9876543223', password: 'password123', companyName: 'Apex Capital Ventures', communityId: 3, status: 'Approved', photo: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80', createdAt: new Date().toISOString() },
            { id: 15, fullName: 'Alexander Martinez', phone: '9876543224', password: 'password123', companyName: 'NextGen Mobility', communityId: 2, status: 'Approved', photo: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=400&q=80', createdAt: new Date().toISOString() },
            { id: 16, fullName: 'Isabella Robinson', phone: '9876543225', password: 'password123', companyName: 'Global Logistics Inc', communityId: 1, status: 'Approved', photo: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=400&q=80', createdAt: new Date().toISOString() },
            { id: 17, fullName: 'Lucas Clark', phone: '9876543226', password: 'password123', companyName: 'SmartMobility Startup', communityId: 1, status: 'Pending', photo: null, createdAt: new Date().toISOString() },
            { id: 18, fullName: 'Mia Rodriguez', phone: '9876543227', password: 'password123', companyName: 'Visionary Arts', communityId: 4, status: 'Pending', photo: null, createdAt: new Date().toISOString() },
            { id: 19, fullName: 'Prathisha', phone: '7904170148', password: 'password123', companyName: 'XYZ Company', communityId: 1, status: 'Approved', photo: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80', createdAt: new Date().toISOString() }
          ],
          CommunityRequests: [
            { id: 1, memberId: 19, communityId: 2, status: 'Pending', createdAt: new Date().toISOString() }
          ],
          Notifications: [
            { id: 1, title: 'Welcome to CommunityHub', message: 'Explore networking, events, discussions, and business offers.', isRead: 0, createdAt: new Date().toISOString() },
            { id: 2, title: 'Global Tech Summit Announced', message: 'Registration is now open for the Annual Tech Summit 2024.', isRead: 0, createdAt: new Date().toISOString() }
          ],
          Discussions: [
            { id: 1, communityId: 1, authorId: 1, title: 'Welcome to the Main Community Discussion Board!', category: 'General Discussion', description: 'Feel free to introduce yourself, share what your business does, and connect with fellow members.', isPinned: 1, isLocked: 0, createdAt: new Date().toISOString() },
            { id: 2, communityId: 1, authorId: 3, title: 'Tips for Scaling B2B SaaS Startups in 2024', category: 'Business Opportunities', description: 'What key metrics are investors looking at this year? Let us share insights on customer acquisition and retention.', isPinned: 0, isLocked: 0, createdAt: new Date().toISOString() },
            { id: 3, communityId: 2, authorId: 5, title: 'Best Practices for React Native & Expo Web Migration', category: 'Technology', description: 'Sharing performance optimization strategies when targetting Expo Web alongside iOS and Android.', isPinned: 1, isLocked: 0, createdAt: new Date().toISOString() },
            { id: 4, communityId: 3, authorId: 3, title: 'Pitch Deck Feedback & Investor Q&A Session', category: 'Business Opportunities', description: 'Post your pitch deck summaries here for peer review before approaching VC funds.', isPinned: 1, isLocked: 0, createdAt: new Date().toISOString() },
            { id: 5, communityId: 4, authorId: 2, title: 'Figma Design Tokens & Micro-Interactions Showcase', category: 'General Discussion', description: 'Let us discuss scalable design systems and motion design trends for mobile apps.', isPinned: 1, isLocked: 0, createdAt: new Date().toISOString() },
            { id: 6, communityId: 5, authorId: 4, title: 'Weekly Morning Fitness Routine & Meal Prep Tips', category: 'General Discussion', description: 'Share your daily workout schedules and high-protein nutrition recipes.', isPinned: 0, isLocked: 0, createdAt: new Date().toISOString() },
            { id: 7, communityId: 6, authorId: 8, title: 'Growth Hacking Strategies for B2B Social Channels', category: 'Marketing', description: 'Which organic content formats are driving the highest conversion rates this quarter?', isPinned: 1, isLocked: 0, createdAt: new Date().toISOString() },
            { id: 8, communityId: 7, authorId: 9, title: 'Commercial Property Investment & Valuation Guide', category: 'Finance', description: 'Analyzing ROI, cap rates, and financing options for multi-family real estate investments.', isPinned: 1, isLocked: 0, createdAt: new Date().toISOString() },
            { id: 9, communityId: 8, authorId: 6, title: 'Building Autonomous Agent Pipelines with LLMs', category: 'Technology', description: 'Open discussion on tool invocation safety, context window optimization, and prompt evaluation.', isPinned: 1, isLocked: 0, createdAt: new Date().toISOString() }
          ],
          Replies: [
            { id: 1, discussionId: 1, authorId: 2, content: 'Excited to be here! Looking forward to collaborating with everyone.', createdAt: new Date().toISOString() },
            { id: 2, discussionId: 1, authorId: 3, content: 'Great platform! Reach out if you need financial advisory or startup growth tips.', createdAt: new Date().toISOString() }
          ],
          Likes: [
            { id: 1, discussionId: 1, memberId: 1 },
            { id: 2, discussionId: 1, memberId: 2 },
            { id: 3, discussionId: 2, memberId: 3 }
          ],
          Offers: [
            { id: 1, communityId: 1, authorId: 1, title: '25% Off Cloud Architecture Audit', businessName: 'TechCorp Solutions', description: 'Comprehensive security, scalability, and cost optimization audit for startups and SMEs.', category: 'Services', phone: '9876543210', address: '100 Tech Plaza, New York', expiryDate: '2024-12-31', createdAt: new Date().toISOString() },
            { id: 2, communityId: 4, authorId: 2, title: 'Free UI/UX Design Consultation', businessName: 'DesignStudio Agency', description: 'Get a 45-minute teardown and recommendation for your website or mobile app interface.', category: 'Services', phone: '9876543211', address: '45 Creative Blvd, London', expiryDate: '2024-11-30', createdAt: new Date().toISOString() },
            { id: 3, communityId: 3, authorId: 3, title: 'Special Seed Investment Legal Package', businessName: 'FinTech Labs', description: 'Discounted legal framework setup for founders closing Pre-Seed and Seed funding rounds.', category: 'Partnership', phone: '9876543212', address: '500 Innovation Way, Austin', expiryDate: '2024-12-15', createdAt: new Date().toISOString() }
          ],
          Polls: [
            { id: 1, communityId: 1, adminId: 1, question: 'What is your primary goal for joining CommunityHub?', description: 'Select your main priority for community participation.', pollType: 'Single Choice', expiryDate: '2024-12-31', isClosed: 0, createdAt: new Date().toISOString() },
            { id: 2, communityId: 2, adminId: 1, question: 'Which programming stack do you use most in 2024?', description: 'Vote for your primary stack.', pollType: 'Single Choice', expiryDate: '2024-12-31', isClosed: 0, createdAt: new Date().toISOString() },
            { id: 3, communityId: 3, adminId: 1, question: 'What is your startup stage?', description: 'Tell us where your company is currently at.', pollType: 'Single Choice', expiryDate: '2024-12-31', isClosed: 0, createdAt: new Date().toISOString() },
            { id: 4, communityId: 4, adminId: 1, question: 'Favorite UI prototyping tool?', description: 'Vote for your daily driver tool.', pollType: 'Single Choice', expiryDate: '2024-12-31', isClosed: 0, createdAt: new Date().toISOString() },
            { id: 5, communityId: 5, adminId: 1, question: 'Preferred workout time?', description: 'Select your peak workout hour.', pollType: 'Single Choice', expiryDate: '2024-12-31', isClosed: 0, createdAt: new Date().toISOString() },
            { id: 6, communityId: 6, adminId: 1, question: 'Highest converting marketing channel?', description: 'Vote for your top acquiring channel.', pollType: 'Single Choice', expiryDate: '2024-12-31', isClosed: 0, createdAt: new Date().toISOString() },
            { id: 7, communityId: 7, adminId: 1, question: 'Primary real estate investment strategy?', description: 'Select your main investment asset class.', pollType: 'Single Choice', expiryDate: '2024-12-31', isClosed: 0, createdAt: new Date().toISOString() },
            { id: 8, communityId: 8, adminId: 1, question: 'Which AI framework do you deploy in production?', description: 'Vote for your core framework.', pollType: 'Single Choice', expiryDate: '2024-12-31', isClosed: 0, createdAt: new Date().toISOString() }
          ],
          PollOptions: [
            { id: 1, pollId: 1, optionText: 'Business Networking & Partnerships' },
            { id: 2, pollId: 1, optionText: 'Attending Events & Workshops' },
            { id: 3, pollId: 1, optionText: 'Finding Job Opportunities' },
            { id: 4, pollId: 1, optionText: 'Knowledge Sharing & Discussions' },
            { id: 5, pollId: 2, optionText: 'TypeScript / React Native / Node' },
            { id: 6, pollId: 2, optionText: 'Python / PyTorch / FastAPI' },
            { id: 7, pollId: 3, optionText: 'Idea / Bootstrapped Stage' },
            { id: 8, pollId: 3, optionText: 'Seed / Series A Funded' },
            { id: 9, pollId: 4, optionText: 'Figma' },
            { id: 10, pollId: 4, optionText: 'Framer / Webflow' },
            { id: 11, pollId: 5, optionText: 'Early Morning (6 AM - 8 AM)' },
            { id: 12, pollId: 5, optionText: 'Evening (5 PM - 8 PM)' },
            { id: 13, pollId: 6, optionText: 'LinkedIn Organic & Thought Leadership' },
            { id: 14, pollId: 6, optionText: 'Paid Search & Meta Ads' },
            { id: 15, pollId: 7, optionText: 'Multi-Family Residential' },
            { id: 16, pollId: 7, optionText: 'Commercial Real Estate' },
            { id: 17, pollId: 8, optionText: 'PyTorch / HuggingFace' },
            { id: 18, pollId: 8, optionText: 'TensorFlow / ONNX' }
          ],
          PollVotes: [
            { id: 1, pollId: 1, optionId: 1, memberId: 1 },
            { id: 2, pollId: 1, optionId: 1, memberId: 2 },
            { id: 3, pollId: 1, optionId: 2, memberId: 3 },
            { id: 4, pollId: 1, optionId: 4, memberId: 4 }
          ],
          Announcements: [
            { id: 1, communityId: 1, adminId: 1, title: 'Welcome to the Official Community Management Platform', description: 'We are thrilled to launch CommunityHub. Stay tuned for upcoming networking events, workshops, and business collaboration offers.', image: null, priority: 'High', createdAt: new Date().toISOString() },
            { id: 2, communityId: 2, adminId: 1, title: 'Q4 Developer Hackathon Registrations Open', description: 'Sign up your team for our annual 48-hour coding hackathon with $10,000 in prizes.', image: null, priority: 'High', createdAt: new Date().toISOString() },
            { id: 3, communityId: 3, adminId: 1, title: 'Quarterly Founder Pitch Night Confirmed', description: 'Venture partners from 5 leading VC firms will judge live pitches next month.', image: null, priority: 'Normal', createdAt: new Date().toISOString() },
            { id: 4, communityId: 4, adminId: 1, title: 'Design Systems Showcase & Award Submissions', description: 'Submit your community design portfolio to be featured in our monthly design spotlight.', image: null, priority: 'Normal', createdAt: new Date().toISOString() },
            { id: 5, communityId: 5, adminId: 1, title: 'Annual Community Marathon & Wellness Fair', description: 'Join us for our 5K run and wellness expo with free health consultations.', image: null, priority: 'High', createdAt: new Date().toISOString() },
            { id: 6, communityId: 6, adminId: 1, title: 'Digital Growth Strategy Summit 2024', description: 'Keynote sessions on AI-driven performance marketing and audience retention.', image: null, priority: 'Normal', createdAt: new Date().toISOString() },
            { id: 7, communityId: 7, adminId: 1, title: 'Commercial Property Tax & Legal Webinar', description: 'Expert legal panel discussing tax incentive structures for real estate investments.', image: null, priority: 'Normal', createdAt: new Date().toISOString() },
            { id: 8, communityId: 8, adminId: 1, title: 'Autonomous Robotics & LLM Agents Symposium', description: 'Exhibition of cutting-edge robotics hardware and agentic software frameworks.', image: null, priority: 'High', createdAt: new Date().toISOString() }
          ],
          Events: [
            { 
              id: 1, communityId: 1, adminId: 1, 
              title: 'Global Community Summit 2026', 
              description: 'Join industry leaders, founders, and community builders for a full-day summit packed with keynote talks and high-impact networking sessions.', 
              banner: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80', 
              venue: 'Metropolitan Convention Center, NYC', 
              date: '2026-08-20', startTime: '09:00 AM', endTime: '05:00 PM', 
              speakerName: 'John Doe', speakerDesignation: 'Founder, TechCorp Solutions', speakerPhoto: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80', 
              maxParticipants: 30, registrationDeadline: '2026-08-18', meetingType: 'Offline', meetingLink: '', dressCode: 'Business Casual', notes: 'Please bring your digital QR pass for entry check-in.', status: 'Published', createdAt: new Date().toISOString() 
            },
            { 
              id: 2, communityId: 1, adminId: 10, 
              title: 'Clean Energy & Sustainable Tech Forum 2026', 
              description: 'Panel discussion on green grid transition, solar tech innovations, and eco-conscious investment portfolios.', 
              banner: 'https://images.unsplash.com/photo-1497435334941-8c899ee9e8e9?auto=format&fit=crop&w=1200&q=80', 
              venue: 'EcoCenter Hall, New York', 
              date: '2026-08-28', startTime: '10:00 AM', endTime: '01:00 PM', 
              speakerName: 'Sophia White', speakerDesignation: 'CEO, EcoEnergy Systems', speakerPhoto: 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&w=400&q=80', 
              maxParticipants: 25, registrationDeadline: '2026-08-26', meetingType: 'Offline', meetingLink: '', dressCode: 'Casual', notes: 'Refreshments provided.', status: 'Published', createdAt: new Date().toISOString() 
            },
            { 
              id: 3, communityId: 4, adminId: 2, 
              title: 'UI/UX Design Systems & Motion Tokens Workshop', 
              description: 'Interactive workshop on creating scalable Figma design tokens, component libraries, and accessibility standards.', 
              banner: 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=1200&q=80', 
              venue: 'Design Studio Auditorium, London', 
              date: '2026-09-01', startTime: '01:00 PM', endTime: '04:00 PM', 
              speakerName: 'Sarah Smith', speakerDesignation: 'Head of Design, DesignStudio', speakerPhoto: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80', 
              maxParticipants: 20, registrationDeadline: '2026-08-30', meetingType: 'Offline', meetingLink: '', dressCode: 'Casual', notes: 'Laptops with Figma installed are required.', status: 'Published', createdAt: new Date().toISOString() 
            },
            { 
              id: 4, communityId: 3, adminId: 3, 
              title: 'FinTech Founders & VC Angel Pitch Session', 
              description: 'Selected B2B SaaS and FinTech founders pitch live to angel investors and venture funds with 1-on-1 feedback.', 
              banner: 'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?auto=format&fit=crop&w=1200&q=80', 
              venue: 'Austin Innovation Center', 
              date: '2026-09-05', startTime: '02:00 PM', endTime: '05:00 PM', 
              speakerName: 'Michael Brown', speakerDesignation: 'Managing Partner, FinTech Labs', speakerPhoto: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80', 
              maxParticipants: 25, registrationDeadline: '2026-09-03', meetingType: 'Offline', meetingLink: '', dressCode: 'Business Casual', notes: 'Pitch decks must be submitted 24 hours prior.', status: 'Published', createdAt: new Date().toISOString() 
            },
            { 
              id: 5, communityId: 5, adminId: 4, 
              title: 'Annual Community Wellness Expo & 5K Run', 
              description: 'Community 5K run followed by nutrition workshops and free wellness consultations with certified athletic trainers.', 
              banner: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=1200&q=80', 
              venue: 'Millennium Park, Chicago', 
              date: '2026-09-10', startTime: '07:00 AM', endTime: '11:00 AM', 
              speakerName: 'Emily Davis', speakerDesignation: 'Lead Wellness Coach, HealthPlus', speakerPhoto: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=400&q=80', 
              maxParticipants: 50, registrationDeadline: '2026-09-08', meetingType: 'Offline', meetingLink: '', dressCode: 'Sports Athletic', notes: 'Hydration stations provided along the route.', status: 'Published', createdAt: new Date().toISOString() 
            },
            { 
              id: 6, communityId: 2, adminId: 5, 
              title: 'Cloud Architecture & Kubernetes Scale Masterclass', 
              description: 'In-depth engineering deep dive into containerization, Kubernetes scaling, and deploying LLM microservices.', 
              banner: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80', 
              venue: 'TechHub Conference Room, San Francisco', 
              date: '2026-09-15', startTime: '10:00 AM', endTime: '02:00 PM', 
              speakerName: 'David Wilson', speakerDesignation: 'Principal Architect, CloudVentures', speakerPhoto: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80', 
              maxParticipants: 30, registrationDeadline: '2026-09-13', meetingType: 'Offline', meetingLink: '', dressCode: 'Casual', notes: 'Laptops required for hands-on lab.', status: 'Published', createdAt: new Date().toISOString() 
            },
            { 
              id: 7, communityId: 8, adminId: 6, 
              title: 'Autonomous Robotics & LLM Agents Live Demo', 
              description: 'Live demonstration of autonomous drone navigation, computer vision models, and robotic arm control.', 
              banner: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&w=1200&q=80', 
              venue: 'Seattle Hardware Accelerator', 
              date: '2026-09-20', startTime: '11:00 AM', endTime: '03:00 PM', 
              speakerName: 'Jessica Taylor', speakerDesignation: 'Director of AI, AI Innovations', speakerPhoto: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80', 
              maxParticipants: 25, registrationDeadline: '2026-09-18', meetingType: 'Offline', meetingLink: '', dressCode: 'Casual', notes: 'Safety goggles will be provided at venue.', status: 'Published', createdAt: new Date().toISOString() 
            },
            { 
              id: 8, communityId: 2, adminId: 7, 
              title: 'CyberSecurity Zero Trust Summit 2026', 
              description: 'Keynote addresses on Zero Trust security frameworks, enterprise data loss prevention, and threat intelligence.', 
              banner: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=1200&q=80', 
              venue: 'CyberDefense Plaza, San Francisco', 
              date: '2026-09-25', startTime: '09:00 AM', endTime: '01:00 PM', 
              speakerName: 'Robert Martinez', speakerDesignation: 'VP Security, CyberDefense', speakerPhoto: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=400&q=80', 
              maxParticipants: 35, registrationDeadline: '2026-09-23', meetingType: 'Offline', meetingLink: '', dressCode: 'Business Casual', notes: 'Security badge check at entrance.', status: 'Published', createdAt: new Date().toISOString() 
            },
            { 
              id: 9, communityId: 6, adminId: 8, 
              title: 'B2B Digital Growth Hacking & Ads Bootcamp', 
              description: 'Tactical session on multi-channel attribution, paid search scaling, and viral LinkedIn content strategies.', 
              banner: 'https://images.unsplash.com/photo-1533750516457-a7f992034fec?auto=format&fit=crop&w=1200&q=80', 
              venue: 'MediaStream Conference Center, Toronto', 
              date: '2026-10-01', startTime: '01:00 PM', endTime: '05:00 PM', 
              speakerName: 'Amanda Anderson', speakerDesignation: 'Head of Growth, MediaStream', speakerPhoto: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=400&q=80', 
              maxParticipants: 25, registrationDeadline: '2026-09-29', meetingType: 'Offline', meetingLink: '', dressCode: 'Casual', notes: 'Includes digital playbook copy.', status: 'Published', createdAt: new Date().toISOString() 
            },
            { 
              id: 10, communityId: 7, adminId: 9, 
              title: 'Commercial Real Estate Investment Seminar', 
              description: 'In-depth seminar analyzing cap rates, multi-family syndication models, and tax mitigation strategies.', 
              banner: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80', 
              venue: 'Miami Financial Center', 
              date: '2026-10-05', startTime: '10:00 AM', endTime: '02:00 PM', 
              speakerName: 'James Thomas', speakerDesignation: 'Senior Partner, LegalEdge', speakerPhoto: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=400&q=80', 
              maxParticipants: 30, registrationDeadline: '2026-10-03', meetingType: 'Offline', meetingLink: '', dressCode: 'Business Formal', notes: 'Complimentary investor packet included.', status: 'Published', createdAt: new Date().toISOString() 
            }
          ],
          EventRegistrations: [
            { id: 1, eventId: 1, memberId: 1, qrToken: 'EVT-1-REG-1-987123', status: 'Active', createdAt: new Date().toISOString() },
            { id: 2, eventId: 1, memberId: 2, qrToken: 'EVT-1-REG-2-987124', status: 'Active', createdAt: new Date().toISOString() },
            { id: 3, eventId: 1, memberId: 3, qrToken: 'EVT-1-REG-3-987125', status: 'Active', createdAt: new Date().toISOString() },
            { id: 4, eventId: 1, memberId: 4, qrToken: 'EVT-1-REG-4-987126', status: 'Active', createdAt: new Date().toISOString() },
            { id: 5, eventId: 1, memberId: 5, qrToken: 'EVT-1-REG-5-987127', status: 'Active', createdAt: new Date().toISOString() },
            { id: 6, eventId: 1, memberId: 6, qrToken: 'EVT-1-REG-6-987128', status: 'Active', createdAt: new Date().toISOString() },
            { id: 7, eventId: 1, memberId: 7, qrToken: 'EVT-1-REG-7-987129', status: 'Active', createdAt: new Date().toISOString() },
            { id: 8, eventId: 1, memberId: 8, qrToken: 'EVT-1-REG-8-987130', status: 'Active', createdAt: new Date().toISOString() },
            { id: 9, eventId: 1, memberId: 9, qrToken: 'EVT-1-REG-9-987131', status: 'Active', createdAt: new Date().toISOString() },
            { id: 10, eventId: 1, memberId: 10, qrToken: 'EVT-1-REG-10-987132', status: 'Active', createdAt: new Date().toISOString() },
            { id: 11, eventId: 1, memberId: 11, qrToken: 'EVT-1-REG-11-987133', status: 'Active', createdAt: new Date().toISOString() },
            { id: 12, eventId: 1, memberId: 12, qrToken: 'EVT-1-REG-12-987134', status: 'Active', createdAt: new Date().toISOString() },
            { id: 13, eventId: 1, memberId: 13, qrToken: 'EVT-1-REG-13-987135', status: 'Active', createdAt: new Date().toISOString() },
            { id: 14, eventId: 1, memberId: 14, qrToken: 'EVT-1-REG-14-987136', status: 'Active', createdAt: new Date().toISOString() },
            { id: 15, eventId: 1, memberId: 15, qrToken: 'EVT-1-REG-15-987137', status: 'Active', createdAt: new Date().toISOString() },
            { id: 16, eventId: 1, memberId: 16, qrToken: 'EVT-1-REG-16-987138', status: 'Active', createdAt: new Date().toISOString() }
          ],
          Attendance: [
            { id: 1, eventId: 1, memberId: 1, status: 'Present', createdAt: new Date().toISOString() },
            { id: 2, eventId: 1, memberId: 2, status: 'Present', createdAt: new Date().toISOString() },
            { id: 3, eventId: 1, memberId: 3, status: 'Late', createdAt: new Date().toISOString() }
          ],
          Reports: [],
          Settings: []
        };
        try {
          const stored = localStorage.getItem(STORAGE_KEY);
          if (stored) {
            const parsed = JSON.parse(stored);
            dbState = { ...dbState, ...parsed };
            // Ensure all arrays exist even if parsed object is old
            Object.keys(dbState).forEach(key => {
              if (!dbState[key]) dbState[key] = [];
            });
          }
        } catch(e) {}
        return dbState;
      };
      
      let memoryDB = loadMemoryDB();

      const saveMemoryDB = () => {
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(memoryDB));
        } catch(e) {}
      };

      db = {
        execAsync: async () => {},
        getAllAsync: async (query, params = []) => {
          if (query.includes('FROM Admin WHERE email')) {
            const [email, password] = params;
            const cleanEmail = (email || '').toLowerCase().trim();
            const cleanPass = (password || '').trim();
            if (memoryDB.Admin && memoryDB.Admin.length > 0) {
              const matched = memoryDB.Admin.filter(a => (a.email || '').toLowerCase().trim() === cleanEmail && a.password === cleanPass);
              if (matched.length > 0) return matched;
            }
            if (cleanEmail === 'admin@communityhub.com' && cleanPass === 'admin123') {
              const defaultAdmin = { id: 1, name: 'Super Admin', email: 'admin@communityhub.com', phone: '1234567890', password: 'admin123', status: 'Active', profilePicture: null };
              if (!memoryDB.Admin) memoryDB.Admin = [defaultAdmin];
              return memoryDB.Admin.length > 0 ? memoryDB.Admin : [defaultAdmin];
            }
            return [];
          }
          if (query.includes('FROM Admin WHERE id')) {
            const id = params[0];
            if (memoryDB.Admin && memoryDB.Admin.length > 0) {
              const found = memoryDB.Admin.filter(a => a.id == id);
              if (found.length > 0) return found;
            }
            const defaultAdmin = { id: 1, name: 'Super Admin', email: 'admin@communityhub.com', phone: '1234567890', password: 'admin123', status: 'Active', profilePicture: null };
            if (!memoryDB.Admin) memoryDB.Admin = [defaultAdmin];
            return [defaultAdmin];
          }
          if (query.includes('FROM Communities WHERE status')) {
            return memoryDB.Communities.filter(c => c.status === params[0] || !params[0]);
          }
          if (query.includes('FROM Communities WHERE id')) {
            const id = params[0];
            return memoryDB.Communities.filter(c => c.id == id);
          }
          if (query.includes('count(*) as count FROM Communities')) {
            return [{ count: memoryDB.Communities.length }];
          }
          if (query.includes('FROM Communities')) {
            return [...memoryDB.Communities].reverse();
          }
          if (query.includes('FROM Members WHERE phone')) {
            const [phone, password] = params;
            if (password) {
              const member = memoryDB.Members.find(m => m.phone === phone && m.password === password);
              return member ? [member] : [];
            }
            const member = memoryDB.Members.find(m => m.phone === phone);
            return member ? [member] : [];
          }
          if (query.includes('FROM Members WHERE status') || query.includes('WHERE m.status')) {
            let filtered = [];
            if (query.includes("!= 'Pending'")) {
              filtered = memoryDB.Members.filter(m => m.status !== 'Pending');
            } else {
              const statusTarget = query.includes("'Pending'") ? 'Pending' : query.includes("'Approved'") ? 'Approved' : params[0];
              filtered = memoryDB.Members.filter(m => m.status === statusTarget);
            }
            
            if (query.includes('LEFT JOIN Communities')) {
              filtered = filtered.map(m => {
                const c = memoryDB.Communities.find(c => c.id == m.communityId);
                return { ...m, communityCategory: c?.category, communityName: c?.name };
              });
            }

            if (query.includes('count(*) as count')) {
              return [{ count: filtered.length }];
            }
            return filtered;
          }
          if (query.includes('FROM Discussions WHERE id')) {
            const id = params[0];
            const d = memoryDB.Discussions.find(x => x.id == id);
            if (!d) return [];
            const author = memoryDB.Members.find(m => m.id == d.authorId) || {};
            const replies = memoryDB.Replies.filter(r => r.discussionId == d.id);
            const likes = memoryDB.Likes.filter(l => l.discussionId == d.id);
            return [{
              ...d,
              authorName: author.fullName || 'Unknown',
              authorPhoto: author.photo || null,
              replyCount: replies.length,
              likeCount: likes.length
            }];
          }
          if (query.includes('FROM Discussions')) {
            const communityId = params[0];
            const list = memoryDB.Discussions.filter(d => d.communityId == communityId);
            if (query.toLowerCase().includes('select count(*) as c from discussions') || query.toLowerCase().includes('select count(*) from discussions')) {
              return [{ c: list.length, count: list.length }];
            }
            return list.map(d => {
              const author = memoryDB.Members.find(m => m.id == d.authorId) || {};
              const replies = memoryDB.Replies.filter(r => r.discussionId == d.id);
              const likes = memoryDB.Likes.filter(l => l.discussionId == d.id);
              return {
                ...d,
                authorName: author.fullName || 'Unknown',
                authorPhoto: author.photo || null,
                replyCount: replies.length,
                likeCount: likes.length
              };
            }).sort((a, b) => {
              if (a.isPinned !== b.isPinned) return b.isPinned - a.isPinned;
              return new Date(b.createdAt) - new Date(a.createdAt);
            });
          }
          if (query.includes('FROM Replies')) {
            const discussionId = params[0];
            const list = memoryDB.Replies.filter(r => r.discussionId == discussionId);
            return list.map(r => {
              const author = memoryDB.Members.find(m => m.id == r.authorId) || {};
              return {
                ...r,
                authorName: author.fullName || 'Unknown',
                authorPhoto: author.photo || null
              };
            }).sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
          }
          if (query.includes('FROM Likes')) {
            const discussionId = params[0];
            return memoryDB.Likes.filter(l => l.discussionId == discussionId);
          }
          if (query.includes('FROM Offers WHERE id')) {
            const id = params[0];
            const o = memoryDB.Offers.find(x => x.id == id);
            if (!o) return [];
            const author = memoryDB.Members.find(m => m.id == o.authorId) || {};
            return [{
              ...o,
              authorName: author.fullName || 'Unknown',
              authorPhoto: author.photo || null
            }];
          }
          if (query.includes('FROM Offers')) {
            const communityId = params[0];
            const list = memoryDB.Offers.filter(o => o.communityId == communityId);
            return list.map(o => {
              const author = memoryDB.Members.find(m => m.id == o.authorId) || {};
              return {
                ...o,
                authorName: author.fullName || 'Unknown',
                authorPhoto: author.photo || null
              };
            }).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
          }
          if (query.includes('FROM Polls')) {
            const communityId = params[0];
            const list = memoryDB.Polls.filter(p => p.communityId == communityId);
            if (query.toLowerCase().includes('select count(*) as c from polls') || query.toLowerCase().includes('select count(*) from polls')) {
              return [{ c: list.length, count: list.length }];
            }
            return list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
          }
          if (query.includes('FROM PollOptions')) {
            const pollId = params[0];
            return memoryDB.PollOptions.filter(o => o.pollId == pollId);
          }
          if (query.includes('FROM PollVotes')) {
            if (query.includes('optionId = ?')) {
              const optionId = params[0];
              const list = memoryDB.PollVotes.filter(v => v.optionId == optionId);
              if (query.includes('count(*) as count')) return [{ count: list.length }];
              return list;
            }
            if (query.includes('pollId = ? AND memberId = ?')) {
              const [pollId, memberId] = params;
              return memoryDB.PollVotes.filter(v => v.pollId == pollId && v.memberId == memberId);
            }
          }
          if (query.includes('FROM Announcements')) {
            const communityId = params[0];
            const list = memoryDB.Announcements.filter(a => a.communityId == communityId);
            if (query.toLowerCase().includes('select count(*) as c from announcements') || query.toLowerCase().includes('select count(*) from announcements')) {
              return [{ c: list.length, count: list.length }];
            }
            return list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
          }
          if (query.includes('FROM Events WHERE id')) {
            const id = params[0];
            return memoryDB.Events.filter(e => e.id == id);
          }
          if (query.includes('FROM Events')) {
            if (params.length > 0) {
              const communityId = params[0];
              return memoryDB.Events.filter(e => e.communityId == communityId).sort((a, b) => new Date(a.date) - new Date(b.date));
            }
            return memoryDB.Events.sort((a, b) => new Date(a.date) - new Date(b.date));
          }
          if (query.includes('FROM EventRegistrations')) {
            if (query.includes('WHERE id = ?') || query.includes('WHERE id=')) {
              const id = params[0];
              return memoryDB.EventRegistrations.filter(r => r.id == id);
            }
            if (query.includes('WHERE qrToken = ?') || query.includes('WHERE qrToken=')) {
              const token = params[0];
              return memoryDB.EventRegistrations.filter(r => r.qrToken == token);
            }
            if (query.includes('eventId = ? AND memberId = ?')) {
              const [eventId, memberId] = params;
              return memoryDB.EventRegistrations.filter(r => r.eventId == eventId && r.memberId == memberId);
            }
            if (query.includes('eventId = ?')) {
              const eventId = params[0];
              const regs = memoryDB.EventRegistrations.filter(r => r.eventId == eventId);
              if (query.includes('count(*) as count')) return [{ count: regs.length }];
              // join with member
              return regs.map(r => {
                const member = memoryDB.Members.find(m => m.id == r.memberId) || {};
                const attendance = memoryDB.Attendance.find(a => a.eventId == eventId && a.memberId == r.memberId);
                return { ...r, memberName: member.fullName, memberPhoto: member.photo, memberCompany: member.companyName, status: attendance ? attendance.status : 'Pending' };
              });
            }
            if (query.includes('memberId = ?')) {
              const memberId = params[0];
              return memoryDB.EventRegistrations.filter(r => r.memberId == memberId).map(r => {
                const event = memoryDB.Events.find(e => e.id == r.eventId) || {};
                return { ...r, eventTitle: event.title, eventDate: event.date, eventBanner: event.banner };
              });
            }
            return memoryDB.EventRegistrations;
          }
          if (query.includes('FROM Attendance')) {
            if (query.includes('eventId = ? AND memberId = ?')) {
              const [eventId, memberId] = params;
              return memoryDB.Attendance.filter(a => a.eventId == eventId && a.memberId == memberId);
            }
            if (query.includes('eventId = ?')) {
              const eventId = params[0];
              return memoryDB.Attendance.filter(a => a.eventId == eventId);
            }
            return memoryDB.Attendance;
          }
          if (query.includes('FROM Reports')) {
            return memoryDB.Reports.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
          }
          if (query.includes('FROM CommunityRequests')) {
            let list = memoryDB.CommunityRequests || [];
            if (query.includes('memberId = ?')) {
              const memberId = params[0];
              list = list.filter(r => r.memberId == memberId);
            }
            if (query.includes("status = 'Pending'")) {
              list = list.filter(r => r.status === 'Pending');
            }
            return list.map(r => {
              const member = memoryDB.Members.find(m => m.id == r.memberId) || {};
              const currentComm = memoryDB.Communities.find(c => c.id == member.communityId) || {};
              const requestedComm = memoryDB.Communities.find(c => c.id == r.communityId) || {};
              return {
                ...r,
                fullName: member.fullName,
                phone: member.phone,
                companyName: member.companyName,
                photo: member.photo,
                currentCommunityName: currentComm.name,
                requestedCommunityName: requestedComm.name,
                requestedCommunityCategory: requestedComm.category
              };
            }).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
          }
          if (query.includes('FROM Members')) {
            if (query.includes('WHERE id = ?') || query.includes('WHERE id=') || query.includes('WHERE m.id = ?') || query.includes('WHERE m.id=')) {
              const id = params[0];
              const member = memoryDB.Members.find(m => m.id == id);
              if (!member) return [];
              const c = memoryDB.Communities.find(comm => comm.id == member.communityId);
              return [{
                ...member,
                communityName: c?.name || 'Not Assigned to a Community',
                communityCategory: c?.category
              }];
            }
            return memoryDB.Members;
          }
          return [];
        },
        runAsync: async (query, params = []) => {
          if (query.includes('UPDATE Members SET fullName')) {
            const [fullName, companyName, phone, password, bio, photo, id] = params;
            const idx = memoryDB.Members.findIndex(m => m.id == id);
            if (idx > -1) {
              memoryDB.Members[idx] = {
                ...memoryDB.Members[idx],
                fullName, companyName, phone, password, bio, photo
              };
              saveMemoryDB();
            }
          }
          if (query.includes('INSERT INTO Communities')) {
            const [name, description, category, country, state, city, phone, email, website, visibility, status, maxMembers] = params;
            memoryDB.Communities.push({ 
              id: memoryDB.Communities.length > 0 ? Math.max(...memoryDB.Communities.map(c => c.id)) + 1 : 1, 
              name, description, category, country, state, city, phone, email, website, visibility, status, maxMembers,
              createdAt: new Date().toISOString()
            });
            saveMemoryDB();
          }
          if (query.includes('UPDATE Communities')) {
            const [name, description, category, country, state, city, phone, email, website, visibility, status, maxMembers, id] = params;
            const index = memoryDB.Communities.findIndex(c => c.id === id);
            if (index > -1) {
              memoryDB.Communities[index] = { 
                ...memoryDB.Communities[index], 
                name, description, category, country, state, city, phone, email, website, visibility, status, maxMembers 
              };
              saveMemoryDB();
            }
          }
          if (query.includes('DELETE FROM Communities')) {
            const id = params[0];
            memoryDB.Communities = memoryDB.Communities.filter(c => c.id != id);
            saveMemoryDB();
          }
          if (query.includes('UPDATE Admin')) {
            const id = params[params.length - 1];
            if (!memoryDB.Admin || memoryDB.Admin.length === 0) {
              memoryDB.Admin = [{ id: 1, name: 'Super Admin', email: 'admin@communityhub.com', phone: '1234567890', password: 'admin123', status: 'Active', profilePicture: null }];
            }
            const admin = memoryDB.Admin.find(a => a.id == id);
            if (admin) {
              if (params.length >= 6) {
                const [name, email, phone, password, profilePicture] = params;
                if (name !== undefined && name !== '') admin.name = name;
                if (email !== undefined && email !== '') admin.email = email;
                if (phone !== undefined && phone !== '') admin.phone = phone;
                if (password !== undefined && password !== '') admin.password = password;
                if (profilePicture !== undefined) admin.profilePicture = profilePicture;
              } else {
                const [name, profilePicture] = params;
                if (name !== undefined && name !== '') admin.name = name;
                if (profilePicture !== undefined) admin.profilePicture = profilePicture;
              }
              saveMemoryDB();
            }
          }
          if (query.includes('INSERT INTO Members')) {
            const [photo, fullName, phone, companyName, communityId, referencePhone, password] = params;
            memoryDB.Members.push({
              id: memoryDB.Members.length > 0 ? Math.max(...memoryDB.Members.map(m => m.id)) + 1 : 1,
              photo, fullName, phone, companyName, communityId, referencePhone, password, status: 'Pending',
              createdAt: new Date().toISOString()
            });
            saveMemoryDB();
          }
          if (query.includes('UPDATE Members SET status')) {
            const [status, id] = params;
            const idx = memoryDB.Members.findIndex(m => m.id == id);
            if (idx > -1) {
              memoryDB.Members[idx].status = status;
              saveMemoryDB();
            }
          }
          if (query.includes('UPDATE Members SET communityId')) {
            const [communityId, id] = params;
            const idx = memoryDB.Members.findIndex(m => m.id == id);
            if (idx > -1) {
              memoryDB.Members[idx].communityId = communityId;
              saveMemoryDB();
            }
          }
          if (query.includes('INSERT INTO Discussions')) {
            const [communityId, authorId, title, category, description] = params;
            memoryDB.Discussions.push({
              id: memoryDB.Discussions.length > 0 ? Math.max(...memoryDB.Discussions.map(d => d.id)) + 1 : 1,
              communityId, authorId, title, category, description, isPinned: 0, isLocked: 0,
              createdAt: new Date().toISOString()
            });
            saveMemoryDB();
          }
          if (query.includes('DELETE FROM Discussions')) {
            const id = params[0];
            memoryDB.Discussions = memoryDB.Discussions.filter(d => d.id !== id);
            memoryDB.Replies = memoryDB.Replies.filter(r => r.discussionId !== id);
            memoryDB.Likes = memoryDB.Likes.filter(l => l.discussionId !== id);
            saveMemoryDB();
          }
          if (query.includes('INSERT INTO Replies')) {
            const [discussionId, authorId, content] = params;
            memoryDB.Replies.push({
              id: memoryDB.Replies.length > 0 ? Math.max(...memoryDB.Replies.map(r => r.id)) + 1 : 1,
              discussionId, authorId, content,
              createdAt: new Date().toISOString()
            });
            saveMemoryDB();
          }
          if (query.includes('DELETE FROM Replies')) {
            const param = params[0];
            if (query.includes('discussionId')) {
              memoryDB.Replies = memoryDB.Replies.filter(r => r.discussionId !== param);
            } else {
              memoryDB.Replies = memoryDB.Replies.filter(r => r.id !== param);
            }
            saveMemoryDB();
          }
          if (query.includes('INSERT INTO Offers')) {
            const [communityId, authorId, title, businessName, description, category, phone, address, expiryDate] = params;
            memoryDB.Offers.push({
              id: memoryDB.Offers.length > 0 ? Math.max(...memoryDB.Offers.map(o => o.id)) + 1 : 1,
              communityId, authorId, title, businessName, description, category, phone, address, expiryDate,
              createdAt: new Date().toISOString()
            });
            saveMemoryDB();
          }
          if (query.includes('DELETE FROM Offers')) {
            const id = params[0];
            memoryDB.Offers = memoryDB.Offers.filter(o => o.id !== id);
            saveMemoryDB();
          }
          if (query.includes('DELETE FROM Polls')) {
            const id = params[0];
            memoryDB.Polls = memoryDB.Polls.filter(p => p.id !== id);
            saveMemoryDB();
          }
          if (query.includes('DELETE FROM PollOptions')) {
            const pollId = params[0];
            memoryDB.PollOptions = memoryDB.PollOptions.filter(o => o.pollId !== pollId);
            saveMemoryDB();
          }
          if (query.includes('DELETE FROM PollVotes')) {
            const pollId = params[0];
            memoryDB.PollVotes = memoryDB.PollVotes.filter(v => v.pollId !== pollId);
            saveMemoryDB();
          }
          if (query.includes('DELETE FROM Announcements')) {
            const id = params[0];
            memoryDB.Announcements = memoryDB.Announcements.filter(a => a.id !== id);
            saveMemoryDB();
          }
          if (query.includes('INSERT INTO Polls')) {
            const [communityId, adminId, question, description, pollType, expiryDate, isClosed] = params;
            memoryDB.Polls.push({
              id: memoryDB.Polls.length > 0 ? Math.max(...memoryDB.Polls.map(p => p.id)) + 1 : 1,
              communityId, adminId, question, description, pollType, expiryDate, isClosed: isClosed || 0,
              createdAt: new Date().toISOString()
            });
            saveMemoryDB();
            // Return last insert id hack for memory DB
            return { lastInsertRowId: memoryDB.Polls[memoryDB.Polls.length - 1].id };
          }
          if (query.includes('INSERT INTO PollOptions')) {
            const [pollId, optionText] = params;
            memoryDB.PollOptions.push({
              id: memoryDB.PollOptions.length > 0 ? Math.max(...memoryDB.PollOptions.map(o => o.id)) + 1 : 1,
              pollId, optionText
            });
            saveMemoryDB();
          }
          if (query.includes('UPDATE Polls SET isClosed')) {
            const [isClosed, id] = params;
            const poll = memoryDB.Polls.find(p => p.id === id);
            if (poll) {
              poll.isClosed = isClosed;
              saveMemoryDB();
            }
          }
          if (query.includes('INSERT INTO PollVotes')) {
            const [pollId, optionId, memberId] = params;
            const existing = memoryDB.PollVotes.find(v => v.pollId === pollId && v.memberId === memberId);
            if (!existing) {
              memoryDB.PollVotes.push({
                id: memoryDB.PollVotes.length > 0 ? Math.max(...memoryDB.PollVotes.map(v => v.id)) + 1 : 1,
                pollId, optionId, memberId,
                createdAt: new Date().toISOString()
              });
              saveMemoryDB();
            }
          }
          if (query.includes('INSERT INTO Announcements')) {
            const [communityId, adminId, title, description, image, priority] = params;
            memoryDB.Announcements.push({
              id: memoryDB.Announcements.length > 0 ? Math.max(...memoryDB.Announcements.map(a => a.id)) + 1 : 1,
              communityId, adminId, title, description, image, priority,
              createdAt: new Date().toISOString()
            });
            saveMemoryDB();
          }
          if (query.includes('INSERT INTO Likes')) {
            const [discussionId, memberId] = params;
            const existing = memoryDB.Likes.find(l => l.discussionId === discussionId && l.memberId === memberId);
            if (!existing) {
              memoryDB.Likes.push({
                id: memoryDB.Likes.length > 0 ? Math.max(...memoryDB.Likes.map(l => l.id)) + 1 : 1,
                discussionId, memberId,
                createdAt: new Date().toISOString()
              });
              saveMemoryDB();
            }
          }
          if (query.includes('DELETE FROM Likes')) {
            const [discussionId, memberId] = params;
            memoryDB.Likes = memoryDB.Likes.filter(l => !(l.discussionId === discussionId && l.memberId === memberId));
            saveMemoryDB();
          }
          if (query.includes('INSERT INTO Notifications')) {
            const [title, message] = params;
            memoryDB.Notifications.push({
              id: memoryDB.Notifications.length > 0 ? Math.max(...memoryDB.Notifications.map(n => n.id)) + 1 : 1,
              title, message, isRead: 0, status: 'Active',
              createdAt: new Date().toISOString()
            });
            saveMemoryDB();
          }
          if (query.includes('UPDATE Notifications SET isRead')) {
            memoryDB.Notifications.forEach(n => n.isRead = 1);
            saveMemoryDB();
          }
          if (query.includes('DELETE FROM Notifications')) {
            memoryDB.Notifications = [];
            saveMemoryDB();
          }
          if (query.includes('INSERT INTO Events')) {
            const [communityId, adminId, title, description, banner, venue, date, startTime, endTime, speakerName, speakerDesignation, speakerPhoto, maxParticipants, registrationDeadline, meetingType, meetingLink, dressCode, notes, status] = params;
            memoryDB.Events.push({
              id: memoryDB.Events.length > 0 ? Math.max(...memoryDB.Events.map(e => e.id)) + 1 : 1,
              communityId, adminId, title, description, banner, venue, date, startTime, endTime, speakerName, speakerDesignation, speakerPhoto, maxParticipants, registrationDeadline, meetingType, meetingLink, dressCode, notes, status: status || 'Published',
              createdAt: new Date().toISOString()
            });
            saveMemoryDB();
          }
          if (query.includes('UPDATE Events')) {
            const [title, description, banner, venue, date, startTime, endTime, speakerName, speakerDesignation, speakerPhoto, maxParticipants, registrationDeadline, meetingType, meetingLink, dressCode, notes, status, id] = params;
            const event = memoryDB.Events.find(e => e.id === id);
            if (event) {
              Object.assign(event, { title, description, banner, venue, date, startTime, endTime, speakerName, speakerDesignation, speakerPhoto, maxParticipants, registrationDeadline, meetingType, meetingLink, dressCode, notes, status });
              saveMemoryDB();
            }
          }
          if (query.includes('DELETE FROM Events')) {
            const id = params[0];
            memoryDB.Events = memoryDB.Events.filter(e => e.id !== id);
            memoryDB.EventRegistrations = memoryDB.EventRegistrations.filter(r => r.eventId !== id);
            saveMemoryDB();
          }
          if (query.includes('FROM Notifications')) {
            if (query.includes('isRead = 0')) {
              const unread = memoryDB.Notifications.filter(n => n.isRead === 0);
              return [{ count: unread.length }];
            }
            return memoryDB.Notifications.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
          }
          if (query.includes('INSERT INTO EventRegistrations')) {
            const [eventId, memberId, qrToken] = params;
            memoryDB.EventRegistrations.push({
              id: memoryDB.EventRegistrations.length > 0 ? Math.max(...memoryDB.EventRegistrations.map(r => r.id)) + 1 : 1,
              eventId, memberId, qrToken: qrToken || null, status: 'Active',
              createdAt: new Date().toISOString()
            });
            saveMemoryDB();
          }
          if (query.includes('DELETE FROM EventRegistrations')) {
            const [eventId, memberId] = params;
            memoryDB.EventRegistrations = memoryDB.EventRegistrations.filter(r => !(r.eventId === eventId && r.memberId === memberId));
            saveMemoryDB();
          }
          if (query.includes('UPDATE Discussions SET isPinned')) {
            const [isPinned, id] = params;
            const d = memoryDB.Discussions.find(x => x.id === id);
            if (d) { d.isPinned = isPinned; saveMemoryDB(); }
          }
          if (query.includes('UPDATE Discussions SET isLocked')) {
            const [isLocked, id] = params;
            const d = memoryDB.Discussions.find(x => x.id === id);
            if (d) { d.isLocked = isLocked; saveMemoryDB(); }
          }
          if (query.includes('INSERT INTO Attendance')) {
            const [eventId, memberId, status] = params;
            // update if exists
            const existing = memoryDB.Attendance.find(a => a.eventId == eventId && a.memberId == memberId);
            if (existing) {
              existing.status = status;
            } else {
              memoryDB.Attendance.push({
                id: memoryDB.Attendance.length > 0 ? Math.max(...memoryDB.Attendance.map(a => a.id)) + 1 : 1,
                eventId, memberId, status,
                createdAt: new Date().toISOString()
              });
            }
            saveMemoryDB();
          }
          if (query.includes('INSERT INTO Reports')) {
            const [contentType, contentId, reporterId, reason, notes] = params;
            memoryDB.Reports.push({
              id: memoryDB.Reports.length > 0 ? Math.max(...memoryDB.Reports.map(r => r.id)) + 1 : 1,
              contentType, contentId, reporterId, reason, notes, status: 'Pending',
              createdAt: new Date().toISOString()
            });
            saveMemoryDB();
          }
          if (query.includes('DELETE FROM Reports')) {
            const id = params[0];
            memoryDB.Reports = memoryDB.Reports.filter(r => r.id !== id);
            saveMemoryDB();
          }
          if (query.includes('UPDATE Reports SET status')) {
            const [status, id] = params;
            const r = memoryDB.Reports.find(x => x.id === id);
            if (r) {
              r.status = status;
              saveMemoryDB();
            }
          }
          if (query.includes('INSERT INTO CommunityRequests')) {
            const [memberId, communityId, status] = params;
            if (!memoryDB.CommunityRequests) memoryDB.CommunityRequests = [];
            const existing = memoryDB.CommunityRequests.find(r => r.memberId == memberId && r.communityId == communityId && r.status === 'Pending');
            if (!existing) {
              memoryDB.CommunityRequests.push({
                id: memoryDB.CommunityRequests.length > 0 ? Math.max(...memoryDB.CommunityRequests.map(r => r.id)) + 1 : 1,
                memberId, communityId, status: status || 'Pending',
                createdAt: new Date().toISOString()
              });
              saveMemoryDB();
            }
          }
          if (query.includes('DELETE FROM Members')) {
            const id = params[0];
            memoryDB.Members = memoryDB.Members.filter(m => m.id != id);
            if (memoryDB.CommunityRequests) {
              memoryDB.CommunityRequests = memoryDB.CommunityRequests.filter(r => r.memberId != id);
            }
            if (memoryDB.EventRegistrations) {
              memoryDB.EventRegistrations = memoryDB.EventRegistrations.filter(r => r.memberId != id);
            }
            if (memoryDB.Attendance) {
              memoryDB.Attendance = memoryDB.Attendance.filter(a => a.memberId != id);
            }
            if (memoryDB.Likes) {
              memoryDB.Likes = memoryDB.Likes.filter(l => l.memberId != id);
            }
            if (memoryDB.Replies) {
              memoryDB.Replies = memoryDB.Replies.filter(r => r.authorId != id);
            }
            if (memoryDB.Discussions) {
              memoryDB.Discussions = memoryDB.Discussions.filter(d => d.authorId != id);
            }
            if (memoryDB.Offers) {
              memoryDB.Offers = memoryDB.Offers.filter(o => o.authorId != id);
            }
            saveMemoryDB();
          }
          if (query.includes('UPDATE CommunityRequests SET status')) {
            const [status, id] = params;
            if (!memoryDB.CommunityRequests) memoryDB.CommunityRequests = [];
            const req = memoryDB.CommunityRequests.find(r => r.id == id);
            if (req) {
              req.status = status;
              saveMemoryDB();
            }
          }
        },
      };
      return db;
    }
    
    db = await SQLite.openDatabaseAsync('communityhub.db');
    
    // Admin Table
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS Admin (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT,
        email TEXT UNIQUE,
        phone TEXT UNIQUE,
        password TEXT,
        status TEXT DEFAULT 'Active',
        profilePicture TEXT,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Communities Table
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS Communities (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT UNIQUE,
        description TEXT,
        category TEXT,
        logo TEXT, -- Base64
        banner TEXT, -- Base64
        country TEXT,
        state TEXT,
        city TEXT,
        phone TEXT,
        email TEXT,
        website TEXT,
        visibility TEXT DEFAULT 'Public',
        status TEXT DEFAULT 'Active',
        maxMembers INTEGER,
        rules TEXT,
        features TEXT, -- JSON array
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Members Table
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS Members (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        photo TEXT, -- Base64
        fullName TEXT,
        phone TEXT UNIQUE,
        companyName TEXT,
        communityId INTEGER,
        referencePhone TEXT,
        password TEXT,
        status TEXT DEFAULT 'Pending', -- Pending, Approved, Rejected, Suspended
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (communityId) REFERENCES Communities(id)
      );
    `);

    // Notifications Table
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS Notifications (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT,
        message TEXT,
        isRead INTEGER DEFAULT 0,
        status TEXT DEFAULT 'Active',
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Discussions Table
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS Discussions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        communityId INTEGER,
        authorId INTEGER,
        title TEXT,
        category TEXT,
        description TEXT,
        image TEXT,
        isPinned INTEGER DEFAULT 0,
        isLocked INTEGER DEFAULT 0,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (communityId) REFERENCES Communities(id),
        FOREIGN KEY (authorId) REFERENCES Members(id)
      );
    `);

    // Replies Table
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS Replies (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        discussionId INTEGER,
        authorId INTEGER,
        content TEXT,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (discussionId) REFERENCES Discussions(id),
        FOREIGN KEY (authorId) REFERENCES Members(id)
      );
    `);

    // Likes Table
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS Likes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        discussionId INTEGER,
        memberId INTEGER,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (discussionId) REFERENCES Discussions(id),
        FOREIGN KEY (memberId) REFERENCES Members(id),
        UNIQUE(discussionId, memberId)
      );
    `);

    // Offers Table
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS Offers (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        communityId INTEGER,
        authorId INTEGER,
        title TEXT,
        businessName TEXT,
        description TEXT,
        category TEXT,
        phone TEXT,
        address TEXT,
        image TEXT,
        expiryDate DATETIME,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (communityId) REFERENCES Communities(id),
        FOREIGN KEY (authorId) REFERENCES Members(id)
      );
    `);

    // Polls Table
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS Polls (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        communityId INTEGER,
        adminId INTEGER,
        question TEXT,
        description TEXT,
        pollType TEXT,
        expiryDate DATETIME,
        isClosed INTEGER DEFAULT 0,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (communityId) REFERENCES Communities(id)
      );
    `);

    // PollOptions Table
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS PollOptions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        pollId INTEGER,
        optionText TEXT,
        FOREIGN KEY (pollId) REFERENCES Polls(id)
      );
    `);

    // PollVotes Table
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS PollVotes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        pollId INTEGER,
        optionId INTEGER,
        memberId INTEGER,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (pollId) REFERENCES Polls(id),
        FOREIGN KEY (optionId) REFERENCES PollOptions(id),
        FOREIGN KEY (memberId) REFERENCES Members(id),
        UNIQUE(pollId, memberId)
      );
    `);

    // Announcements Table
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS Announcements (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        communityId INTEGER,
        adminId INTEGER,
        title TEXT,
        description TEXT,
        image TEXT,
        priority TEXT,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (communityId) REFERENCES Communities(id)
      );
    `);

    // Events Table
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS Events (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        communityId INTEGER,
        adminId INTEGER,
        title TEXT,
        description TEXT,
        banner TEXT,
        venue TEXT,
        date TEXT,
        startTime TEXT,
        endTime TEXT,
        speakerName TEXT,
        speakerDesignation TEXT,
        speakerPhoto TEXT,
        maxParticipants INTEGER,
        registrationDeadline TEXT,
        meetingType TEXT,
        meetingLink TEXT,
        dressCode TEXT,
        notes TEXT,
        status TEXT DEFAULT 'Published',
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (communityId) REFERENCES Communities(id)
      );
    `);

    // EventRegistrations Table
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS EventRegistrations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        eventId INTEGER,
        memberId INTEGER,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (eventId) REFERENCES Events(id),
        FOREIGN KEY (memberId) REFERENCES Members(id),
        UNIQUE(eventId, memberId)
      );
    `);

    // Attendance Table
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS Attendance (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        eventId INTEGER,
        memberId INTEGER,
        status TEXT, -- Present, Absent, Late
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (eventId) REFERENCES Events(id),
        FOREIGN KEY (memberId) REFERENCES Members(id),
        UNIQUE(eventId, memberId)
      );
    `);

    // Reports Table
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS Reports (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        contentType TEXT, -- Discussion, Reply, Offer
        contentId INTEGER,
        reporterId INTEGER,
        reason TEXT,
        notes TEXT,
        status TEXT DEFAULT 'Pending',
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (reporterId) REFERENCES Members(id)
      );
    `);

    // Settings & User Preferences can just be handled in AsyncStorage, but creating minimal tables
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS Settings (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        key TEXT UNIQUE,
        value TEXT
      );
    `);

    // Seed default admin if not exists
    try {
      const adminCountResult = await db.getAllAsync(`SELECT count(*) as count FROM Admin`);
      if (adminCountResult[0].count === 0) {
        await db.runAsync(`INSERT INTO Admin (name, email, phone, password) VALUES (?, ?, ?, ?)`, ['Super Admin', 'admin@communityhub.com', '1234567890', 'admin123']);
      }
    } catch(e) {
      console.error("DB Seed Error:", e);
    }
  }
  return db;
};

export const getDB = () => {
  return db || {
    execAsync: async () => {},
    getAllAsync: async () => [],
    runAsync: async () => {}
  };
};
