import fs from 'fs';
import path from 'path';
import { User, Candidate, Recruiter, Job, Application, AssessmentState, PlatformStats } from '../types';

const DB_FILE = path.join(process.cwd(), 'db.json');

interface DatabaseSchema {
  users: User[];
  candidates: Candidate[];
  recruiters: Recruiter[];
  jobs: Job[];
  applications: Application[];
  assessments: AssessmentState[];
}

const DEFAULT_DB: DatabaseSchema = {
  users: [
    { id: 'u-1', email: 'recruiter@talentai.com', name: 'Sophia Sterling', role: 'recruiter', createdAt: new Date().toISOString() },
    { id: 'u-2', email: 'candidate@talentai.com', name: 'Alex Rivera', role: 'candidate', createdAt: new Date().toISOString() },
    { id: 'u-3', email: 'admin@talentai.com', name: 'Chief Talent Officer', role: 'admin', createdAt: new Date().toISOString() },
    { id: 'u-4', email: 'sarah.chen@gmail.com', name: 'Sarah Chen', role: 'candidate', createdAt: new Date().toISOString() },
    { id: 'u-5', email: 'david.kim@yahoo.com', name: 'David Kim', role: 'candidate', createdAt: new Date().toISOString() },
    { id: 'u-6', email: 'jessica.t@talent.co', name: 'Jessica Taylor', role: 'candidate', createdAt: new Date().toISOString() },
    { id: 'u-divya', email: 'divyalogapriya70@gmail.com', name: 'Divya Logapriya', role: 'candidate', createdAt: new Date().toISOString() },
  ],
  recruiters: [
    { id: 'r-1', userId: 'u-1', name: 'Sophia Sterling', company: 'NextGen Tech' }
  ],
  candidates: [
    {
      id: 'c-2',
      userId: 'u-2',
      name: 'Alex Rivera',
      email: 'candidate@talentai.com',
      phone: '+1 (555) 321-7654',
      skills: ['React', 'TypeScript', 'Node.js', 'Express', 'Tailwind CSS', 'SQL', 'MongoDB'],
      experienceYears: 3,
      education: 'B.S. in Computer Science - University of California, Berkeley',
      projects: ['CloudScale Dashboard - High performance analytics system', 'DocuAI - Automated document classification engine'],
      github: 'https://github.com/alexrivera-dev',
      linkedin: 'https://linkedin.com/in/alexrivera-dev',
      status: 'screening'
    },
    {
      id: 'c-4',
      userId: 'u-4',
      name: 'Sarah Chen',
      email: 'sarah.chen@gmail.com',
      phone: '+1 (555) 444-5555',
      skills: ['React', 'JavaScript', 'HTML5', 'CSS3', 'Tailwind CSS', 'Figma'],
      experienceYears: 2,
      education: 'M.S. in Software Engineering - San Jose State University',
      projects: ['SaaS Landing Kit - Conversational marketing UI templates', 'PaintBrush - Web-based raster drawing canvas'],
      github: 'https://github.com/sarah-chen',
      linkedin: 'https://linkedin.com/in/sarah-chen-design',
      status: 'shortlisted'
    },
    {
      id: 'c-5',
      userId: 'u-5',
      name: 'David Kim',
      email: 'david.kim@yahoo.com',
      phone: '+1 (555) 666-7777',
      skills: ['Java', 'Spring Boot', 'SQL', 'PostgreSQL', 'Docker', 'AWS', 'Python'],
      experienceYears: 5,
      education: 'B.S. in Software Engineering - University of Illinois',
      projects: ['FinPay - High-throughput microservice ledger system', 'LogiTrack - Automated container routing server'],
      github: 'https://github.com/david-kim-backend',
      linkedin: 'https://linkedin.com/in/david-kim-backend',
      status: 'applied'
    },
    {
      id: 'c-6',
      userId: 'u-6',
      name: 'Jessica Taylor',
      email: 'jessica.t@talent.co',
      phone: '+1 (555) 888-9999',
      skills: ['Python', 'PyTorch', 'TensorFlow', 'Machine Learning', 'SQL', 'MongoDB', 'AWS'],
      experienceYears: 4,
      education: 'Ph.D. in Computer Science - Stanford University',
      projects: ['Anomalous - Realtime network intrusion detection', 'Sentimental - Multi-modal reviews analyzer'],
      github: 'https://github.com/jessica-taylor-ai',
      linkedin: 'https://linkedin.com/in/jessica-taylor-ai',
      status: 'applied'
    },
    {
      id: 'c-divya',
      userId: 'u-divya',
      name: 'Divya Logapriya',
      email: 'divyalogapriya70@gmail.com',
      phone: '+1 (555) 789-0123',
      skills: ['React', 'TypeScript', 'Node.js', 'Express', 'Tailwind CSS', 'SQL', 'MongoDB'],
      experienceYears: 2,
      education: 'B.S. in Computer Science',
      projects: ['TalentAI - AI-driven Recruitment Platform'],
      github: 'https://github.com/divyalogapriya',
      linkedin: 'https://linkedin.com/in/divyalogapriya',
      status: 'applied'
    }
  ],
  jobs: [
    {
      id: 'j-1',
      title: 'Senior Full-Stack Developer',
      department: 'Core Product',
      location: 'San Francisco, CA',
      type: 'Full-time',
      description: 'We are seeking a talented Senior Full-Stack Developer to lead the design and implementation of highly-scalable core SaaS products. You will work across modern technologies like React, Node.js, and serverless architectures.',
      requirements: ['React', 'TypeScript', 'Node.js', 'Express', 'SQL', 'Tailwind CSS', 'MongoDB', 'Cloud Infrastructure'],
      salary: '$140k - $170k',
      status: 'open',
      createdBy: 'u-1',
      createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: 'j-2',
      title: 'Frontend Engineer',
      department: 'User Experience',
      location: 'Remote',
      type: 'Remote',
      description: 'Help us craft jaw-dropping responsive user interfaces. You will build and scale a design system using Tailwind CSS, React, and modular styling components while ensuring accessibility.',
      requirements: ['React', 'JavaScript', 'HTML5', 'CSS3', 'Tailwind CSS', 'Responsive Design'],
      salary: '$100k - $125k',
      status: 'open',
      createdBy: 'u-1',
      createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: 'j-3',
      title: 'Backend Platform Engineer',
      department: 'Infrastructure',
      location: 'Austin, TX',
      type: 'Full-time',
      description: 'Design robust service topologies, databases, and message brokers. Experience with microservice structures in Java or Python and Kubernetes deployment is key.',
      requirements: ['Java', 'Spring Boot', 'SQL', 'PostgreSQL', 'Docker', 'AWS', 'Python', 'Microservices'],
      salary: '$135k - $160k',
      status: 'open',
      createdBy: 'u-1',
      createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
    }
  ],
  applications: [
    {
      id: 'a-1',
      jobId: 'j-1',
      candidateId: 'c-2',
      appliedDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      status: 'applied',
      aiMatchScore: 88,
      aiMatchExplanation: 'Excellent technical matches for React, Node.js, and TypeScript, showing 3 years of strong experience. Possesses projects utilizing high-performance cloud architectures. Minor skill gaps in enterprise scaling.'
    },
    {
      id: 'a-2',
      jobId: 'j-2',
      candidateId: 'c-4',
      appliedDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      status: 'shortlisted',
      aiMatchScore: 94,
      aiMatchExplanation: 'Exceptional visual engineer. Flawless match for React, responsive designs, and Tailwind CSS. The portfolio showcases premium modular structures and interactive frontend systems.'
    },
    {
      id: 'a-3',
      jobId: 'j-3',
      candidateId: 'c-5',
      appliedDate: new Date().toISOString(),
      status: 'applied',
      aiMatchScore: 82,
      aiMatchExplanation: 'Strong candidate for Spring Boot and cloud architectures. Skill gaps identified in node-based microservice tooling. Relevant projects demonstrate stable backend development standards.'
    }
  ],
  assessments: [
    {
      id: 'as-1',
      applicationId: 'a-1',
      type: 'coding',
      subType: 'coding',
      completed: true,
      questions: [
        {
          id: 'q-1',
          title: 'Array Chunking',
          problemStatement: 'Write a function that splits an array into chunks of a specified size.',
          difficulty: 'Easy',
          skillsTested: ['JavaScript', 'Algorithms'],
          starterCode: 'function chunkArray(arr, size) {\n  // Write your code here\n}'
        }
      ],
      answers: {
        'q-1': 'function chunkArray(arr, size) {\n  const chunks = [];\n  for (let i = 0; i < arr.length; i += size) {\n    chunks.push(arr.slice(i, i + size));\n  }\n  return chunks;\n}'
      },
      scores: {
        correctnessScore: 100,
        timeComplexity: 'O(N)',
        spaceComplexity: 'O(N)',
        optimizationFeedback: 'Optimal solution using standard slice mechanics.',
        score: 95,
        feedback: 'Clean logic, optimal memory distribution, and perfectly passing edge cases.'
      },
      score: 95,
      feedback: 'Excellent clean algorithmic approach!'
    },
    {
      id: 'as-2',
      applicationId: 'a-1',
      type: 'interview',
      subType: 'hr',
      completed: true,
      questions: [
        { id: 'h-1', question: 'Tell me about yourself and your background.' },
        { id: 'h-2', question: 'How do you prioritize deadlines under pressure?' }
      ],
      answers: {
        'h-1': 'I am a passionate Full-Stack Engineer with over 3 years of building SaaS prototypes. I love solving scaling problems on the backend while creating fluid experiences on the frontend.',
        'h-2': 'I communicate early with team members, map deliverables into granular sprints, and ruthlessly prioritize high-impact feature branches.'
      },
      scores: {
        confidence: 90,
        communication: 85,
        leadership: 80,
        behavior: 88,
        overallScore: 86,
        feedback: 'The candidate represents highly professional communication, states achievements clearly, and expresses structural leadership qualities.'
      },
      score: 86,
      feedback: 'Articulate, realistic prioritizing habits, and strong teamwork values.'
    }
  ]
};

