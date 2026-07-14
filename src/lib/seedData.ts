import type { BlogPost, Category, UserProfile } from '@/types';

export const seedCategories: Category[] = [
  { id: 'cat-1', name: 'Technology', slug: 'technology', description: 'The latest in tech, programming, and software engineering.', color: '#3b82f6', icon: 'Code2', postsCount: 0 },
  { id: 'cat-2', name: 'Design', slug: 'design', description: 'UI/UX, product design, and creative inspiration.', color: '#ec4899', icon: 'Palette', postsCount: 0 },
  { id: 'cat-3', name: 'Productivity', slug: 'productivity', description: 'Tips, tools, and systems to do your best work.', color: '#10b981', icon: 'Zap', postsCount: 0 },
  { id: 'cat-4', name: 'Business', slug: 'business', description: 'Startups, entrepreneurship, and career growth.', color: '#f59e0b', icon: 'Briefcase', postsCount: 0 },
  { id: 'cat-5', name: 'Lifestyle', slug: 'lifestyle', description: 'Wellness, personal growth, and living well.', color: '#8b5cf6', icon: 'Heart', postsCount: 0 },
  { id: 'cat-6', name: 'AI & ML', slug: 'ai-ml', description: 'Artificial intelligence, machine learning, and the future.', color: '#06b6d4', icon: 'BrainCircuit', postsCount: 0 },
  { id: 'cat-7', name: 'Web Dev', slug: 'web-dev', description: 'Frontend, backend, and everything in between.', color: '#f97316', icon: 'Globe', postsCount: 0 },
  { id: 'cat-8', name: 'Culture', slug: 'culture', description: 'Ideas, society, and the human experience.', color: '#ef4444', icon: 'Users', postsCount: 0 },
];

export const seedAuthors: UserProfile[] = [
  {
    uid: 'author-1',
    email: 'sarah.chen@example.com',
    displayName: 'Sarah Chen',
    bio: 'Senior software engineer and technical writer. Passionate about building scalable systems and sharing knowledge with the developer community.',
    photoURL: 'https://images.pexels.com/photos/415829/pexels-photo-415829.jpeg?auto=compress&cs=tinysrgb&w=200&h=200&fit=crop',
    role: 'author',
    socialLinks: { twitter: 'sarahchen', github: 'sarahchen', website: 'sarahchen.dev' },
    followersCount: 12400,
    joinedAt: Date.now() - 1000 * 60 * 60 * 24 * 365 * 3,
    preferences: { emailNotifications: true, pushNotifications: true, newsletter: true },
  },
  {
    uid: 'author-2',
    email: 'marcus.johnson@example.com',
    displayName: 'Marcus Johnson',
    bio: 'Product designer turned entrepreneur. I write about design systems, user psychology, and building products people love.',
    photoURL: 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=200&h=200&fit=crop',
    role: 'author',
    socialLinks: { twitter: 'marcusj', linkedin: 'marcusjohnson', website: 'marcusjohnson.com' },
    followersCount: 8900,
    joinedAt: Date.now() - 1000 * 60 * 60 * 24 * 365 * 2,
    preferences: { emailNotifications: true, pushNotifications: false, newsletter: true },
  },
  {
    uid: 'author-3',
    email: 'aria.patel@example.com',
    displayName: 'Aria Patel',
    bio: 'AI researcher and ML engineer. Exploring the intersection of artificial intelligence and human creativity.',
    photoURL: 'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=200&h=200&fit=crop',
    role: 'author',
    socialLinks: { twitter: 'ariapatel', github: 'ariapatel' },
    followersCount: 15600,
    joinedAt: Date.now() - 1000 * 60 * 60 * 24 * 365 * 4,
    preferences: { emailNotifications: true, pushNotifications: true, newsletter: false },
  },
  {
    uid: 'author-4',
    email: 'leo.martinez@example.com',
    displayName: 'Leo Martinez',
    bio: 'Full-stack developer and open-source contributor. I build tools that make developers more productive.',
    photoURL: 'https://images.pexels.com/photos/614810/pexels-photo-614810.jpeg?auto=compress&cs=tinysrgb&w=200&h=200&fit=crop',
    role: 'author',
    socialLinks: { github: 'leomartinez', website: 'leomartinez.io' },
    followersCount: 6200,
    joinedAt: Date.now() - 1000 * 60 * 60 * 24 * 365,
    preferences: { emailNotifications: false, pushNotifications: true, newsletter: true },
  },
];

