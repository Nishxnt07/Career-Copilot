import OpenAI from 'openai';

const openai = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

async function chatJSON(system: string, user: string): Promise<Record<string, unknown>> {
  if (!openai) {
    return mockAIResponse(user);
  }
  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: user },
      ],
      response_format: { type: 'json_object' },
      temperature: 0.4,
    });
    const content = response.choices[0]?.message?.content || '{}';
    return JSON.parse(content);
  } catch (err) {
    console.error('OpenAI request failed, using fallback:', err);
    return mockAIResponse(user);
  }
}

function mockAIResponse(prompt: string): Record<string, unknown> {
  if (prompt.includes('ATS') || prompt.includes('resume')) {
    return {
      atsScore: 72,
      missingKeywords: ['Kubernetes', 'CI/CD', 'GraphQL', 'TypeScript'],
      foundKeywords: ['React', 'Node.js', 'MongoDB', 'AWS', 'JavaScript'],
      skills: [
        { name: 'React', present: true, importance: 'high' },
        { name: 'TypeScript', present: false, importance: 'high' },
        { name: 'AWS', present: true, importance: 'medium' },
        { name: 'Docker', present: false, importance: 'medium' },
      ],
      formattingIssues: [
        'Use standard section headings (Experience, Education, Skills)',
        'Avoid tables and graphics for ATS parsing',
        'Include measurable achievements with numbers',
      ],
      recommendations: [
        'Add TypeScript to your skills section',
        'Quantify project impact with metrics',
        'Tailor keywords to match target job descriptions',
        'Keep resume to 1-2 pages',
      ],
      summary:
        'Your resume has a solid foundation with relevant technical skills. Focus on adding missing high-priority keywords and quantifying achievements to improve ATS compatibility.',
    };
  }
  if (prompt.includes('match') || prompt.includes('job description')) {
    return {
      matchPercentage: 68,
      missingSkills: ['Kubernetes', 'Terraform', 'System Design'],
      keywordGaps: ['microservices', 'scalability', 'agile'],
      suggestedImprovements: [
        'Highlight distributed systems experience',
        'Add cloud infrastructure keywords',
        'Emphasize leadership in cross-functional teams',
      ],
      strengths: ['Full-stack development', 'React ecosystem', 'API design'],
    };
  }
  if (prompt.includes('interview')) {
    return {
      questions: [
        {
          question: 'Tell me about a challenging technical problem you solved recently.',
          category: 'behavioral',
          difficulty: 'medium',
          sampleAnswer:
            'Use STAR format: Situation, Task, Action, Result with specific metrics.',
        },
        {
          question: 'How would you design a scalable URL shortener?',
          category: 'technical',
          difficulty: 'hard',
          sampleAnswer: 'Discuss hashing, database sharding, caching, and rate limiting.',
        },
        {
          question: 'Why are you interested in this role?',
          category: 'hr',
          difficulty: 'easy',
          sampleAnswer: 'Connect your skills and career goals to the company mission.',
        },
      ],
    };
  }
  return {
    skillGaps: [
      { skill: 'System Design', priority: 'high', reason: 'Required for senior roles' },
      { skill: 'Kubernetes', priority: 'medium', reason: 'Common in DevOps-focused JDs' },
    ],
    recommendedTechnologies: ['TypeScript', 'Docker', 'Kubernetes', 'Redis'],
    learningRoadmap: [
      {
        phase: 'Foundation (4 weeks)',
        items: ['TypeScript fundamentals', 'Docker basics', 'REST API best practices'],
        duration: '4 weeks',
      },
      {
        phase: 'Advanced (8 weeks)',
        items: ['System design patterns', 'Kubernetes deployment', 'CI/CD pipelines'],
        duration: '8 weeks',
      },
    ],
    careerRecommendations: [
      'Target full-stack or backend engineer roles',
      'Build 2 portfolio projects demonstrating scale',
      'Contribute to open source in your stack',
    ],
    targetRoles: ['Full Stack Engineer', 'Backend Developer', 'Software Engineer II'],
    summary: 'Strong foundation in web development. Prioritize system design and cloud skills for senior positions.',
  };
}

export async function analyzeResumeATS(resumeText: string, jobDescription?: string) {
  const system = `You are an expert ATS resume analyzer. Return JSON with: atsScore (0-100), missingKeywords (array), foundKeywords (array), skills (array of {name, present, importance: high|medium|low}), formattingIssues (array), recommendations (array), summary (string).`;
  const user = `Analyze this resume for ATS compatibility:\n\n${resumeText.slice(0, 12000)}${jobDescription ? `\n\nJob Description:\n${jobDescription.slice(0, 6000)}` : ''}`;
  return chatJSON(system, user);
}

export async function matchResumeToJD(resumeText: string, jobDescription: string) {
  const system = `You are a career matching expert. Return JSON with: matchPercentage (0-100), missingSkills (array), keywordGaps (array), suggestedImprovements (array), strengths (array).`;
  const user = `Compare resume to job description:\n\nRESUME:\n${resumeText.slice(0, 10000)}\n\nJOB:\n${jobDescription.slice(0, 8000)}`;
  return chatJSON(system, user);
}

export async function generateInterviewQuestions(
  role: string,
  jobDescription: string,
  categories: string[],
  difficulty: string,
  count: number
) {
  const system = `Generate interview questions. Return JSON with questions array: each {question, category: technical|behavioral|hr, difficulty: easy|medium|hard, sampleAnswer}.`;
  const user = `Role: ${role}\nJD: ${jobDescription.slice(0, 5000)}\nCategories: ${categories.join(', ')}\nDifficulty: ${difficulty}\nCount: ${count}`;
  return chatJSON(system, user);
}

export async function generateAnswerFeedback(question: string, userAnswer: string) {
  const system = `You are an interview coach. Return JSON with: feedback (string), score (0-100), improvements (array of strings).`;
  const user = `Question: ${question}\nAnswer: ${userAnswer}`;
  return chatJSON(system, user);
}

export async function generateCareerInsights(resumeText: string, targetRole?: string) {
  const system = `You are a career advisor. Return JSON with: skillGaps ([{skill, priority, reason}]), recommendedTechnologies (array), learningRoadmap ([{phase, items, duration}]), careerRecommendations (array), targetRoles (array), summary (string).`;
  const user = `Resume:\n${resumeText.slice(0, 12000)}\nTarget role: ${targetRole || 'Software Engineer'}`;
  return chatJSON(system, user);
}
