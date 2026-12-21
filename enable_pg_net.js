const { Client } = require('pg');

const connectionString = 'postgresql://postgres.mgjklveaqnbnxxalmeeo:cRPVTPysg1X0pPHb@aws-1-ap-northeast-2.pooler.supabase.com:5432/postgres';

async function run() {
    const client = new Client({ connectionString });
    await client.connect();

    console.log("Connected to Supabase.");

    // Check if pg_net extension exists or if it's available
    const ext = await client.query(`
        SELECT * FROM pg_available_extensions WHERE name = 'pg_net';
    `);
    console.log("Available pg_net extension status:");
    console.log(ext.rows);

    const installed = await client.query(`
        SELECT * FROM pg_extension WHERE extname = 'pg_net';
    `);
    console.log("Installed pg_net extension status:");
    console.log(installed.rows);

    // Try enabling it
    console.log("Enabling pg_net extension...");
    try {
        await client.query("CREATE EXTENSION IF NOT EXISTS pg_net;");
        console.log("Successfully ran 'CREATE EXTENSION IF NOT EXISTS pg_net;'");
    } catch (e) {
        console.error("Failed to enable pg_net directly, trying in extensions schema:", e);
        try {
            await client.query("CREATE EXTENSION IF NOT EXISTS pg_net WITH SCHEMA extensions;");
            console.log("Successfully ran 'CREATE EXTENSION IF NOT EXISTS pg_net WITH SCHEMA extensions;'");
        } catch (e2) {
            console.error("Failed to enable in extensions schema too:", e2);
        }
    }

    // Verify after
    const installedAfter = await client.query(`
        SELECT * FROM pg_extension WHERE extname = 'pg_net';
    `);
    console.log("Installed pg_net extension status after:");
    console.log(installedAfter.rows);

    await client.end();
}

run().catch(err => {
    console.error("Error:", err);
    process.exit(1);
});