const sampleContent1 = `# The Art of Building Scalable React Applications

When you start building React applications, everything feels simple. Components are small, state is local, and the data flows in one direction. But as your application grows, you start hitting walls — performance bottlenecks, complex state management, and components that are hard to maintain.

After years of building production React applications, I've learned that scalability isn't about using the right library. It's about **architectural decisions** you make early on.

## Start with a Clear Folder Structure

Your folder structure tells a story. It should communicate *what* your application does, not *how* it's implemented technically.

\`\`\`bash
src/
  features/
    auth/
      components/
      hooks/
      api.ts
    blog/
      components/
      hooks/
      api.ts
  shared/
    components/
    hooks/
    utils/
\`\`\`

This feature-based organization keeps related code together. When you need to change how authentication works, you know exactly where to look.

## State Management: Less Is More

The biggest mistake I see teams make is reaching for global state management too early. Not every piece of state needs to be global.

> The best state management is the one you don't need.

Before adding Redux or Zustand, ask yourself: *Does this state need to be shared across distant components?* If the answer is no, keep it local.

## Performance Is a Feature

Performance isn't something you add at the end. It's something you design for from the start.

- Use \`React.memo\` for expensive components
- Split your routes with \`React.lazy\`
- Virtualize long lists
- Optimize your images

## Conclusion

Scalable React applications aren't built with magic. They're built with intentional decisions about structure, state, and performance. Start simple, but design for growth.`;

const sampleContent2 = `# Designing for Calm: The Case Against Attention-Grabbing UIs

We've built an internet that competes for attention. Every notification, badge, and animation fights for our focus. But what if we designed for *calm* instead?

## The Attention Economy Is Broken

The metrics we optimize for — engagement, time on site, clicks — reward interfaces that hijack our attention. But users are tired. They're exhausted by apps that demand their focus at every moment.

## Principles of Calm Design

### 1. Respect the User's Attention
Don't show a notification unless it's genuinely important. Don't auto-play videos. Don't animate everything just because you can.

### 2. Information Over Hype
Clear typography and good information hierarchy will always beat flashy animations. Users come to your app to *do something*, not to be entertained by transitions.

### 3. Silence Is a Feature
Sometimes the best UI is no UI. When a task is complete, don't celebrate with confetti — just let the user move on.

## The Business Case

You might worry that calm design means lower engagement. In my experience, it's the opposite. Users who feel respected return more often. They trust your product. They recommend it to others.

> Calm design builds loyalty. Attention-grabbing design builds resentment.

## Getting Started

Audit your product today. Find the three loudest elements on your most-used screen. Remove one. See what happens.`;

const sampleContent3 = `# Why I Stopped Using Complex State Management Libraries

I used to reach for Redux on every new project. It felt professional — like I was doing things "the right way." But over time, I noticed something: most of my Redux stores were just complex wrappers around \`fetch\` calls.

## The Boilerplate Problem

A typical Redux flow for loading data looks like this:

1. Define an action type
2. Create an action creator
3. Write a thunk
4. Add a reducer case
5. Connect the component
6. Map state to props

That's six steps to load a list of blog posts. With React Query, it's one:

\`\`\`typescript
const { data, isLoading } = useQuery(['posts'], fetchPosts);
\`\`\`

## Server State vs. Client State

The key insight is recognizing that most "state" in modern apps is actually *server state* — data that lives on the server and needs to be fetched, cached, and synchronized.

Tools like React Query, SWR, and RTK Query are purpose-built for this. They handle caching, deduplication, and background updates automatically.

## When You Do Need Global State

Client state — UI state that's truly local to the user's session — still exists. Things like:
- Dark mode toggle
- Sidebar open/closed
- Selected filter

For these, React's built-in \`useState\` and \`useContext\` are usually enough.

## The Lesson

Don't add complexity until you feel the pain of its absence. Start with the simplest solution that works. You can always add a library later — but you can't easily remove one once it's woven through your codebase.`;

