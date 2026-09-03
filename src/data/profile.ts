export interface ExperienceItem {
  title: string;
  company: string;
  dateRange: string;
  bullets: string[];
}

export interface ProjectItem {
  title: string;
  description: string;
  dateRange?: string;
  imageSrc: string;
  techStack: string[];
  highlights: string[];
  notes?: string[];
}

export interface EducationItem {
  school: string;
  degree: string;
  gpa?: string;
  completion?: string;
  specializations: string[];
  coursework: string[];
}

export interface SkillsData {
  languages: string[];
  frameworks: string[];
  libraries: string[];
  tools: string[];
  methodologies: string[];
  certifications: string[];
}

export const profile = {
  name: "Sanjay Ramesh",
  headline:
    "M.S. Computer Science student at Georgia Tech focused on machine learning, mobile apps, and applied AI.",
  about: [
    "I’m an M.S. Computer Science student at Georgia Tech specializing in Machine Learning. I enjoy turning ideas into real experiences, from polished mobile apps and web interfaces to applied AI systems.",
    "I enjoy tackling tricky problems, writing clean and efficient code, and learning new technologies quickly.",
    "Outside of coding, I like playing sports and watching movies.",
  ],
  interests: [
    "I enjoy sports like cricket, basketball, tennis, racquetball, and pickleball.",
    "I like movies and TV shows, including Marvel films, Breaking Bad, and Tamil movies.",
    "I speak English, Sourashtra, Tamil, and some Spanish.",
    "I enjoy music from artists like Kendrick Lamar, Kanye West, Drake, and Travis Scott.",
    "I like Asian food.",
  ],
  contact: {
    email: "sramesh319@gatech.edu",
    linkedin: "https://linkedin.com/in/sanjayramesh1",
    github: "https://github.com/sramesh3",
  },
  education: [
    {
      school: "Georgia Institute of Technology",
      degree: "M.S. in Computer Science",
      specializations: ["Machine Learning"],
      coursework: [],
    },
    {
      school: "Georgia Institute of Technology",
      degree: "B.S. in Computer Science",
      gpa: "4.0",
      completion: "May 2026",
      specializations: ["Intelligence", "Information/Internetworks"],
      coursework: [
        "Data Structures & Algorithms",
        "Object Oriented Programming",
        "Mobile and Ubiquitous Computing",
        "Computer Networking",
        "Design and Analysis of Algorithms",
        "Perception & Robotics",
        "Objects and Design",
        "Database Management",
        "Systems & Networks",
        "Intro to AI",
        "Machine Learning",
        "Computer Vision",
        "Deep Learning",
        "Natural Language Processing",
        "Knowledge-Based AI",
      ],
    },
  ] satisfies EducationItem[],
  experience: [
    {
      title: "Graduate Teaching Assistant - CS 7470: Mobile and Ubiquitous Computing",
      company: "Georgia Institute of Technology",
      dateRange: "Aug 2026 - Present",
      bullets: [
        "Support 350+ students by grading assignments and projects, holding office hours, and helping students work through conceptual and technical challenges.",
        "Collaborate with the instructional team to develop course questions, assignments, and supporting materials for Mobile and Ubiquitous Computing.",
        "Mentor student project teams throughout the semester, advising on project scope, technical implementation, and iterative development.",
      ],
    },
    {
      title: "Software Engineer Intern",
      company: "Adobe",
      dateRange: "May 2026 - Aug 2026",
      bullets: [
        "Designed and built an end-to-end semantic file recommendation system for PDF Spaces on Adobe Acrobat iOS, embedding user documents and ranking candidates via cosine similarity to surface contextually relevant files.",
        "Engineered an efficient vector retrieval pipeline using IVF clustering to reduce the search space for high-dimensional embeddings, enabling scalable on-device similarity search.",
        "Prototyped and benchmarked retrieval approaches spanning MiniLM, TF-IDF, Apple's on-device embedding models, and Apple Intelligence APIs to evaluate relevance, latency, and integration tradeoffs.",
        "Developed a file-similarity approach that drew interest from a Principal Scientist for use in an Acrobat voice-agent initiative.",
      ],
    },
    {
      title: "Test Automation Engineer & Product Owner Intern",
      company: "Cox Enterprises",
      dateRange: "May 2025 - Dec 2025",
      bullets: [
        "Built Tricentis TOSCA automation scripts for Workday benefit changes, reducing regression testing time by about 30% and expanding coverage for mission-critical features.",
        "Migrated 50+ Workday benefits integrations to Confluence for 20+ external vendors, collaborating in an Agile/Scrum environment to deliver enterprise solutions and boost team velocity by about 20%.",
      ],
    },
    {
      title: "iOS Developer - Project Lead",
      company: "Brain Trauma Assessment Protocol - AAC Team, Georgia Tech VIP",
      dateRange: "Aug 2024 - Dec 2025",
      bullets: [
        "Led development of an AAC iOS Swift app, mentoring a team of developers across varying experience levels.",
        "Collaborated with faculty researchers at Georgia State's CRADL to align system design with clinical requirements.",
        "Oversaw project timelines and deliverables for a cross-disciplinary team of developers and clinical researchers.",
        "Maintained a research log documenting code patterns and clinical trial requirements for iterative development.",
      ],
    },
    {
      title: "Software Engineer Intern",
      company: "VDart",
      dateRange: "Jun 2024 - Aug 2024",
      bullets: [
        "Built a responsive landing page using React, Tailwind CSS, and Aceternity UI to showcase SaaS recruitment tools.",
        "Integrated Redux Toolkit for global state and Axios for API calls, improving data flow and UI performance.",
        "Translated Figma designs into modular React components to enhance frontend scalability and reusability.",
      ],
    },
  ] satisfies ExperienceItem[],
  projects: [
    {
      title: "PopSign Generative Storybooks",
      description:
        "A full-stack LLM system for real-time personalized, ASL-aware story generation.",
      dateRange: "Jan 2026 - Present",
      imageSrc: "/images/Gemini.jpeg",
      techStack: [
        "Python",
        "AWS Lambda",
        "React",
        "Google Gemini API",
        "Amazon S3",
        "DynamoDB",
      ],
      highlights: [
        "Implemented a full-stack LLM system with profile-conditioned prompting for real-time personalized story generation.",
        "Built persistent user vectors and constrained generation over a 500+ word ASL vocabulary, reducing latency by 78%.",
        "Achieved a 92 average SUS score in user studies and optimized models for research targeted for submission to ACM IUI.",
      ],
    },
    {
      title: "Vertebra Segmentation using Deep Learning",
      description:
        "A deep learning research project for vertebra segmentation across large-scale CT imaging data.",
      dateRange: "Aug 2025 - Dec 2025",
      imageSrc: "/images/python.jpeg",
      techStack: [
        "PyTorch",
        "Medical Imaging",
        "Transformer Models",
        "CNNs",
        "HPC",
      ],
      highlights: [
        "Developed CNN and Transformer models for vertebra segmentation on CTSpine1K, covering 1,000+ scans and 24,000+ vertebrae.",
        "Built a PyTorch 3D-to-2D training pipeline and ran large-scale experiments on a GPU cluster.",
        "Applied self-supervised pretraining on UC San Diego CT data and evaluated performance via Generalized Dice Score.",
      ],
    },
    {
      title: "SkillForge",
      description:
        "A web platform that connects students, mentors, and professionals, using AI-driven tagging to streamline skill discovery and matching.",
      dateRange: "May 2025 - Aug 2025",
      imageSrc: "/images/azure.jpeg",
      techStack: [
        "Microsoft Azure",
        "React",
        "GitHub Actions",
        "Cosmos DB",
        "Hugging Face",
      ],
      highlights: [
        "Co-developed a serverless three-tier web application on Azure with independent frontend, backend, and data layers.",
        "Built a React frontend in Azure Blob Storage and backend services in Azure Functions with API Gateway, integrating GitHub Actions CI/CD to reduce deployment time by about 50%.",
        "Integrated Hugging Face bart-large-mnli for low-latency zero-shot tag generation with Cosmos DB for scalable storage.",
      ],
    },
    {
      title: "Personal Portfolio Website",
      description:
        "An innovative personal portfolio website built on Next.js, featuring an AI chatbot for interactive user engagement.",
      imageSrc: "/images/next.jpeg",
      techStack: [
        "Next.js",
        "React",
        "Tailwind CSS",
        "TypeScript",
        "Google Gemini API",
      ],
      highlights: [
        "Developed a dynamic and responsive personal portfolio website using Next.js and React, showcasing projects and skills effectively.",
        "Integrated an AI chatbot powered by Google Gemini API to enhance user engagement.",
        "Implemented modern UI/UX design principles with Tailwind CSS for a visually appealing and seamless user experience.",
      ],
      notes: [
        "Documented the development process and features on GitHub, ensuring transparency and ease of future updates.",
      ],
    },
    {
      title: "Sentiment Analysis of Amazon Reviews",
      description:
        "A scalable sentiment analysis model on the Amazon Review Polarity Dataset (34M+ reviews).",
      dateRange: "Jan 2025 - May 2025",
      imageSrc: "/images/python.jpeg",
      techStack: [
        "Python",
        "NumPy",
        "Pandas",
        "Scikit-learn",
        "Matplotlib",
        "NLTK",
      ],
      highlights: [
        "Developed a scalable NLP pipeline for sentiment classification on the Amazon Review Polarity dataset (34M+ samples), using TF-IDF, Word2Vec, FastText, and BERT embeddings.",
        "Trained and evaluated Logistic Regression, Naive Bayes, and Random Forest models using stratified cross-validation.",
      ],
    },
    {
      title: "Greenplate",
      description:
        "A modular food tracking app built with Java in Android Studio using MVVM architecture.",
      imageSrc: "/images/java.jpeg",
      techStack: [
        "Java",
        "Android Studio",
        "Firebase",
        "UML Diagrams",
        "Agile (Scrum)",
        "Jira",
      ],
      highlights: [
        "Developed a modular food tracking app in Java using MVVM architecture, enabling users to log meals, create shopping lists, and manage recipes.",
        "Applied object-oriented design principles such as SOLID and GRASP to improve maintainability and scalability.",
        "Managed Agile workflows with Scrum methodologies and Jira, collaborating with a team to deliver milestones ahead of schedule.",
        "Integrated Firebase for real-time data synchronization and reliable user data storage.",
      ],
    },
    {
      title: "SwapSpot",
      description:
        "A subleasing app for college students built using Swift and SwiftUI.",
      imageSrc: "/images/Swift.jpeg",
      techStack: ["Swift", "SwiftUI", "Firebase", "Xcode"],
      highlights: [
        "Co-developed a subleasing app for college students using Swift and SwiftUI, facilitating 50+ sublease postings during testing.",
        "Designed and optimized listing models with efficient backend logic, reducing app response time for browsing and posting subleases.",
        "Leveraged GitHub for version control and collaboration, reviewing pull requests and ensuring code quality.",
      ],
    },
    {
      title: "Business Supply Express",
      description:
        "SQL schema and queries for modeling an efficient delivery system for a business supply company.",
      imageSrc: "/images/SQL.jpeg",
      techStack: ["SQL", "MySQL Workbench", "EERD"],
      highlights: [
        "Designed an Enhanced Entity-Relationship Diagram based on detailed business requirements to model efficient delivery systems for local companies.",
        "Developed SQL schemas by creating tables and defining constraints, accurately transforming the dataset into a functional and scalable database.",
        "Implemented complex SQL queries, views, and stored procedures to enable seamless application functionality.",
      ],
    },
    {
      title: "DineSmart",
      description:
        "A web application that provides personalized meal recommendations for students eating at Georgia Tech dining halls.",
      imageSrc: "/images/javascript.jpeg",
      techStack: ["JavaScript", "HTML", "CSS", "PHP", "MySQL", "Figma"],
      highlights: [
        "Created and presented the project for Georgia Tech's HackGT X Hackathon.",
        "Developed a web application using PHP and MySQL to provide personalized meal recommendations using data from 50+ food options across three dining halls.",
        "Designed the frontend interface, ensuring responsiveness and accessibility across devices.",
        "Collaborated with a team of four in a 48-hour hackathon, delivering a fully functional web app and receiving positive feedback from judges.",
        "Implemented a recommendation system that analyzed users' personal information and used a custom mathematical algorithm to deliver tailored meal suggestions.",
      ],
    },
  ] satisfies ProjectItem[],
  skills: {
    languages: [
      "Java",
      "Python",
      "JavaScript",
      "TypeScript",
      "Swift",
      "SQL",
      "HTML",
      "CSS",
      "Assembly",
    ],
    frameworks: [
      "React",
      "Redux",
      "Redux Toolkit",
      "SwiftUI",
      "Next.js",
      "Flask",
      "Tailwind CSS",
    ],
    libraries: ["Axios", "Scikit-learn", "NumPy", "Pandas", "Matplotlib"],
    tools: [
      "AWS",
      "Azure",
      "Git",
      "Firebase",
      "Figma",
      "VS Code",
      "Xcode",
      "Android Studio",
      "Jupyter",
      "Google Gemini",
      "TOSCA",
      "Workday",
    ],
    methodologies: ["Agile", "Scrum"],
    certifications: [
      "AWS Certified Cloud Practitioner",
      "Software Development Fundamentals (Microsoft)",
      "Introduction to Programming Using Python (Microsoft)",
      "Introduction to Programming Using Java (Microsoft)",
      "General Management (NOCTI)",
      "Tricentis TOSCA Automation",
    ],
  } satisfies SkillsData,
};

export const chatKnowledgeBase = {
  summary: [profile.headline, ...profile.about],
  interests: profile.interests,
  contact: profile.contact,
  education: profile.education,
  experience: profile.experience,
  projects: profile.projects,
  skills: profile.skills,
};
