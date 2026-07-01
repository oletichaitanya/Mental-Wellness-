import { db } from '@/db';
import { chatMessage } from '@/db/schema';

async function main() {
    const now = new Date();
    const threeDaysAgo = new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000);
    const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const twoWeeksAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);
    const threeWeeksAgo = new Date(now.getTime() - 21 * 24 * 60 * 60 * 1000);

    const sampleMessages = [
        // Conversation 1: Academic stress and exam anxiety (3 weeks ago)
        {
            userId: 'test-user-1',
            role: 'user',
            content: "I have three exams next week and I'm freaking out. I don't know how I'm going to study for everything.",
            createdAt: new Date(threeWeeksAgo.getTime()).toISOString(),
        },
        {
            userId: 'test-user-1',
            role: 'assistant',
            content: "I hear you - having multiple exams clustered together is really stressful. Let's break this down together. Can you tell me which exam you're most worried about?",
            createdAt: new Date(threeWeeksAgo.getTime() + 2 * 60 * 1000).toISOString(),
        },
        {
            userId: 'test-user-1',
            role: 'user',
            content: "Probably chemistry. I'm already struggling in that class and this exam is 30% of my grade.",
            createdAt: new Date(threeWeeksAgo.getTime() + 5 * 60 * 1000).toISOString(),
        },
        {
            userId: 'test-user-1',
            role: 'assistant',
            content: "That's a significant portion of your grade, so your concern makes sense. Let's create a realistic study plan. When is the chemistry exam, and how much time can you dedicate to studying each day?",
            createdAt: new Date(threeWeeksAgo.getTime() + 7 * 60 * 1000).toISOString(),
        },
        {
            userId: 'test-user-1',
            role: 'user',
            content: "its on thursday. i think i can study maybe 3-4 hours a day? but i also have my other exams to prep for",
            createdAt: new Date(threeWeeksAgo.getTime() + 12 * 60 * 1000).toISOString(),
        },
        {
            userId: 'test-user-1',
            role: 'assistant',
            content: "That's a good amount of time to work with. Here's what I suggest: prioritize chemistry since it's weighing on you the most. Dedicate 2 hours to chemistry and split the remaining time between your other exams. Use active recall - don't just reread notes. Try explaining concepts out loud or teaching them to a friend. Have you considered forming a study group?",
            createdAt: new Date(threeWeeksAgo.getTime() + 15 * 60 * 1000).toISOString(),
        },
        {
            userId: 'test-user-1',
            role: 'user',
            content: "i dont really know anyone in that class well enough to study with them",
            createdAt: new Date(threeWeeksAgo.getTime() + 20 * 60 * 1000).toISOString(),
        },
        {
            userId: 'test-user-1',
            role: 'assistant',
            content: "That's okay! Studying solo can be just as effective. Try the Pomodoro Technique - study for 25 minutes, then take a 5-minute break. After 4 sessions, take a longer 15-30 minute break. This prevents burnout and helps retention. Also, remember to eat well and stay hydrated - your brain needs fuel to function.",
            createdAt: new Date(threeWeeksAgo.getTime() + 22 * 60 * 1000).toISOString(),
        },
        {
            userId: 'test-user-1',
            role: 'user',
            content: "okay that actually sounds doable. what if i still feel overwhelmed tho?",
            createdAt: new Date(threeWeeksAgo.getTime() + 28 * 60 * 1000).toISOString(),
        },
        {
            userId: 'test-user-1',
            role: 'assistant',
            content: "When you feel overwhelmed, pause and try the 4-7-8 breathing technique: breathe in for 4 counts, hold for 7, exhale for 8. Do this 3-4 times. It activates your parasympathetic nervous system and calms anxiety. Also remember - you've passed exams before. You have the capability. One exam at a time, one concept at a time. You've got this.",
            createdAt: new Date(threeWeeksAgo.getTime() + 30 * 60 * 1000).toISOString(),
        },

        // Conversation 2: Homesickness and adjusting to college (2 weeks ago)
        {
            userId: 'test-user-1',
            role: 'user',
            content: "I miss home so much. I thought I'd be over this by now but it's been two months and I still feel homesick.",
            createdAt: new Date(twoWeeksAgo.getTime()).toISOString(),
        },
        {
            userId: 'test-user-1',
            role: 'assistant',
            content: "Homesickness doesn't have a timeline, and what you're feeling is completely normal. Many students experience this well into their first semester or even longer. What do you miss most about home?",
            createdAt: new Date(twoWeeksAgo.getTime() + 3 * 60 * 1000).toISOString(),
        },
        {
            userId: 'test-user-1',
            role: 'user',
            content: "everything honestly. my family, my dog, my room, the food lol. just feeling comfortable and safe",
            createdAt: new Date(twoWeeksAgo.getTime() + 8 * 60 * 1000).toISOString(),
        },
        {
            userId: 'test-user-1',
            role: 'assistant',
            content: "That sense of comfort and familiarity is so important. Let's talk about ways to bring some of that comfort to your current space. Have you decorated your dorm room with things from home? Photos, a favorite blanket, something with a familiar scent?",
            createdAt: new Date(twoWeeksAgo.getTime() + 10 * 60 * 1000).toISOString(),
        },
        {
            userId: 'test-user-1',
            role: 'user',
            content: "i have some photos up but my room still feels really sterile and empty",
            createdAt: new Date(twoWeeksAgo.getTime() + 15 * 60 * 1000).toISOString(),
        },
        {
            userId: 'test-user-1',
            role: 'assistant',
            content: "Making your space feel more like 'you' can really help. Consider: string lights for softer lighting, a cozy throw blanket, maybe a small plant, posters or art you love. How often do you connect with your family? Regular video calls can help bridge that distance.",
            createdAt: new Date(twoWeeksAgo.getTime() + 18 * 60 * 1000).toISOString(),
        },
        {
            userId: 'test-user-1',
            role: 'user',
            content: "i call them almost every day. is that too much? my roommate thinks its weird",
            createdAt: new Date(twoWeeksAgo.getTime() + 23 * 60 * 1000).toISOString(),
        },
        {
            userId: 'test-user-1',
            role: 'assistant',
            content: "There's no 'too much' when it comes to staying connected with people you love. Everyone adjusts differently. What matters is what works for you. However, also try to build new connections here - join a club, attend campus events, even just chat with classmates. Building a support network here doesn't replace your home connections, it adds to them. You're not choosing between old and new - you can have both.",
            createdAt: new Date(twoWeeksAgo.getTime() + 26 * 60 * 1000).toISOString(),
        },
        {
            userId: 'test-user-1',
            role: 'user',
            content: "that makes sense. i guess i've been avoiding making friends here because i miss my friends at home so much",
            createdAt: new Date(twoWeeksAgo.getTime() + 32 * 60 * 1000).toISOString(),
        },

        // Conversation 3: Social anxiety and making friends (1 week ago)
        {
            userId: 'test-user-1',
            role: 'user',
            content: "Everyone already has friend groups and I feel so left out. I'm too anxious to just walk up to people.",
            createdAt: new Date(oneWeekAgo.getTime()).toISOString(),
        },
        {
            userId: 'test-user-1',
            role: 'assistant',
            content: "Starting conversations can feel really intimidating, especially when it seems like everyone else already has their people. But I promise you're not alone in feeling this way. Have you tried any clubs or activities on campus?",
            createdAt: new Date(oneWeekAgo.getTime() + 4 * 60 * 1000).toISOString(),
        },
        {
            userId: 'test-user-1',
            role: 'user',
            content: "no i havent. i keep thinking about it but then i get too nervous and talk myself out of it",
            createdAt: new Date(oneWeekAgo.getTime() + 9 * 60 * 1000).toISOString(),
        },
        {
            userId: 'test-user-1',
            role: 'assistant',
            content: "That anxiety is trying to protect you, but it's keeping you from experiences you might enjoy. Here's a gentle challenge: this week, attend just ONE club meeting or event related to something you're interested in. You don't have to talk to anyone if you don't want to. Just show up, observe, and leave if you need to. Baby steps.",
            createdAt: new Date(oneWeekAgo.getTime() + 12 * 60 * 1000).toISOString(),
        },
        {
            userId: 'test-user-1',
            role: 'user',
            content: "what if i go and everyone ignores me or thinks im weird?",
            createdAt: new Date(oneWeekAgo.getTime() + 17 * 60 * 1000).toISOString(),
        },
        {
            userId: 'test-user-1',
            role: 'assistant',
            content: "Those are really common fears, but let's reality-check them. At club meetings, organizers actively WANT new people - that's the whole point. Most people will be welcoming. And here's the truth: most people are too focused on their own anxieties to judge you. What's something you genuinely enjoy that you could find a club for?",
            createdAt: new Date(oneWeekAgo.getTime() + 20 * 60 * 1000).toISOString(),
        },
        {
            userId: 'test-user-1',
            role: 'user',
            content: "i like photography and hiking. but idk if those exist here",
            createdAt: new Date(oneWeekAgo.getTime() + 25 * 60 * 1000).toISOString(),
        },
        {
            userId: 'test-user-1',
            role: 'assistant',
            content: "Those are great interests! Most colleges have outdoor/hiking clubs and photography clubs. Check your school's club directory online. These activities also give you something to DO together, which makes conversation easier - you're focused on the activity, not just small talk. When you share an interest with others, connection happens more naturally.",
            createdAt: new Date(oneWeekAgo.getTime() + 28 * 60 * 1000).toISOString(),
        },
        {
            userId: 'test-user-1',
            role: 'user',
            content: "okay i'll look into it. no promises but i'll try",
            createdAt: new Date(oneWeekAgo.getTime() + 33 * 60 * 1000).toISOString(),
        },
        {
            userId: 'test-user-1',
            role: 'assistant',
            content: "That's all I'm asking - just try. And remember, rejection or awkwardness aren't catastrophic. They're just uncomfortable. You're braver than you think. If you go to an event, I'd love to hear how it went, even if it felt awkward. Progress isn't perfection.",
            createdAt: new Date(oneWeekAgo.getTime() + 35 * 60 * 1000).toISOString(),
        },

        // Conversation 4: Sleep problems and burnout (3 days ago)
        {
            userId: 'test-user-1',
            role: 'user',
            content: "I can't sleep. I'm either up all night studying or my mind won't stop racing about everything I need to do.",
            createdAt: new Date(threeDaysAgo.getTime()).toISOString(),
        },
        {
            userId: 'test-user-1',
            role: 'assistant',
            content: "Sleep deprivation can make everything feel more overwhelming. It sounds like you're caught in a stress cycle. Let's talk about creating a better nighttime routine. What time do you usually try to go to bed?",
            createdAt: new Date(threeDaysAgo.getTime() + 3 * 60 * 1000).toISOString(),
        },
        {
            userId: 'test-user-1',
            role: 'user',
            content: "anywhere from midnight to 3am depending on what i have due. then i have to wake up at 7 for class",
            createdAt: new Date(threeDaysAgo.getTime() + 7 * 60 * 1000).toISOString(),
        },
        {
            userId: 'test-user-1',
            role: 'assistant',
            content: "That's not nearly enough sleep, and it's affecting your ability to function and manage stress. Your brain needs 7-9 hours to properly consolidate memories and regulate emotions. Staying up late to study is actually counterproductive - you retain less. Can we talk about time management during the day?",
            createdAt: new Date(threeDaysAgo.getTime() + 10 * 60 * 1000).toISOString(),
        },
        {
            userId: 'test-user-1',
            role: 'user',
            content: "i feel like i waste so much time during the day. i get distracted by my phone and then suddenly its dinner time and i havent done anything",
            createdAt: new Date(threeDaysAgo.getTime() + 16 * 60 * 1000).toISOString(),
        },
        {
            userId: 'test-user-1',
            role: 'assistant',
            content: "That's a really honest observation. Let's tackle both issues. For better sleep: set a consistent bedtime of 11pm. An hour before bed, no screens - read, journal, or do gentle stretches. For daytime productivity: try time-blocking. Put your phone in another room or use an app blocker during study sessions. Even just 2 focused hours beats 5 distracted ones.",
            createdAt: new Date(threeDaysAgo.getTime() + 19 * 60 * 1000).toISOString(),
        },
        {
            userId: 'test-user-1',
            role: 'user',
            content: "but what if i cant fall asleep? i just lie there thinking about all the stuff i didnt get done",
            createdAt: new Date(threeDaysAgo.getTime() + 25 * 60 * 1000).toISOString(),
        },
        {
            userId: 'test-user-1',
            role: 'assistant',
            content: "Keep a notebook by your bed. When those thoughts come up, write them down quickly - it's like telling your brain 'I've got it, we'll deal with this tomorrow.' This helps release the mental grip. Also try the body scan technique: focus on relaxing each body part from toes to head. If you're still awake after 20 minutes, get up and do something calming until you feel sleepy. Don't fight it.",
            createdAt: new Date(threeDaysAgo.getTime() + 28 * 60 * 1000).toISOString(),
        },
        {
            userId: 'test-user-1',
            role: 'user',
            content: "i honestly feel burnt out. like im just going through the motions",
            createdAt: new Date(threeDaysAgo.getTime() + 34 * 60 * 1000).toISOString(),
        },
        {
            userId: 'test-user-1',
            role: 'assistant',
            content: "Burnout is serious and it sounds like you're recognizing the signs - that's important. Beyond sleep, you need to build in real rest and things you enjoy. Not productivity, not studying - actual joy. What did you used to do for fun before college that you've stopped doing?",
            createdAt: new Date(threeDaysAgo.getTime() + 37 * 60 * 1000).toISOString(),
        },
        {
            userId: 'test-user-1',
            role: 'user',
            content: "i used to draw and play guitar but i feel like i dont have time anymore",
            createdAt: new Date(threeDaysAgo.getTime() + 42 * 60 * 1000).toISOString(),
        },
        {
            userId: 'test-user-1',
            role: 'assistant',
            content: "You need to make time - even 20 minutes a few times a week. This isn't optional or selfish, it's essential for your mental health. Burnout happens when we're all output and no input. Creative activities recharge you. They're not taking away from your productivity, they're enabling it. Also, please consider reaching out to campus counseling services. They can provide professional support for managing stress and burnout.",
            createdAt: new Date(threeDaysAgo.getTime() + 45 * 60 * 1000).toISOString(),
        },
    ];

    await db.insert(chatMessage).values(sampleMessages);
    
    console.log('✅ Chat messages seeder completed successfully');
}

main().catch((error) => {
    console.error('❌ Seeder failed:', error);
});