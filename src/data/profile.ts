export interface ExperienceItem {
  title: string;
  company: string;
  dateRange: string;
  bullets: string[];
}

export interface ProjectItem {
  title: string;
  description: string;
  imageSrc: string;
  techStack: string[];
  highlights: string[];
  notes?: string[];
}

export interface EducationItem {
  school: string;
  degree: string;
  gpa: string;
  graduation: string;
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
    "Computer Science student at Georgia Tech focused on mobile apps, web development, AI, and machine learning.",
  about: [
    "I’m a Computer Science student at Georgia Tech who loves turning ideas into real experiences, whether that’s crafting sleek mobile apps, building dynamic web interfaces, or diving into AI and ML experiments.",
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
  education: {
    school: "Georgia Institute of Technology",
    degree: "B.S. in Computer Science",
    gpa: "4.0",
    graduation: "May 2027",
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
    ],
  } satisfies EducationItem,
  experience: [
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
      title: "iOS Developer/Researcher - Project Lead",
      company: "Brain Trauma Assessment Protocol",
      dateRange: "Aug 2024 - Dec 2025",
      bullets: [
        "Led development of an Augmented and Alternative Communication (AAC) iOS application using SwiftUI, Core Data, and Firebase to support communication for individuals with sudden-onset aphasia.",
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
        "A full-stack personalized story generation platform that creates ASL-aware storybooks with profile-driven AI customization.",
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
        "Extended a Georgia Tech research project into a full-stack personalized story generation system with a React frontend, AWS Lambda backend, and persistent storage using S3 and DynamoDB.",
        "Integrated Google Gemini for controlled text generation, using profile-conditioned prompting and persistent user preference vectors to support cross-session personalization.",
        "Developed constrained generation pipelines over a 500+ word ASL vocabulary to enforce linguistic constraints and improve output consistency.",
        "Contributed to user study design focused on engagement, usability, and personalization across repeated interactions.",
      ],
    },
    {
      title: "Vertebra Segmentation using Deep Learning",
      description:
        "A deep learning research project for vertebra segmentation across large-scale CT imaging data.",
      imageSrc: "/images/python.jpeg",
      techStack: [
        "PyTorch",
        "Medical Imaging",
        "Transformer Models",
        "CNNs",
        "HPC",
      ],
      highlights: [
        "Developed CNN and Transformer-based models for vertebra segmentation on the CTSpine1K dataset, covering more than 1,000 CT scans and 24,000 vertebrae.",
        "Built a PyTorch-based 3D-to-2D training pipeline and ran large-scale experiments on Georgia Tech's PACE-ICE GPU cluster.",
        "Compared model architectures and training setups, including self-supervised pretraining with CT data from UC San Diego.",
        "Evaluated segmentation performance using the Generalized Dice Score across multi-site clinical imaging data.",
      ],
    },
    {
      title: "SkillForge",
      description:
        "A web platform that connects students, mentors, and professionals, using AI-driven tagging to streamline skill discovery and matching.",
      imageSrc: "/images/azure.jpeg",
      techStack: [
        "Microsoft Azure",
        "React",
        "GitHub Actions",
        "Cosmos DB",
        "Hugging Face",
      ],
      highlights: [
        "Co-developed a serverless, three-tier web application connecting students, mentors, and professionals on Microsoft Azure with independent scaling and isolated deployments for frontend, backend, and data layers.",
        "Built a React frontend hosted in Azure Blob Storage and backend services in Azure Functions with API Gateway, integrating CI/CD pipelines via GitHub Actions to reduce deployment time by about 50%.",
        "Integrated Hugging Face's bart-large-mnli zero-shot classification model for deterministic, low-latency tag generation, and leveraged Cosmos DB for scalable NoSQL data storage.",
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
        "Developed a scalable sentiment analysis model on the Amazon Review Polarity Dataset using NLP techniques such as TF-IDF, Word2Vec, FastText, and BERT.",
        "Implemented ML models including Logistic Regression, Naive Bayes, and Random Forest.",
        "Optimized performance using F1-score, AUC-ROC, and confusion matrices.",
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
