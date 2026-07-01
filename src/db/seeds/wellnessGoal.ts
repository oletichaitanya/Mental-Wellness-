import { db } from '@/db';
import { wellnessGoal } from '@/db/schema';

async function main() {
    const sampleGoals = [
        {
            userId: 'test-user-1',
            title: 'Get 8 hours of sleep each night',
            description: 'Aim to be in bed by 11pm and wake up at 7am. No screens 30 minutes before bed to help my brain wind down.',
            completed: false,
            createdAt: new Date('2024-01-08').toISOString(),
        },
        {
            userId: 'test-user-1',
            title: 'Take a 20-minute power nap when needed',
            description: 'Listen to my body and rest when I\'m exhausted instead of pushing through with caffeine. Short naps actually help me be more productive.',
            completed: true,
            createdAt: new Date('2024-01-10').toISOString(),
        },
        {
            userId: 'test-user-1',
            title: 'Exercise 3 times per week',
            description: 'Go to the campus gym on Monday, Wednesday, Friday mornings or do yoga in my room. Movement helps clear my mind and reduce exam stress.',
            completed: false,
            createdAt: new Date('2024-01-12').toISOString(),
        },
        {
            userId: 'test-user-1',
            title: 'Drink 8 glasses of water daily',
            description: 'Keep my water bottle filled and drink throughout the day. Staying hydrated helps with focus and energy, especially during long study sessions.',
            completed: true,
            createdAt: new Date('2024-01-14').toISOString(),
        },
        {
            userId: 'test-user-1',
            title: 'Practice meditation for 10 minutes daily',
            description: 'Use Headspace app before bed to calm anxiety and improve sleep quality. Even just 10 minutes makes a difference in how I handle stress.',
            completed: false,
            createdAt: new Date('2024-01-16').toISOString(),
        },
        {
            userId: 'test-user-1',
            title: 'Journal my feelings 3 times a week',
            description: 'Write down what I\'m feeling to process emotions instead of bottling them up. Tuesday, Thursday, Sunday nights work best for me.',
            completed: false,
            createdAt: new Date('2024-01-17').toISOString(),
        },
        {
            userId: 'test-user-1',
            title: 'Text or call home twice a week',
            description: 'Stay connected with family to combat homesickness. Video call on Sundays and quick check-in text mid-week to let them know I\'m okay.',
            completed: true,
            createdAt: new Date('2024-01-19').toISOString(),
        },
        {
            userId: 'test-user-1',
            title: 'Make plans with friends at least once a week',
            description: 'Combat loneliness by scheduling regular hangouts. Coffee dates at the library cafe, study sessions, or just watching a movie together in the dorm.',
            completed: false,
            createdAt: new Date('2024-01-21').toISOString(),
        },
    ];

    await db.insert(wellnessGoal).values(sampleGoals);
    
    console.log('✅ Wellness goals seeder completed successfully');
}

main().catch((error) => {
    console.error('❌ Seeder failed:', error);
});