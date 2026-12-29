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
  status: "Current" | "Completed";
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
    "I study machine learning at Georgia Tech. I build search tools for iOS and software that helps people learn American Sign Language.",
  about: [
    "I’m an M.S. Computer Science student at Georgia Tech specializing in machine learning. At Adobe, I built a system that recommends related files in Acrobat using on-device search.",
    "I’m the Graduate Head Teaching Assistant for Mobile and Ubiquitous Computing. I also work with Georgia Tech’s Contextual Computing Group on tools that help people learn American Sign Language (ASL).",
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
      status: "Current",
      gpa: "4.0",
      specializations: ["Machine Learning"],
      coursework: [],
    },
    {
      school: "Georgia Institute of Technology",
      degree: "B.S. in Computer Science",
      gpa: "4.0",
      status: "Completed",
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
      title:
        "Graduate Head Teaching Assistant · CS 7470 Mobile and Ubiquitous Computing",
      company: "Georgia Institute of Technology",
      dateRange: "Aug 2026 – Present",
      bullets: [
        "Support 350 students through office hours, grading, and feedback on assignments and projects.",
        "Work with the teaching team to develop course questions, assignments, and instructional materials.",
        "Mentor project teams as they define their scope, implement ideas, and refine their work throughout the semester.",
      ],
    },
    {
      title: "Student Researcher & Developer",
      company: "Contextual Computing Group, Georgia Institute of Technology",
      dateRange: "Aug 2026 – Present",
      bullets: [
        "Built the first version of PopSign Generative Storybooks with Python, AWS Lambda, and Gemini. It creates personalized stories from more than 2,000 ASL signs and supports research aimed at ACM IUI.",
        "Cut story generation latency by 78% by comparing models, refining prompts, and adjusting the context supplied to each model.",
        "Developing an embedding-based system that uses a word’s meaning in context to retrieve the appropriate ASL video.",
      ],
    },
    {
      title: "Software Engineer Intern · Acrobat iOS",
      company: "Adobe",
      dateRange: "Summer 2026",
      bullets: [
        "Built an on-device recommendation system in Swift for Acrobat PDF Spaces. It ranks related files by cosine similarity and caches document embeddings in SQLite to avoid repeat inference.",
        "Used an inverted file index (IVF) to reduce candidate search complexity from O(N) to O(√N).",
        "Compared Apple embeddings, the SpotlightSearchTool API, MiniLM, and TF-IDF for relevance, latency, and integration effort. Applied INT8 quantization to reduce MiniLM’s memory use with Core ML.",
        "Built an internal iOS tool for the quality engineering team to test Acrobat’s rendition system and AI Assistant pipeline.",
      ],
    },
    {
      title: "Test Automation Engineer Intern",
      company: "Cox Enterprises",
      dateRange: "May 2025 – Dec 2025",
      bullets: [
        "Built automated regression tests in Tricentis Tosca for Workday benefits workflows, reducing testing time by 30%.",
        "Migrated documentation for more than 50 Workday benefits integrations to Confluence for over 20 external vendors.",
        "Co-developed SkillForge, a mentor matching platform built with React, Azure Functions, and Cosmos DB. Integrated BART-large-MNLI for zero-shot skill classification and automated deployments with GitHub Actions, cutting deployment time by 50%.",
      ],
    },
    {
      title: "iOS Developer & Project Lead",
      company: "Brain Trauma Assessment Protocol, Georgia Tech VIP",
      dateRange: "Aug 2024 – Dec 2025",
      bullets: [
        "Led a 10-person team building a SwiftUI augmentative and alternative communication (AAC) app for adults with aphasia. Used Core Data to store information on the device.",
        "Improved seven communication tools with researchers at Georgia State’s CRADL to meet clinical requirements.",
        "Managed project timelines and documented implementation decisions and clinical trial requirements.",
      ],
    },
    {
      title: "Software Engineer Intern",
      company: "VDart",
      dateRange: "Jun 2024 – Aug 2024",
      bullets: [
        "Built a responsive landing page using React, Tailwind CSS, and Aceternity UI to showcase SaaS recruitment tools.",
        "Integrated Redux Toolkit for global state and Axios for API calls, improving data flow and UI performance.",
        "Translated Figma designs into modular React components to enhance frontend scalability and reusability.",
      ],
    },
  ] satisfies ExperienceItem[],
  projects: [
    {
      title: "SemEval-2027 RETECO",
      description:
        "A retrieval system that uses earlier turns in a conversation to resolve ambiguous search queries.",
      dateRange: "Aug 2026 – Dec 2026",
      imageSrc: "/images/python.jpeg",
      techStack: ["Python", "GPT", "Llama", "BM25", "RRF", "HyDE"],
      highlights: [
        "Used GPT and Llama to rewrite and expand queries. Generated hypothetical documents with HyDE to provide additional search context.",
        "Retrieved documents with BM25 and combined ranked results using reciprocal rank fusion (RRF).",
        "Tested the contribution of each component by removing it in turn. The pipeline scored 0.4787 nDCG@10, a 9.3% improvement over the baseline.",
      ],
    },
    {
      title: "Constellation",
      description:
        "A shared planning tool that draws on multiple people’s saved memories and shows the evidence behind its suggestions.",
      dateRange: "Sep 2026",
      imageSrc: "/images/next.jpeg",
      techStack: [
        "Next.js",
        "TypeScript",
        "Meta Muse Spark",
        "Backboard.io",
        "SQLite",
        "Chrome APIs",
        "React Flow",
      ],
      highlights: [
        "Built a multi-user retrieval-augmented generation (RAG) system with Backboard.io and Muse Spark to generate plans from shared memories.",
        "Added three levels of privacy controls and used React Flow to visualize connections between memories.",
        "Built a Manifest V3 Chrome extension with a Shadow DOM interface that links Instagram posts to persistent user memories.",
      ],
    },
    {
      title: "Deep Learning for Vertebra Segmentation",
      description:
        "A computer vision study comparing U-Net and SegFormer for identifying individual vertebrae in CT scans.",
      dateRange: "Aug 2025 – Dec 2025",
      imageSrc: "/images/python.jpeg",
      techStack: [
        "PyTorch",
        "Computer Vision",
        "U-Net",
        "SegFormer",
        "SLURM",
        "HPC",
      ],
      highlights: [
        "Trained models for 26-class segmentation on CTSpine1K using 1,005 scans and more than 11,100 vertebrae.",
        "Optimized the 3D-to-2D training pipeline on a SLURM cluster. Training time fell from over 10 hours to 2–3 hours and RAM use dropped from 1 TB to 400 GB.",
        "Tested the effects of class balance, ImageNet pretraining, and UC San Diego radiograph inpainting. U-Net reached a Generalized Dice Score of 0.819.",
      ],
    },
    {
      title: "SkillForge",
      description:
        "A web platform that connects students, mentors, and professionals, using AI-driven tagging to streamline skill discovery and matching.",
      dateRange: "May 2025 – Aug 2025",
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
        "An interactive automotive showroom and a lightweight portfolio that share one profile and a Gemini-powered assistant.",
      imageSrc: "/images/next.jpeg",
      techStack: [
        "Three.js",
        "Next.js",
        "React",
        "Tailwind CSS",
        "TypeScript",
        "Google Gemini API",
      ],
      highlights: [
        "Developed a dynamic and responsive personal portfolio website using Next.js and React, showcasing projects and skills effectively.",
        "Integrated an AI chatbot powered by Google Gemini API to enhance user engagement.",
        "Animated a mechanical entrance in Three.js and provided a direct, reduced-motion path to the portfolio.",
      ],
      notes: [
        "Documented the development process and features on GitHub, ensuring transparency and ease of future updates.",
      ],
    },
    {
      title: "Sentiment Analysis of Amazon Reviews",
      description:
        "A scalable sentiment analysis model on the Amazon Review Polarity Dataset (34M+ reviews).",
      dateRange: "Jan 2025 – May 2025",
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
      "Objective-C",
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
      "Core ML",
      "NaturalLanguage",
      "PyTorch",
      "Next.js",
      "Flask",
      "Tailwind CSS",
    ],
    libraries: ["Axios", "Scikit-learn", "NumPy", "Pandas", "Matplotlib"],
    tools: [
      "AWS",
      "Azure",
      "Git",
      "GitHub Actions",
      "Hugging Face",
      "SQLite",
      "Cosmos DB",
      "SLURM",
      "REST APIs",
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
