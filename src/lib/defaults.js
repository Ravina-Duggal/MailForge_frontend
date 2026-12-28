export const defaultSubject = "Full-Stack Developer Application - {{name}}";

export const defaultBody = `<p>Hi {{name}},</p>
<p>I hope you are having a great week.</p>
<p>I am writing to express my strong interest in the Full-Stack Developer role at {{company}}. With hands-on experience developing end-to-end web applications, designing scalable REST APIs, and building intuitive user interfaces, I would love to bring my engineering background to your team.</p>
<p>My core tech stack includes React.js, Next.js, Node.js, Express, MongoDB, and TypeScript. I take pride in writing clean, well-tested code and shipping performant features quickly.</p>
<p>Please find my resume attached. You can also explore my live interactive projects and code on my portfolio: {{sender_portfolio}}</p>
<p>Would you have 10 minutes for a brief call next week to discuss how I could contribute to {{company}}'s engineering goals?</p>
<p>Best regards,<br>{{sender_name}}<br>{{sender_portfolio}} | {{sender_phone}}</p>`;

export const starterTemplates = [
  {
    name: "Full-Stack Developer (MERN / Web)",
    subject: "Full-Stack Developer Application - {{name}}",
    body: `<p>Hi {{name}},</p>
<p>I hope you are having a great week.</p>
<p>I am writing to express my strong interest in the Full-Stack Developer role at {{company}}. With hands-on experience developing end-to-end web applications, designing scalable REST APIs, and building intuitive user interfaces, I would love to bring my engineering background to your team.</p>
<p>My core tech stack includes React.js, Next.js, Node.js, Express, MongoDB, and TypeScript. I take pride in writing clean, well-tested code and shipping performant features quickly.</p>
<p>Please find my resume attached. You can also explore my live interactive projects and code on my portfolio: {{sender_portfolio}}</p>
<p>Would you have 10 minutes for a brief call next week to discuss how I could contribute to {{company}}'s engineering goals?</p>
<p>Best regards,<br>{{sender_name}}<br>{{sender_portfolio}} | {{sender_phone}}</p>`
  },
  {
    name: "Frontend Engineer (React / Next.js)",
    subject: "Frontend Engineer Application for {{company}}",
    body: `<p>Hi {{name}},</p>
<p>I've been following {{company}}'s work and really appreciate the clean user experience of your product.</p>
<p>I am an experienced Frontend Developer specializing in React.js, Next.js, TypeScript, and modern CSS/Tailwind. My focus is always on building fast, accessible, and responsive interfaces that users enjoy interacting with.</p>
<p>A few highlights of what I bring to the table:</p>
<p>• Fast, component-driven UI development with rigorous attention to detail<br>• Core Web Vitals optimization and state management best practices<br>• Seamless API integration and cross-browser responsiveness</p>
<p>My resume is attached, and you can view my live interactive projects here: {{sender_portfolio}}</p>
<p>Looking forward to hearing your thoughts!</p>
<p>Warm regards,<br>{{sender_name}}<br>{{sender_portfolio}} | {{sender_phone}}</p>`
  },
  {
    name: "Backend Engineer (Node.js / Databases / Cloud)",
    subject: "Backend Engineer Application - {{company}}",
    body: `<p>Hi {{name}},</p>
<p>I am reaching out to apply for the Backend Engineer position at {{company}}.</p>
<p>I specialize in building reliable, high-throughput backend services with Node.js, Express, MongoDB, Redis, and cloud infrastructure. I have experience designing RESTful APIs, background task queues, authentication workflows, and database schema optimizations.</p>
<p>I enjoy diving into system architecture and ensuring services stay fast and resilient under heavy traffic.</p>
<p>I would be thrilled to bring this background to {{company}}. My resume is attached for your review, and I'd welcome the chance to speak further.</p>
<p>Thanks for your time and consideration!</p>
<p>Best regards,<br>{{sender_name}}<br>{{sender_phone}}</p>`
  },
  {
    name: "Fresher / Entry-Level Software Engineer",
    subject: "Entry-Level Software Developer Application - {{name}}",
    body: `<p>Hi {{name}},</p>
<p>I hope this email finds you well.</p>
<p>I recently graduated with a strong foundation in Computer Science and full-stack software development. Having built several full-stack projects and participated actively in developer hackathons, I am eager to kickstart my career as a Junior Software Engineer at {{company}}.</p>
<p>I am very comfortable with JavaScript, TypeScript, React, Node.js, and SQL/NoSQL databases. More importantly, I am a fast learner, curious problem-solver, and excited to contribute value to your development team right from day one.</p>
<p>Please find my resume attached. I would love the opportunity to introduce myself and discuss how my enthusiasm and skillset align with your current openings.</p>
<p>Thank you very much for your time.</p>
<p>Warm regards,<br>{{sender_name}}<br>{{sender_portfolio}} | {{sender_phone}}</p>`
  },
  {
    name: "Internship Application (Software / Tech)",
    subject: "Software Engineering Intern Application - {{company}}",
    body: `<p>Hi {{name}},</p>
<p>I am writing to apply for a Software Engineering Internship at {{company}}.</p>
<p>I have built hands-on web applications using React, Node.js, and modern developer tooling. I love turning complex ideas into functional code and am eager to learn from senior engineers while contributing to real-world production systems.</p>
<p>You can check out my project repositories and live demos on my portfolio: {{sender_portfolio}}</p>
<p>My resume is attached. I would be grateful for an opportunity to interview and prove my value to your team.</p>
<p>Best regards,<br>{{sender_name}}<br>{{sender_portfolio}} | {{sender_phone}}</p>`
  },
  {
    name: "Growth Marketing & User Acquisition",
    subject: "Quick idea to scale {{company}}'s user growth",
    body: `<p>Hi {{name}},</p>
<p>I've been taking a close look at {{company}} and really admire what you're building in your space.</p>
<p>I'm a performance and growth marketer specializing in customer acquisition, organic search optimization, and automated conversion funnels. After reviewing your current digital footprint, I spotted a few low-hanging opportunities that could meaningfully lower your customer acquisition cost (CAC) and accelerate pipeline growth.</p>
<p>I'd love to share a few specific ideas with no strings attached. Would you be open to a quick 10-minute chat this Thursday or Friday?</p>
<p>Best regards,<br>{{sender_name}}<br>{{sender_phone}}</p>`
  },
  {
    name: "B2B Outreach & Lead Generation (Sales Pitch)",
    subject: "Question regarding {{company}}'s outbound workflow",
    body: `<p>Hi {{name}},</p>
<p>I noticed {{company}} is actively scaling its market presence and wanted to reach out directly.</p>
<p>We help high-growth teams build predictable outbound pipelines by automating personalized outreach, warming domain infrastructure, and generating verified decision-maker leads.</p>
<p>On average, our clients see a 3x increase in qualified discovery meetings within their first 30 days without burning domain reputation.</p>
<p>Would you be open to seeing a 2-minute overview of how this works for teams like yours?</p>
<p>Warm regards,<br>{{sender_name}}<br>{{sender_phone}}</p>`
  },
  {
    name: "Freelance / Contract Developer Pitch",
    subject: "Need extra engineering bandwidth at {{company}}?",
    body: `<p>Hi {{name}},</p>
<p>I hope you're having a productive week.</p>
<p>I am a freelance Full-Stack Engineer available for contract work, MVP builds, or helping teams clear backlog features without the overhead of full-time hiring.</p>
<p>Whether it's building interactive React/Next.js frontends, integrating third-party APIs, or setting up backend microservices, I can jump in and start shipping immediately.</p>
<p>You can review my past client work and live demos here: {{sender_portfolio}}</p>
<p>If you have any active or upcoming development projects, I'd love to connect for a quick 5-minute sync.</p>
<p>Best,<br>{{sender_name}}<br>{{sender_portfolio}} | {{sender_phone}}</p>`
  },
  {
    name: "UI/UX & Product Design Outreach",
    subject: "UI/UX & Product Design for {{company}}",
    body: `<p>Hi {{name}},</p>
<p>I came across {{company}} recently and really liked your product concept.</p>
<p>I am a Product & UI/UX Designer who focuses on clean visual aesthetics, user psychology, and intuitive design systems in Figma. I love helping teams turn complex features into delightful, effortless user journeys.</p>
<p>I put together a few quick UI enhancement concepts and case studies that might be interesting for your team: {{sender_portfolio}}</p>
<p>If you're currently looking for design collaboration, I'd love to share my portfolio and chat briefly.</p>
<p>Warm regards,<br>{{sender_name}}<br>{{sender_portfolio}} | {{sender_phone}}</p>`
  },
  {
    name: "Polite Follow-up (High Response Rate)",
    subject: "Re: Quick follow-up on my previous note",
    body: `<p>Hi {{name}},</p>
<p>I know how busy things get, so I just wanted to gently follow up on my note from last week regarding opportunities at {{company}}.</p>
<p>I would still love to connect whenever your schedule allows. If now is not the right time, no worries at all!</p>
<p>Thanks again for your time.</p>
<p>Warm regards,<br>{{sender_name}}<br>{{sender_phone}}</p>`
  }
];

export const sampleRecipient = {
  name: "Akanksha Puri",
  email: "akanksha.puri@sourcefuse.com",
  title: "Associate Director HR",
  company: "SourceFuse Technologies"
};