const sampleContent4 = `# Understanding TypeScript Generics: A Practical Guide

Generics are one of TypeScript's most powerful features, but they're also one of the most misunderstood. Let's break them down with practical examples.

## What Are Generics?

Generics are *type variables*. They let you write code that works with multiple types while keeping full type safety.

\`\`\`typescript
function first<T>(arr: T[]): T | undefined {
  return arr[0];
}

const num = first([1, 2, 3]);        // type: number
const str = first(['a', 'b', 'c']);  // type: string
\`\`\`

## The \`extends\` Constraint

You can constrain generics to only accept types that meet certain conditions:

\`\`\`typescript
function getProperty<T, K extends keyof T>(obj: T, key: K): T[K] {
  return obj[key];
}
\`\`\`

This ensures the key actually exists on the object — at compile time.

## Generic Inference

TypeScript is smart. Most of the time, you don't need to specify the generic type — it's inferred from the arguments.

## When to Use Generics

Use generics when:
- You're writing utility functions that work with any type
- You're building reusable components
- You're creating data-fetching hooks

Don't use generics when a simple type annotation would do. Overusing generics makes code harder to read, not easier.

## Conclusion

Generics aren't scary. They're just type variables. Start simple, add constraints when you need them, and let TypeScript do the inference work for you.`;

const sampleContent5 = `# The Future of AI-Assisted Development

AI coding assistants have gone from novelty to necessity in just two years. But we're still in the early days. Here's where I think this is heading.

## Where We Are Today

Current AI assistants excel at:
- Boilerplate generation
- Test writing
- Code explanation
- Simple refactors

They struggle with:
- Large architectural decisions
- Cross-file refactoring
- Understanding business context

## The Next Frontier: Context-Aware Assistants

The next generation of AI tools will understand your *entire codebase*, not just the file you have open. They'll know your conventions, your patterns, and your business logic.

## What This Means for Developers

Some worry AI will replace developers. I don't think so. But it will *change* what it means to be a developer.

> The developers who thrive won't be the ones who write the most code. They'll be the ones who direct AI to write the right code.

Skills that will matter more:
- System design
- Code review
- Spec writing
- Understanding user needs

Skills that will matter less:
- Memorizing syntax
- Writing boilerplate
- Manual debugging of simple issues

## Embracing the Change

The best thing you can do right now is experiment. Use AI assistants daily. Learn their strengths and weaknesses. Figure out where they help you and where they get in the way.

The future is human-AI collaboration. Get comfortable with it now.`;

const now = Date.now();
const day = 1000 * 60 * 60 * 24;

