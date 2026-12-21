const { Client } = require('pg');

const connectionString = 'postgresql://postgres.mgjklveaqnbnxxalmeeo:cRPVTPysg1X0pPHb@aws-1-ap-northeast-2.pooler.supabase.com:5432/postgres';

async function run() {
    const client = new Client({ connectionString });
    await client.connect();

    console.log("Connected to Supabase PostgreSQL database.");

    // Create tables
    await client.query(`
        CREATE TABLE IF NOT EXISTS sermons (
            id TEXT PRIMARY KEY,
            title TEXT NOT NULL,
            speaker TEXT NOT NULL,
            date TEXT NOT NULL,
            category TEXT NOT NULL,
            type TEXT NOT NULL,
            duration TEXT NOT NULL,
            summary TEXT,
            "embedUrl" TEXT
        );
    `);
    console.log("Created 'sermons' table.");

    await client.query(`
        CREATE TABLE IF NOT EXISTS prayer_requests (
            id TEXT PRIMARY KEY,
            author TEXT NOT NULL,
            text TEXT NOT NULL,
            date TEXT NOT NULL,
            "prayedCount" INTEGER DEFAULT 1,
            status TEXT DEFAULT 'pending'
        );
    `);
    console.log("Created 'prayer_requests' table.");

    await client.query(`
        CREATE TABLE IF NOT EXISTS bible_study_requests (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            contact TEXT NOT NULL,
            email TEXT,
            format TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT NOW()
        );
    `);
    console.log("Created 'bible_study_requests' table.");

    // Seed sermons
    const sermonsSeed = [
        {
            id: 'sermon-1',
            title: 'Walking in the Light of His Word',
            speaker: 'Brother Dayne Pabillon',
            date: 'May 31, 2026',
            category: 'faith',
            type: 'Audio Sermon',
            duration: '38:15',
            summary: 'An encouraging study of Psalm 119:105, exploring how scriptures provide a practical lamp unto our feet and light unto our daily paths in Cebuano communities.',
            embedUrl: '#'
        },
        {
            id: 'sermon-2',
            title: 'The Blueprint of New Testament Christianity',
            speaker: 'Brother Ricardo Santos',
            date: 'May 24, 2026',
            category: 'doctrine',
            type: 'Video sermon',
            duration: '42:40',
            summary: 'A deep biblical dive into the organization, faith, and practice of the church as established in the New Testament scriptures, emphasizing unity and scriptural authority.',
            embedUrl: '#'
        },
        {
            id: 'sermon-3',
            title: 'Restoring Love and Compassion in Tabunoc',
            speaker: 'Brother Dayne Pabillon',
            date: 'May 17, 2026',
            category: 'outreach',
            type: 'Study Outline',
            duration: 'PDF Outline',
            summary: 'A comprehensive study outline from Galatians 6:2 on bearing one another\'s burdens, and how we can practically execute this in Talisay City through outreach.',
            embedUrl: '#'
        },
        {
            id: 'sermon-4',
            title: 'Seeking First the Kingdom of God',
            speaker: 'Brother Mateo Torres',
            date: 'May 10, 2026',
            category: 'faith',
            type: 'Audio Sermon',
            duration: '35:22',
            summary: 'A study of Matthew 6:33 highlighting how prioritizing divine purposes over worldly anxieties transforms our perspective, families, and churches.',
            embedUrl: '#'
        }
    ];

    for (const s of sermonsSeed) {
        await client.query(
            `INSERT INTO sermons (id, title, speaker, date, category, type, duration, summary, "embedUrl")
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
             ON CONFLICT (id) DO UPDATE SET
                title = EXCLUDED.title,
                speaker = EXCLUDED.speaker,
                date = EXCLUDED.date,
                category = EXCLUDED.category,
                type = EXCLUDED.type,
                duration = EXCLUDED.duration,
                summary = EXCLUDED.summary,
                "embedUrl" = EXCLUDED."embedUrl"`,
            [s.id, s.title, s.speaker, s.date, s.category, s.type, s.duration, s.summary, s.embedUrl]
        );
    }
    console.log("Seeded default sermons.");

    // Seed initial prayers
    const prayersSeed = [
        {
            id: 'pray-1',
            author: 'Sister Elena M.',
            text: 'Please pray for my mother who is undergoing surgery in Cebu City. We trust in the Lord\'s healing hand and ask for strength for our family.',
            date: 'May 31, 2026',
            prayedCount: 18,
            status: 'approved'
        },
        {
            id: 'pray-2',
            author: 'Brother Jonathan S.',
            text: 'Prayers for local students in Tabunoc who are preparing for their college entrance exams this coming month. May God give them clarity, peace, and wisdom.',
            date: 'May 30, 2026',
            prayedCount: 12,
            status: 'approved'
        },
        {
            id: 'pray-3',
            author: 'Anonymous',
            text: 'I am seeking prayers for spiritual guidance and emotional healing during a stressful transition in my employment. Thank you, church family.',
            date: 'May 28, 2026',
            prayedCount: 25,
            status: 'approved'
        }
    ];

    for (const p of prayersSeed) {
        await client.query(
            `INSERT INTO prayer_requests (id, author, text, date, "prayedCount", status)
             VALUES ($1, $2, $3, $4, $5, $6)
             ON CONFLICT (id) DO UPDATE SET
                author = EXCLUDED.author,
                text = EXCLUDED.text,
                date = EXCLUDED.date,
                "prayedCount" = EXCLUDED."prayedCount",
                status = EXCLUDED.status`,
            [p.id, p.author, p.text, p.date, p.prayedCount, p.status]
        );
    }
    console.log("Seeded initial prayer requests.");

    await client.end();
    console.log("Database initialized successfully!");
}

run().catch(err => {
    console.error("Database setup failed:", err);
    process.exit(1);
});