export class DbStore {
  static load(): DatabaseSchema {
    try {
      let db: DatabaseSchema;
      if (fs.existsSync(DB_FILE)) {
        const raw = fs.readFileSync(DB_FILE, 'utf-8');
        db = JSON.parse(raw);
      } else {
        db = DEFAULT_DB;
      }

      // Check if divyalogapriya70@gmail.com is in db, if not, let's add it!
      const hasDivya = db.users.some(u => u.email.toLowerCase() === 'divyalogapriya70@gmail.com');
      if (!hasDivya) {
        const userId = 'u-divya';
        db.users.push({
          id: userId,
          email: 'divyalogapriya70@gmail.com',
          name: 'Divya Logapriya',
          role: 'candidate',
          createdAt: new Date().toISOString()
        });
        db.candidates.push({
          id: 'c-divya',
          userId: userId,
          name: 'Divya Logapriya',
          email: 'divyalogapriya70@gmail.com',
          phone: '+1 (555) 789-0123',
          skills: ['React', 'TypeScript', 'Node.js', 'Express', 'Tailwind CSS', 'SQL', 'MongoDB'],
          experienceYears: 2,
          education: 'B.S. in Computer Science',
          projects: ['TalentAI - AI-driven Recruitment Platform'],
          github: 'https://github.com/divyalogapriya',
          linkedin: 'https://linkedin.com/in/divyalogapriya',
          status: 'applied'
        });
        this.save(db);
      }
      return db;
    } catch (e) {
      console.error("Failed to read database file, reverting to default schema:", e);
    }
    this.save(DEFAULT_DB);
    return DEFAULT_DB;
  }

  static save(data: DatabaseSchema): void {
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
    } catch (e) {
      console.error("Failed to write database file:", e);
    }
  }

  static get(): DatabaseSchema {
    return this.load();
  }

  static update(callback: (db: DatabaseSchema) => void): DatabaseSchema {
    const db = this.load();
    callback(db);
    this.save(db);
    return db;
  }

  static getStats(): PlatformStats {
    const db = this.load();
    const appliedCount = db.applications.filter(a => a.status === 'applied').length;
    const shortlistedCount = db.applications.filter(a => a.status === 'shortlisted').length;
    const rejectedCount = db.applications.filter(a => a.status === 'rejected').length;

    const scores = db.applications.map(a => a.aiMatchScore);
    const avgScore = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;

    return {
      totalCandidates: db.candidates.length,
      totalRecruiters: db.recruiters.length,
      totalJobs: db.jobs.length,
      totalApplications: db.applications.length,
      averageMatchScore: avgScore,
      applicationsByStatus: {
        applied: appliedCount,
        shortlisted: shortlistedCount,
        rejected: rejectedCount
      }
    };
  }
}