export const seedPosts: BlogPost[] = [
  {
    id: 'post-1',
    title: 'The Art of Building Scalable React Applications',
    subtitle: 'Architectural decisions that pay off as your codebase grows',
    content: sampleContent1,
    coverImage: 'https://images.pexels.com/photos/11035471/pexels-photo-11035471.jpeg?auto=compress&cs=tinysrgb&w=1200',
    authorId: 'author-1',
    authorName: 'Sarah Chen',
    authorAvatar: 'https://images.pexels.com/photos/415829/pexels-photo-415829.jpeg?auto=compress&cs=tinysrgb&w=200&h=200&fit=crop',
    category: 'Web Dev',
    tags: ['React', 'Architecture', 'Performance', 'TypeScript'],
    status: 'published',
    likesCount: 1240,
    commentsCount: 48,
    viewsCount: 18400,
    readTime: 7,
    featured: true,
    trending: true,
    createdAt: now - day * 2,
    updatedAt: now - day * 2,
    publishedAt: now - day * 2,
  },
  {
    id: 'post-2',
    title: 'Designing for Calm: The Case Against Attention-Grabbing UIs',
    subtitle: 'Why the best interfaces respect your attention, not fight for it',
    content: sampleContent2,
    coverImage: 'https://images.pexels.com/photos/1964451/pexels-photo-1964451.jpeg?auto=compress&cs=tinysrgb&w=1200',
    authorId: 'author-2',
    authorName: 'Marcus Johnson',
    authorAvatar: 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=200&h=200&fit=crop',
    category: 'Design',
    tags: ['UX', 'Design Systems', 'Product Design'],
    status: 'published',
    likesCount: 890,
    commentsCount: 32,
    viewsCount: 12100,
    readTime: 5,
    featured: true,
    trending: true,
    createdAt: now - day * 4,
    updatedAt: now - day * 4,
    publishedAt: now - day * 4,
  },
  {
    id: 'post-3',
    title: 'Why I Stopped Using Complex State Management Libraries',
    subtitle: 'A pragmatic approach to state in modern React apps',
    content: sampleContent3,
    coverImage: 'https://images.pexels.com/photos/1181271/pexels-photo-1181271.jpeg?auto=compress&cs=tinysrgb&w=1200',
    authorId: 'author-4',
    authorName: 'Leo Martinez',
    authorAvatar: 'https://images.pexels.com/photos/614810/pexels-photo-614810.jpeg?auto=compress&cs=tinysrgb&w=200&h=200&fit=crop',
    category: 'Web Dev',
    tags: ['React', 'State Management', 'React Query'],
    status: 'published',
    likesCount: 670,
    commentsCount: 24,
    viewsCount: 8900,
    readTime: 6,
    featured: false,
    trending: true,
    createdAt: now - day * 6,
    updatedAt: now - day * 6,
    publishedAt: now - day * 6,
  },
  {
    id: 'post-4',
    title: 'Understanding TypeScript Generics: A Practical Guide',
    subtitle: 'From basic type variables to advanced constraints',
    content: sampleContent4,
    coverImage: 'https://images.pexels.com/photos/270557/pexels-photo-270557.jpeg?auto=compress&cs=tinysrgb&w=1200',
    authorId: 'author-1',
    authorName: 'Sarah Chen',
    authorAvatar: 'https://images.pexels.com/photos/415829/pexels-photo-415829.jpeg?auto=compress&cs=tinysrgb&w=200&h=200&fit=crop',
    category: 'Technology',
    tags: ['TypeScript', 'JavaScript', 'Types'],
    status: 'published',
    likesCount: 540,
    commentsCount: 18,
    viewsCount: 7600,
    readTime: 8,
    featured: false,
    trending: false,
    createdAt: now - day * 8,
    updatedAt: now - day * 8,
    publishedAt: now - day * 8,
  },
  {
    id: 'post-5',
    title: 'The Future of AI-Assisted Development',
    subtitle: 'How AI is changing what it means to be a developer',
    content: sampleContent5,
    coverImage: 'https://images.pexels.com/photos/1807344/pexels-photo-1807344.jpeg?auto=compress&cs=tinysrgb&w=1200',
    authorId: 'author-3',
    authorName: 'Aria Patel',
    authorAvatar: 'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=200&h=200&fit=crop',
    category: 'AI & ML',
    tags: ['AI', 'Developer Tools', 'Future'],
    status: 'published',
    likesCount: 2100,
    commentsCount: 89,
    viewsCount: 32100,
    readTime: 6,
    featured: true,
    trending: true,
    createdAt: now - day * 1,
    updatedAt: now - day * 1,
    publishedAt: now - day * 1,
  },
  {
    id: 'post-6',
    title: 'Building a Design System from Scratch',
    subtitle: 'Lessons from creating a component library used by 50+ engineers',
    content: '# Building a Design System from Scratch\n\nA design system is more than a component library. It\'s a shared language between designers and developers.\n\n## Start with Tokens\n\nDesign tokens are the atoms of your system. Colors, spacing, typography — these should be variables, not hardcoded values.\n\n## Document Everything\n\nA component without documentation is a component nobody uses. Every component should have examples, prop tables, and usage guidelines.\n\n## Versioning Matters\n\nUse semantic versioning. Your design system is a dependency, and breaking changes should be communicated clearly.',
    coverImage: 'https://images.pexels.com/photos/3243/pen-red-pencil-designer.jpg?auto=compress&cs=tinysrgb&w=1200',
    authorId: 'author-2',
    authorName: 'Marcus Johnson',
    authorAvatar: 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=200&h=200&fit=crop',
    category: 'Design',
    tags: ['Design Systems', 'Components', 'Figma'],
    status: 'published',
    likesCount: 430,
    commentsCount: 12,
    viewsCount: 5400,
    readTime: 5,
    featured: false,
    trending: false,
    createdAt: now - day * 10,
    updatedAt: now - day * 10,
    publishedAt: now - day * 10,
  },
  {
    id: 'post-7',
    title: 'The Productivity Myth: Why More Tools Won\'t Help',
    subtitle: 'The real secret to getting things done isn\'t another app',
    content: '# The Productivity Myth\n\nWe\'re obsessed with productivity tools. New apps, new systems, new frameworks. But here\'s the truth: **no tool will fix a broken workflow**.\n\n## The Tool Trap\n\nEvery new tool adds friction. You have to learn it, configure it, and maintain it. That\'s time taken away from actual work.\n\n## What Actually Works\n\n1. Pick one system and stick with it for 90 days\n2. Review your work weekly\n3. Say no to things that don\'t matter\n4. Protect deep work time\n\n## The Real Secret\n\nProductivity isn\'t about doing more. It\'s about doing what matters.',
    coverImage: 'https://images.pexels.com/photos/7376/startup-photos.jpg?auto=compress&cs=tinysrgb&w=1200',
    authorId: 'author-4',
    authorName: 'Leo Martinez',
    authorAvatar: 'https://images.pexels.com/photos/614810/pexels-photo-614810.jpeg?auto=compress&cs=tinysrgb&w=200&h=200&fit=crop',
    category: 'Productivity',
    tags: ['Productivity', 'Workflow', 'Habits'],
    status: 'published',
    likesCount: 320,
    commentsCount: 15,
    viewsCount: 4100,
    readTime: 4,
    featured: false,
    trending: false,
    createdAt: now - day * 12,
    updatedAt: now - day * 12,
    publishedAt: now - day * 12,
  },
  {
    id: 'post-8',
    title: 'Machine Learning for Frontend Developers',
    subtitle: 'You don\'t need a PhD to add ML to your web apps',
    content: '# Machine Learning for Frontend Developers\n\nMachine learning isn\'t just for data scientists. With tools like TensorFlow.js and ONNX Runtime Web, you can run ML models directly in the browser.\n\n## Why Browser-Based ML?\n\n- No server costs\n- Privacy-friendly\n- Works offline\n- Low latency\n\n## Getting Started\n\nStart with a pre-trained model. You don\'t need to train your own — there are thousands of ready-to-use models for image classification, text generation, and more.\n\n## The Future\n\nAs WebGPU becomes mainstream, browser-based ML will get dramatically faster. The web is becoming a first-class platform for AI.',
    coverImage: 'https://images.pexels.com/photos/1036936/pexels-photo-1036936.jpeg?auto=compress&cs=tinysrgb&w=1200',
    authorId: 'author-3',
    authorName: 'Aria Patel',
    authorAvatar: 'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=200&h=200&fit=crop',
    category: 'AI & ML',
    tags: ['Machine Learning', 'TensorFlow.js', 'JavaScript'],
    status: 'published',
    likesCount: 890,
    commentsCount: 27,
    viewsCount: 11200,
    readTime: 6,
    featured: false,
    trending: true,
    createdAt: now - day * 3,
    updatedAt: now - day * 3,
    publishedAt: now - day * 3,
  },
  {
    id: 'post-9',
    title: 'The Psychology of Good UX',
    subtitle: 'How understanding the brain makes you a better designer',
    content: '# The Psychology of Good UX\n\nEvery design decision is a psychology decision. The way users perceive, process, and act on information is governed by cognitive principles.\n\n## Hick\'s Law\n\nThe time it takes to make a decision increases with the number of choices. **Fewer options = faster decisions.**\n\n## Miller\'s Law\n\nThe average person can hold 7±2 items in working memory. Group information into chunks.\n\n## Jakob\'s Law\n\nUsers spend most of their time on other sites. They expect yours to work the same way as the sites they already know.\n\n## Designing with Psychology\n\nDon\'t fight human nature. Design *with* it.',
    coverImage: 'https://images.pexels.com/photos/3184292/pexels-photo-3184292.jpeg?auto=compress&cs=tinysrgb&w=1200',
    authorId: 'author-2',
    authorName: 'Marcus Johnson',
    authorAvatar: 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=200&h=200&fit=crop',
    category: 'Design',
    tags: ['UX', 'Psychology', 'Design'],
    status: 'published',
    likesCount: 560,
    commentsCount: 21,
    viewsCount: 7800,
    readTime: 5,
    featured: false,
    trending: false,
    createdAt: now - day * 14,
    updatedAt: now - day * 14,
    publishedAt: now - day * 14,
  },
  {
    id: 'post-10',
    title: 'From Side Project to SaaS: A Real Story',
    subtitle: 'How I turned a weekend project into a profitable business',
    content: '# From Side Project to SaaS\n\nIt started as a tool I built for myself. Three years later, it\'s a SaaS with paying customers. Here\'s what I learned.\n\n## Build for Yourself\n\nThe best products solve problems you *actually have*. I needed the tool, so I built it. Others needed it too.\n\n## Launch Before You\'re Ready\n\nMy first version was embarrassing. But it worked. I launched it and got my first 10 users in a week.\n\n## Talk to Your Users\n\nEvery week, I talked to at least one user. Not surveys — actual conversations. This shaped every feature I built.\n\n## Charge Money Early\n\nFree users give you compliments. Paying users give you the truth. Charge as soon as you can deliver value.\n\n## The Hard Parts\n\nIt\'s not all exciting. There are months where nothing grows. The key is to keep going.',
    coverImage: 'https://images.pexels.com/photos/3184339/pexels-photo-3184339.jpeg?auto=compress&cs=tinysrgb&w=1200',
    authorId: 'author-4',
    authorName: 'Leo Martinez',
    authorAvatar: 'https://images.pexels.com/photos/614810/pexels-photo-614810.jpeg?auto=compress&cs=tinysrgb&w=200&h=200&fit=crop',
    category: 'Business',
    tags: ['SaaS', 'Startups', 'Entrepreneurship'],
    status: 'published',
    likesCount: 1100,
    commentsCount: 56,
    viewsCount: 15600,
    readTime: 7,
    featured: true,
    trending: false,
    createdAt: now - day * 5,
    updatedAt: now - day * 5,
    publishedAt: now - day * 5,
  },
  {
    id: 'post-11',
    title: 'CSS Container Queries: The Responsive Design Revolution',
    subtitle: 'Media queries are so 2019. Here\'s what comes next.',
    content: '# CSS Container Queries\n\nFor over a decade, responsive design meant one thing: media queries. But media queries query the *viewport*, not the component. Container queries change that.\n\n## The Problem\n\nA card component might appear in a sidebar (narrow) or a main content area (wide). With media queries, you can\'t style it differently based on where it\'s placed.\n\n## The Solution\n\n\`\`\`css\n.card-container {\n  container-type: inline-size;\n}\n\n@container (min-width: 400px) {\n  .card { flex-direction: row; }\n}\n\`\`\`\n\nNow your components are truly reusable. They respond to their *container*, not the viewport.\n\n## Browser Support\n\nContainer queries are supported in all modern browsers. Start using them today.',
    coverImage: 'https://images.pexels.com/photos/577585/pexels-photo-577585.jpeg?auto=compress&cs=tinysrgb&w=1200',
    authorId: 'author-1',
    authorName: 'Sarah Chen',
    authorAvatar: 'https://images.pexels.com/photos/415829/pexels-photo-415829.jpeg?auto=compress&cs=tinysrgb&w=200&h=200&fit=crop',
    category: 'Web Dev',
    tags: ['CSS', 'Responsive Design', 'Frontend'],
    status: 'published',
    likesCount: 450,
    commentsCount: 14,
    viewsCount: 6200,
    readTime: 4,
    featured: false,
    trending: false,
    createdAt: now - day * 16,
    updatedAt: now - day * 16,
    publishedAt: now - day * 16,
  },
  {
    id: 'post-12',
    title: 'The Quiet Power of Boring Technology',
    subtitle: 'Why choosing proven tools over shiny new ones is a competitive advantage',
    content: '# The Quiet Power of Boring Technology\n\nWe\'re drawn to new technologies. They\'re exciting, they\'re interesting, and they look great on a resume. But there\'s power in choosing *boring* technology.\n\n## The Boring Advantage\n\nBoring technology is:\n- Well-documented\n- Battle-tested\n- Easy to hire for\n- Predictable\n\n## When to Choose New\n\nNew technology makes sense when:\n1. It solves a problem your current stack can\'t\n2. The team has the expertise to manage it\n3. The risk of failure is acceptable\n\n## When to Choose Boring\n\nMost of the time. For infrastructure, databases, and core systems, boring is better.\n\n> Use boring technology for the parts you can\'t afford to have fail. Use exciting technology for the parts that give you a competitive edge.\n\n## The SaaS Playbook\n\nLook at successful SaaS companies. Most run on PostgreSQL, Redis, and React. Not the latest database or framework. They choose reliability over novelty.',
    coverImage: 'https://images.pexels.com/photos/259017/pexels-photo-259017.jpeg?auto=compress&cs=tinysrgb&w=1200',
    authorId: 'author-3',
    authorName: 'Aria Patel',
    authorAvatar: 'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=200&h=200&fit=crop',
    category: 'Technology',
    tags: ['Architecture', 'Engineering', 'Best Practices'],
    status: 'published',
    likesCount: 780,
    commentsCount: 34,
    viewsCount: 9800,
    readTime: 6,
    featured: false,
    trending: false,
    createdAt: now - day * 18,
    updatedAt: now - day * 18,
    publishedAt: now - day * 18,
  },
];
