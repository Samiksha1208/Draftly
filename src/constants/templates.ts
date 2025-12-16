export const templates = [
  {
    id: "blank",
    label: "Blank document",
    imageUrl: "/blank-document.svg",
    initialContent: " ",
  },
  {
    id: "software-proposal",
    label: "Software Development Proposal",
    imageUrl: "/software-proposal.svg",
    initialContent: `
      <h1>Software Development Proposal</h1>
      <h2>Prepared by: [Your Name]</h2>
      <h3>Client: [Client Company Name]</h3>

      <h2>1. Introduction</h2>
      <p>This proposal outlines a plan for developing a software solution to address the client's business needs. The solution will improve efficiency, enhance user experience, and scale with future requirements.</p>

      <h2>2. Objectives</h2>
      <ul>
        <li>Define the project scope and goals</li>
        <li>Develop a robust and scalable application</li>
        <li>Ensure timely delivery and quality assurance</li>
      </ul>

      <h2>3. Deliverables</h2>
      <ul>
        <li>Requirements documentation</li>
        <li>Prototype and UI/UX design</li>
        <li>Fully functional software system</li>
        <li>Maintenance and support</li>
      </ul>

      <h2>4. Timeline</h2>
      <p>Estimated project duration: <strong>12 weeks</strong></p>

      <p>We look forward to collaborating with you on this project.</p>
    `,
  },
  {
    id: "project-proposal",
    label: "Project Proposal",
    imageUrl: "/project-proposal.svg",
    initialContent: `
      <h1>Project Proposal</h1>
      <h2>Project Title: [Insert Project Title]</h2>
      <h3>Prepared by: [Your Name]</h3>

      <h2>1. Overview</h2>
      <p>The goal of this project is to provide a structured solution to [describe problem].</p>

      <h2>2. Objectives</h2>
      <ul>
        <li>Identify key challenges</li>
        <li>Design and implement effective strategies</li>
        <li>Measure and evaluate success metrics</li>
      </ul>

      <h2>3. Methodology</h2>
      <p>The project will follow a phased approach: research, design, implementation, and evaluation.</p>

      <h2>4. Budget and Timeline</h2>
      <p>Estimated budget: <strong>$XX,XXX</strong><br>Estimated duration: <strong>8 weeks</strong></p>

      <p>We appreciate your consideration of this proposal.</p>
    `,
  },
  {
    id: "business-letter",
    label: "Business Letter",
    imageUrl: "/business-letter.svg",
    initialContent: `
      <p>[Your Name]<br>
      [Your Position]<br>
      [Your Company Name]<br>
      [Address Line 1]<br>
      [City, State ZIP Code]<br>
      [Email Address]</p>

      <p>[Date]</p>

      <p>[Recipient Name]<br>
      [Recipient Position]<br>
      [Company Name]<br>
      [Address Line 1]<br>
      [City, State ZIP Code]</p>

      <p>Dear [Recipient Name],</p>

      <p>I am writing to [state your purpose, e.g., express interest, provide information, or request a meeting].</p>

      <p>Thank you for your time and consideration.</p>

      <p>Sincerely,<br>[Your Name]</p>
    `,
  },
  {
    id: "resume",
    label: "Resume",
    imageUrl: "/resume.svg",
    initialContent: `
      <h1>[Your Name]</h1>
      <p>[Your Address] | [Email Address] | [Phone Number]</p>

      <h2>Professional Summary</h2>
      <p>Motivated professional with [X] years of experience in [industry/field], seeking a [position] where I can apply my skills in [key skills].</p>

      <h2>Experience</h2>
      <h3>[Job Title], [Company Name]</h3>
      <p>[Month, Year] – [Month, Year]</p>
      <ul>
        <li>Describe your accomplishments and responsibilities</li>
        <li>Focus on measurable achievements</li>
      </ul>

      <h2>Education</h2>
      <p>[Degree], [University Name], [Year]</p>

      <h2>Skills</h2>
      <ul>
        <li>[Skill 1]</li>
        <li>[Skill 2]</li>
        <li>[Skill 3]</li>
      </ul>
    `,
  },
  {
    id: "cover-letter",
    label: "Cover Letter",
    imageUrl: "/cover-letter.svg",
    initialContent: `
      <p>[Your Name]<br>
      [Your Address]<br>
      [Email Address]<br>
      [Phone Number]</p>

      <p>[Date]</p>

      <p>[Hiring Manager’s Name]<br>
      [Company Name]<br>
      [Company Address]</p>

      <p>Dear [Hiring Manager’s Name],</p>

      <p>I am excited to apply for the [Position Title] role at [Company Name]. With my background in [Your Field/Expertise], I am confident I can contribute significantly to your team.</p>

      <p>In my previous role at [Previous Company], I successfully [describe key achievement].</p>

      <p>I would welcome the opportunity to discuss how my experience aligns with your needs.</p>

      <p>Thank you for your time and consideration.</p>

      <p>Sincerely,<br>[Your Name]</p>
    `,
  },
  {
    id: "letter",
    label: "Letter",
    imageUrl: "/letter.svg",
    initialContent: `
      <p>[Your Name]<br>
      [Address Line 1]<br>
      [City, State ZIP Code]<br>
      [Date]</p>

      <p>Dear [Recipient Name],</p>

      <p>I hope this message finds you well. I am writing to [state purpose of your letter].</p>

      <p>Thank you for taking the time to read this. I look forward to hearing from you soon.</p>

      <p>Sincerely,<br>[Your Name]</p>
    `,
  },
];
