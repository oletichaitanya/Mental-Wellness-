// Enhanced human-like AI chatbot for mental wellness
// Context-aware, empathetic responses that adapt to the person's needs

interface ConversationContext {
  topics: string[];
  sentiment: 'positive' | 'negative' | 'neutral';
  urgency: 'low' | 'medium' | 'high' | 'crisis';
  userName?: string;
  previousConcerns: string[];
}

interface ResponsePattern {
  patterns: RegExp[];
  intent: string;
  responses: (context: ConversationContext, userMessage: string) => string[];
  followUps?: (context: ConversationContext) => string[];
}

// Analyze conversation context from message history
export function analyzeContext(userMessage: string, previousMessages?: any[]): ConversationContext {
  const message = userMessage.toLowerCase();
  const context: ConversationContext = {
    topics: [],
    sentiment: 'neutral',
    urgency: 'low',
    previousConcerns: [],
  };

  // Detect topics
  if (/stress|overwhelm|pressure|burden/.test(message)) context.topics.push('stress');
  if (/anxi(ous|ety)|worry|panic|nervous/.test(message)) context.topics.push('anxiety');
  if (/depress|sad|hopeless|empty/.test(message)) context.topics.push('depression');
  if (/lonely|alone|isolat|no friends/.test(message)) context.topics.push('loneliness');
  if (/exam|test|grade|study|class|academic/.test(message)) context.topics.push('academics');
  if (/sleep|tired|insomnia|exhaust/.test(message)) context.topics.push('sleep');
  if (/home|family|miss/.test(message)) context.topics.push('homesickness');
  if (/relationship|boyfriend|girlfriend|dating|breakup/.test(message)) context.topics.push('relationships');

  // Detect sentiment
  if (/happy|good|great|better|excited|glad/.test(message)) {
    context.sentiment = 'positive';
  } else if (/bad|terrible|awful|worst|hate|miserable/.test(message)) {
    context.sentiment = 'negative';
  }

  // Detect urgency
  if (/crisis|emergency|suicid|hurt myself|can't take it/.test(message)) {
    context.urgency = 'crisis';
  } else if (/really struggling|can't cope|falling apart|breakdown/.test(message)) {
    context.urgency = 'high';
  } else if (/struggling|difficult|hard time|tough/.test(message)) {
    context.urgency = 'medium';
  }

  // Extract name if mentioned
  const nameMatch = message.match(/(?:my name is|i'm|i am|call me) ([a-z]+)/i);
  if (nameMatch) context.userName = nameMatch[1];

  return context;
}

const responsePatterns: ResponsePattern[] = [
  // Greetings - More natural and warm
  {
    patterns: [/^(hi|hello|hey|good morning|good afternoon|good evening)/i],
    intent: 'greeting',
    responses: (context, message) => {
      const time = new Date().getHours();
      const timeGreeting = time < 12 ? "Good morning" : time < 18 ? "Good afternoon" : "Good evening";
      
      return [
        `${timeGreeting}! I'm really glad you're here. How are you feeling today? 😊`,
        `Hey there! Thanks for reaching out. What's been on your mind lately?`,
        `Hi! It takes courage to start a conversation, and I'm here for you. How's your day going?`,
        `Hello! I'm here to listen without judgment. What would help you most right now - just talking, or would you like some practical suggestions?`,
      ];
    },
  },

  // Stress & Overwhelm - More empathetic and actionable
  {
    patterns: [
      /stress(ed|ful)?|overwhelm(ed|ing)?|too much|can'?t handle/i,
      /drowning|buried|swamped|crushing/i,
    ],
    intent: 'stress',
    responses: (context, message) => {
      const hasMultipleTopics = context.topics.length > 2;
      const intensity = /really|so|very|extremely/.test(message) ? 'intense' : 'moderate';
      
      if (intensity === 'intense') {
        return [
          `I can hear how overwhelmed you're feeling right now, and I want you to know - that feeling is valid, but it's not permanent. When stress feels this intense, our brain goes into survival mode and everything feels urgent. Let's pause for a second: what's the ONE thing causing you the most distress right now?`,
          `Wow, it sounds like you're carrying a really heavy load. That exhaustion you're feeling? That's your mind and body telling you they need support. You don't have to figure everything out right now. Can you tell me what's weighing most heavily on you?`,
          `I hear you, and I'm here with you. When we're this stressed, everything can feel like it's crashing down at once. But here's the truth: you don't have to fix it all today. What's one specific thing that if we could ease it, would give you some breathing room?`,
        ];
      }
      
      return [
        `That sounds really challenging. Stress has this way of making everything feel harder than it is. ${hasMultipleTopics ? "It seems like you're juggling multiple things -" : "I'm curious -"} what's taking up most of your mental energy right now?`,
        `I get it - when stress builds up, it can feel like you're constantly on edge. You're not alone in feeling this way. What's been your biggest stressor this week?`,
        `Feeling overwhelmed is your mind's way of saying "this is a lot to handle." And you know what? You're right - it IS a lot. But let's work through this together. What would make the biggest difference for you right now?`,
      ];
    },
    followUps: (context) => {
      const tips = [
        `Here's something that might help: Try the "brain dump" technique. Grab a piece of paper and write down EVERYTHING on your mind for 5 minutes straight - no organizing, just get it all out. Then look at it and circle just the top 3 priorities. Everything else can wait.`,
        `Quick stress-buster that actually works: Put both feet flat on the floor, take a deep breath in through your nose for 4 counts, hold for 4, breathe out through your mouth for 6. Do this 3 times. That longer exhale activates your parasympathetic nervous system - your body's natural "calm down" system.`,
        `Remember: Stress often makes us think everything is urgent. But here's a question that helps: "Will this matter in 5 years?" If not, it doesn't deserve to steal your peace today.`,
        `Pro tip from someone who gets it: Break your day into 2-hour chunks and tackle ONE thing at a time. Multitasking actually increases stress. Your brain works better with focus.`,
      ];
      return [tips[Math.floor(Math.random() * tips.length)]];
    },
  },

  // Anxiety - More understanding and grounding
  {
    patterns: [
      /anxi(ous|ety)|worry|worried|nervous|panic/i,
      /scared|fear|afraid|terrified/i,
      /heart racing|can'?t breathe|shaking/i,
    ],
    intent: 'anxiety',
    responses: (context, message) => {
      const hasPanicSymptoms = /heart|breathe|chest|shaking/.test(message);
      const isAboutFuture = /what if|going to happen|might/.test(message);
      
      if (hasPanicSymptoms) {
        return [
          `I hear you, and what you're experiencing sounds really scary. First, let's get you grounded: You're safe right now. Can you feel your feet on the floor? Notice 3 things you can see around you. The physical symptoms you're feeling - racing heart, trouble breathing - they're uncomfortable but not dangerous. They will pass.`,
          `Those physical symptoms of anxiety can be terrifying, I know. But here's what's happening: your body's alarm system (fight-or-flight) got triggered even though there's no real danger. Let's calm it down together: Put one hand on your chest and one on your belly. Breathe slowly and deeply so your belly hand moves more than your chest hand. This tells your nervous system "we're okay."`,
        ];
      }
      
      if (isAboutFuture) {
        return [
          `I notice you're caught in "what if" thinking - anxiety's favorite game. It pulls us into an imaginary future and makes us suffer for things that haven't happened and probably never will. Let's bring you back to right now: What's actually happening in this moment? Not what might happen - what IS happening?`,
          `Anxiety loves to tell us stories about terrible futures. But here's the thing: those stories are fiction, not fortune-telling. When you notice yourself spiraling into "what ifs," try asking "what IS?" What's real and true right now? Not predictions - facts.`,
        ];
      }
      
      return [
        `Anxiety can feel like your mind is stuck in overdrive, always preparing for the worst. That must be exhausting. What specifically has your anxiety been fixating on?`,
        `I understand. Anxiety doesn't just live in your thoughts - it shows up in your body too. Have you noticed where you feel it physically? Sometimes naming it helps us manage it.`,
        `You know what's tough about anxiety? It makes uncertain things feel dangerous. And college is FULL of uncertainty. What situation is triggering these anxious feelings?`,
        `Anxiety is like a smoke alarm that goes off when you're just making toast - overreacting to normal situations. It's trying to protect you, but it's making life harder. What's setting off your alarm?`,
      ];
    },
    followUps: (context) => [
      `Try this grounding technique right now: 5-4-3-2-1. Name 5 things you can see, 4 things you can touch, 3 things you can hear, 2 things you can smell, and 1 thing you can taste. This brings your mind out of the anxious future and into the present.`,
      `Anxiety hack: Write down your worry, then write "What if everything works out fine?" Anxiety only shows us worst-case scenarios. Balance it by considering best-case scenarios too.`,
      `Here's something that helps: Schedule "worry time" - set aside 15 minutes a day to worry about everything. When anxiety pops up outside that time, tell yourself "I'll think about this during worry time." Sounds weird, but it works!`,
    ],
  },

  // Depression - More compassionate and hopeful
  {
    patterns: [
      /depress(ed|ion)?|sad|down|low|empty|hopeless|numb/i,
      /nothing matters|don'?t care|no point|give up/i,
      /worthless|useless|failure|burden/i,
    ],
    intent: 'depression',
    responses: (context, message) => {
      const hasSelfCriticism = /worthless|useless|failure|stupid|hate myself/.test(message);
      const duration = /weeks|months|long time|always/.test(message);
      
      if (hasSelfCriticism) {
        return [
          `The way you're talking about yourself breaks my heart, because I know depression is feeding you lies. Depression is really good at making us believe cruel things about ourselves that simply aren't true. What you're feeling is real, but what depression is telling you about who you are - that's not real. Can you tell me what triggered these thoughts?`,
          `I hear so much pain in what you're saying. Depression has this awful way of turning our inner voice into a bully. But that harsh voice? That's the depression talking, not the truth. You reached out today - that takes strength, not weakness. What's been the hardest part of feeling this way?`,
        ];
      }
      
      if (duration) {
        return [
          `It sounds like you've been carrying this weight for a while now. That's really hard, and I'm sorry you're going through this. Living with depression for an extended time can make it feel like things will never change - but they can. Have you been able to talk to anyone about this, like a counselor or therapist?`,
          `When depression lasts this long, it can start to feel like it's just who you are. But it's not - it's something you're experiencing, and there are effective treatments that can help. I really think it would be worth connecting with your campus counseling center. Would you be open to that?`,
        ];
      }
      
      return [
        `I'm really sorry you're feeling this way. Depression can make everything feel gray and pointless, draining the joy out of things you used to enjoy. You're not alone in this, and these feelings don't have to be permanent. What's been contributing to feeling down?`,
        `That numbness you're describing - that's depression's defense mechanism. When feelings get too overwhelming, sometimes our brain just shuts them all down. It's protective, but it's also isolating. How long have you been feeling this way?`,
        `Depression is so hard because it affects everything - your energy, your motivation, your thoughts, even your ability to imagine feeling better. But I want you to know: you don't have to fight this alone, and there is a path forward. What would you need most right now?`,
      ];
    },
    followUps: (context) => [
      `Small actions can create tiny cracks in depression's grip: Open your curtains, take a 5-minute walk, text one friend, or take a shower. Pick the easiest one. You don't have to feel motivated to do it - sometimes action comes before motivation.`,
      `Depression often convinces us to isolate, but isolation makes depression worse. Even if you don't feel like it, reaching out (like you're doing now) is incredibly important. Keep reaching out.`,
      `If you've been feeling this way for more than two weeks, please consider talking to a counselor. Depression is treatable, and you deserve professional support. Your campus counseling center offers confidential services - usually free for students.`,
      `Remember: Depression is a liar. It tells you things won't get better, that you're stuck, that you're broken. But thousands of people recover from depression every year. You can too.`,
    ],
  },

  // Academic Stress - More practical and understanding
  {
    patterns: [
      /exam|test|quiz|midterm|final|assignment|homework|paper|essay/i,
      /grade|GPA|fail(ing|ed)?|study|class|professor|course/i,
      /behind|catch up|deadline|due date/i,
    ],
    intent: 'academics',
    responses: (context, message) => {
      const isBehind = /behind|late|catch up|overwhelmed with/.test(message);
      const isPerfectionism = /perfect|A\+?|need to|must|have to get/.test(message);
      const isExam = /exam|test|quiz|midterm|final/.test(message);
      
      if (isBehind) {
        return [
          `Feeling behind is one of the worst feelings in college - that constant sense that you're playing catch-up. But here's something important: everyone feels behind sometimes. You're not as far behind as your anxiety is telling you. Let's be specific: what class or assignment is stressing you most?`,
          `That "behind" feeling can spiral quickly. But let's reality-check this: what ACTUALLY needs to be done in the next 48 hours? Not the whole semester - just the next two days. Let's start there.`,
        ];
      }
      
      if (isPerfectionism) {
        return [
          `I'm picking up on some perfectionism here. Let me ask you something: are you aiming for excellence or for perfection? Because excellence is achievable and sustainable. Perfectionism is neither - it's exhausting and it steals your peace. What would "good enough" look like for this assignment?`,
          `The pressure you're putting on yourself - does it help you perform better, or does it make you freeze up? Sometimes we think high standards motivate us, but often they just increase anxiety and make it harder to start. What matters more: doing it perfectly or doing it?`,
        ];
      }
      
      if (isExam) {
        return [
          `Test anxiety is real, and it can turn your brain to mush even when you know the material. When's your exam? Let's talk strategy - both for studying AND for managing the anxiety that might be in your way.`,
          `Exams can feel like everything hangs on them, but here's perspective: one test is not your whole GPA, your GPA is not your whole college experience, and your college experience is not your whole life. Deep breath. Now, how can I help you prepare?`,
        ];
      }
      
      return [
        `Academic pressure is huge in college - it's literally why you're there, so the stakes feel high. What specific aspect of your coursework is weighing on you most?`,
        `College academics hit different than high school, don't they? The workload, the independence, the pressure. What's making this particularly challenging for you right now?`,
      ];
    },
    followUps: (context) => [
      `Study tip: Don't cram. Your brain consolidates information during sleep, so studying spread out over days (even just 20 minutes each day) beats an all-nighter every time.`,
      `Pro move: Go to office hours! Professors want you to succeed, and showing up demonstrates effort - which can matter if you're borderline on a grade later.`,
      `Time management hack: Block out specific times for specific tasks. "I'll study sometime today" never works. "I'll study biology from 3-4pm" does.`,
      `Remember: Your worth isn't determined by your grades. You are more than your GPA. Employers care about skills, experience, and who you are - not whether you got a B+ or an A-.`,
    ],
  },

  // Social & Loneliness - More validating and actionable
  {
    patterns: [
      /lonely|alone|no friends|isolat(ed|ion)|left out/i,
      /social|socialize|awkward|don'?t fit in/i,
      /everyone else has|nobody likes me/i,
    ],
    intent: 'loneliness',
    responses: (context, message) => {
      const isNewToCollege = /new|first year|freshman|just started/.test(message);
      const hasAnxiety = context.topics.includes('anxiety') || /nervous|scared|shy/.test(message);
      
      if (isNewToCollege) {
        return [
          `Starting college and not having a friend group yet? That's SO normal, even though it feels terrible. Social media makes it look like everyone becomes best friends instantly, but that's not reality. Real friendships take time. How long have you been on campus?`,
          `First semester loneliness is almost universal - but nobody talks about it because everyone's pretending they're fine. You're not alone in feeling alone. The friends you see hanging out? Many of them met through orientation or random luck. Your people are out there. Have you tried any clubs or activities yet?`,
        ];
      }
      
      if (hasAnxiety) {
        return [
          `Social anxiety makes the already-hard task of making friends feel impossible. It's this cruel catch-22: you want connections, but the thought of putting yourself out there triggers anxiety. What specifically feels most anxiety-provoking - initiating conversation, small talk, or joining group activities?`,
          `I hear you. Social situations can be overwhelming when you're already anxious. But here's something to remember: most people are so worried about how THEY'RE coming across, they're not judging you nearly as much as you think. What would make socializing feel less scary?`,
        ];
      }
      
      return [
        `Loneliness in college is such a painful paradox - you're surrounded by people but still feel alone. Quality connections matter way more than quantity. What's been making it hard to connect with others?`,
        `That feeling of not fitting in can be so isolating. But I promise you: there are people on your campus who would click with you. Sometimes it's just about finding the right environment. What are you interested in?`,
        `Feeling left out hits different when you see everyone else seemingly having a great time. But remember: you're usually seeing the highlights, not the reality. Many of those people feel lonely too. What would an ideal friendship look like for you?`,
      ];
    },
    followUps: (context) => [
      `Practical advice: Join a club related to something you're genuinely interested in - not for resume building, for FUN. Shared activities make conversation natural, and you already have something in common.`,
      `Start small: Make one "friendly acquaintance" - someone you smile at and chat with in class. Not instant best friends, just a friendly face. Small connections build into bigger ones.`,
      `Try this: Ask someone in class if they want to study together. It's low-pressure because there's a built-in activity, and study buddies often turn into real friends.`,
      `Remember: Everyone feels awkward sometimes. That person you think has it all figured out? They feel awkward too. We're all just figuring this out.`,
    ],
  },

  // Sleep Issues - More understanding and practical
  {
    patterns: [
      /can'?t sleep|insomnia|sleep(ing)?|awake/i,
      /tired|exhaust(ed)?|fatigue|energy/i,
    ],
    intent: 'sleep',
    responses: (context, message) => [
      `Sleep problems are so common in college, and they make EVERYTHING harder - focus, mood, stress management, all of it. What's interfering with your sleep - trouble falling asleep, staying asleep, or waking up too early?`,
      `Poor sleep and mental health are super connected - each makes the other worse. When you can't sleep, is your mind racing with thoughts, or is it something else?`,
      `Being exhausted all the time is miserable, and it's hard to care about school or socializing when you're running on empty. How many hours are you actually sleeping on average?`,
    ],
    followUps: (context) => [
      `Sleep hygiene basics: Same sleep and wake time every day (yes, even weekends), no screens 1 hour before bed (blue light messes with melatonin), and keep your room cool and dark. Boring advice, but it works.`,
      `If your mind races at night, try this: Keep a notebook by your bed. When thoughts come up, write them down and tell yourself "I'll deal with this tomorrow." Gets them out of your head.`,
      `Paradoxical intention: If you can't sleep, don't fight it. Get up, do something boring (read something dull, organize a drawer), and only go back to bed when you feel sleepy. Lying there stressed about not sleeping makes it worse.`,
    ],
  },

  // Homesickness - More compassionate
  {
    patterns: [
      /miss(ing)? home|homesick|family|parents|mom|dad/i,
      /miss my (friends|dog|cat|room|bed)/i,
    ],
    intent: 'homesickness',
    responses: (context, message) => [
      `Missing home is such a tender feeling - it shows you have people and places that matter deeply to you. That's beautiful, even though it hurts right now. What do you miss most?`,
      `Homesickness can hit in waves, can't it? Sometimes you're fine, and then something reminds you of home and it aches. How often are you able to connect with your family?`,
      `Being away from everything familiar is a huge transition, even if you were excited about college. How are you coping with the homesickness?`,
    ],
    followUps: (context) => [
      `Balance is key: Stay connected to home, but also invest in building your life here. Daily video calls might make homesickness worse - maybe try weekly video chats and daily texts?`,
      `Create comfort: Bring pieces of home to your space - photos, your favorite blanket, something that smells like home. Small touches make a big difference.`,
      `Remember: Homesickness usually peaks in the first few weeks/months and gradually eases as you build connections and routines. Give it time.`,
    ],
  },

  // Procrastination - More insightful
  {
    patterns: [
      /procrast(inate|ination|inating)|putting off|avoid(ing)?|can'?t start/i,
      /distract(ed|ion)|focus/i,
    ],
    intent: 'procrastination',
    responses: (context, message) => [
      `Let's dig into this: Procrastination usually isn't about laziness - it's about emotions. Are you avoiding something because it feels too hard, too boring, too overwhelming, or because you're afraid it won't be good enough?`,
      `Procrastination is often anxiety in disguise. When we feel anxious about a task, we avoid it to feel better short-term - but then we feel worse long-term. What about this task makes you want to avoid it?`,
      `Here's the thing about procrastination: the anxiety of NOT doing the thing is usually worse than actually doing it. But our brain doesn't learn that lesson. What have you been putting off?`,
    ],
    followUps: (context) => [
      `Try the "2-minute rule": Commit to working on it for just 2 minutes. That's it. Usually, starting is the hardest part, and once you start, momentum kicks in.`,
      `Break it into stupid-small steps. Not "write paper" - that's too big. Try "open document" or "write one sentence." Tiny steps bypass the resistance.`,
      `Set up "focus time": Phone in another room, website blocker on, specific place for work. Environment matters more than willpower.`,
    ],
  },

  // Imposter Syndrome - More encouraging
  {
    patterns: [
      /not good enough|imposter|don'?t belong|fake|fraud|don'?t deserve/i,
      /everyone else|everyone's better|smarter than me/i,
    ],
    intent: 'imposter_syndrome',
    responses: (context, message) => [
      `Imposter syndrome is sneaky - it tells high-achievers they're frauds, which makes zero sense but feels completely true. You're here because you earned it. When do these feelings hit hardest?`,
      `That feeling of being "found out" is imposter syndrome, and it's incredibly common among college students - especially smart, conscientious ones. The fact that you worry about not being good enough often means you're better than you think. What triggered this feeling?`,
      `Comparing your behind-the-scenes to everyone else's highlight reel will always make you feel inadequate. You have no idea how much others are struggling internally. What makes you feel like you don't belong?`,
    ],
    followUps: (context) => [
      `Keep evidence: Start a "success folder" - save positive feedback, good grades, accomplishments. When imposter syndrome hits, review it. Facts over feelings.`,
      `Reframe: Instead of "I don't belong here," try "I'm still learning, and that's exactly what I'm supposed to be doing." College is FOR learning, not for already knowing everything.`,
      `Talk about it: Imposter syndrome thrives in secrecy. When you share these feelings with others, you'll often find they feel the same way. You're not alone in this.`,
    ],
  },

  // Relationship Issues
  {
    patterns: [
      /relationship|boyfriend|girlfriend|partner|dating/i,
      /breakup|broke up|ex/i,
    ],
    intent: 'relationships',
    responses: (context, message) => [
      `Relationship stress is tough, especially when you're also dealing with academic pressure. What's going on in your relationship that's troubling you?`,
      `Relationships in college can be complicated - you're both growing and changing rapidly. Tell me more about what's happening.`,
      `Whether you're dealing with relationship problems or a breakup, this stuff hurts and affects everything else. How are you coping?`,
    ],
    followUps: (context) => [
      `Healthy relationships require: trust, respect, communication, and mutual support. If any of those are missing, it's worth examining whether this relationship is good for you.`,
      `Remember: A relationship should add to your life, not detract from it. If it's causing more stress than joy, that's information.`,
      `After a breakup: It's okay to grieve. Allow yourself to feel sad, angry, or whatever comes up. But also: stay connected to friends, maintain routines, and be gentle with yourself.`,
    ],
  },

  // Crisis/Emergency - Immediate and directive
  {
    patterns: [
      /suicid(e|al)|kill myself|want to die|end (it|my life)|not worth living/i,
      /hurt myself|self harm|cutting|better off dead/i,
    ],
    intent: 'crisis',
    responses: (context, message) => [
      `I'm really concerned about what you're sharing, and I'm taking this seriously. What you're feeling right now sounds incredibly painful, and you deserve immediate, professional support. Please:\n\n📞 Call or text 988 (Suicide & Crisis Lifeline) - available 24/7\n🏥 Go to your nearest emergency room\n🎓 Contact your campus counseling center's crisis line\n\nYou don't have to face this alone. There are people trained to help with exactly what you're going through. Will you reach out to one of these resources right now?`,
      `Thank you for trusting me with this, but I need you to get help from professionals who are trained for crisis situations. You deserve more support than I can provide:\n\n• 988 Suicide & Crisis Lifeline (call/text 988)\n• Crisis Text Line (text HOME to 741741)\n• Your campus counseling center\n• National Alliance on Mental Illness (NAMI) Helpline: 1-800-950-NAMI\n\nPlease reach out to one of these immediately. Your life matters.`,
    ],
  },

  // Positive check-in
  {
    patterns: [/good|great|better|happy|excited|doing well|feeling better/i],
    intent: 'positive',
    responses: (context, message) => {
      if (context.previousConcerns.length > 0) {
        return [
          `That's wonderful to hear! It sounds like things are looking up. What's been helping you feel better?`,
          `I'm so glad you're in a better place! What changed, or what did you do that's been working?`,
        ];
      }
      return [
        `That's awesome! I love hearing positive updates. What's been going well for you?`,
        `That's great! Tell me more - what's making you feel good?`,
      ];
    },
  },

  // Thanks/Goodbye
  {
    patterns: [
      /thank(s| you)|appreciate|helpful|helped me/i,
      /bye|goodbye|see you|talk later|gotta go/i,
    ],
    intent: 'farewell',
    responses: (context, message) => [
      `I'm glad I could help! Remember, I'm here whenever you need support. Take care of yourself, okay? 💙`,
      `You're so welcome! I'm proud of you for reaching out and taking care of your mental health. That takes courage. Come back anytime! `,
      `Anytime! Remember: seeking support is a sign of strength, not weakness. I'm always here when you need to talk. Take care! 😊`,
      `I'm really glad we talked. You're not alone in this journey. Keep taking care of yourself, and don't hesitate to come back whenever you need to. 💚`,
    ],
  },
];

// Generate human-like response with context awareness
export function getLocalAIResponse(userMessage: string, conversationHistory?: any[]): string {
  const context = analyzeContext(userMessage, conversationHistory);
  const message = userMessage.toLowerCase();
  
  // Handle crisis immediately
  if (context.urgency === 'crisis') {
    const crisisPattern = responsePatterns.find(p => p.intent === 'crisis');
    if (crisisPattern) {
      const responses = crisisPattern.responses(context, userMessage);
      return responses[Math.floor(Math.random() * responses.length)];
    }
  }
  
  // Find best matching pattern
  for (const pattern of responsePatterns) {
    for (const regex of pattern.patterns) {
      if (regex.test(message)) {
        const responses = pattern.responses(context, userMessage);
        const response = responses[Math.floor(Math.random() * responses.length)];
        
        // Add follow-up advice (60% chance)
        if (pattern.followUps && Math.random() > 0.4) {
          const followUps = pattern.followUps(context);
          const followUp = followUps[Math.floor(Math.random() * followUps.length)];
          return `${response}\n\n${followUp}`;
        }
        
        return response;
      }
    }
  }
  
  // Default empathetic response
  const defaults = [
    `I'm here and I'm listening. Can you tell me more about what's going on?`,
    `That sounds important. Help me understand - what's been happening?`,
    `I hear you. What matters most to you about this situation?`,
    `Thank you for sharing that with me. What would help you feel better about this?`,
  ];
  return defaults[Math.floor(Math.random() * defaults.length)];
}

export function hasEmergencyKeywords(message: string): boolean {
  const emergencyPatterns = [
    /suicid(e|al)|kill myself|want to die|end (it|my life)|not worth living/i,
    /hurt myself|self harm|cutting|better off dead/i,
  ];
  
  return emergencyPatterns.some(pattern => pattern.test(message));
}