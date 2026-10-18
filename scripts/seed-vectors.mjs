import fs from 'fs';

const ACCOUNT_ID = process.env.CLOUDFLARE_ACCOUNT_ID;
const API_TOKEN = process.env.CLOUDFLARE_API_TOKEN;
if (!ACCOUNT_ID || !API_TOKEN) {
    throw new Error('Set CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN before running this script.');
}
const MODEL = '@cf/baai/bge-base-en-v1.5';

async function generateEmbeddings() {
    console.log('Reading dataset...');
    const dataset = JSON.parse(fs.readFileSync('./scripts/civic-dataset.json', 'utf8'));
    const vectorEntries = [];

    console.log(`Generating embeddings for ${dataset.length} documents...`);

    for (const doc of dataset) {
        console.log(`Embedding: ${doc.title}`);
        const response = await fetch(
            `https://api.cloudflare.com/client/v4/accounts/${ACCOUNT_ID}/ai/run/${MODEL}`,
            {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${API_TOKEN}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ text: [doc.text] })
            }
        );

        if (!response.ok) {
            const errorText = await response.text();
            console.error(`Failed to embed document ${doc.id}: ${response.status} ${response.statusText}`, errorText);
            continue;
        }

        const result = await response.json();
        const embedding = result.result.data[0];

        vectorEntries.push({
            id: doc.id,
            values: embedding,
            namespace: "default",
            metadata: {
                title: doc.title,
                text: doc.text
            }
        });
    }

    // Write to NDJSON format required by Vectorize
    const ndjson = vectorEntries.map(entry => JSON.stringify(entry)).join('\n');
    fs.writeFileSync('./scripts/vectors.ndjson', ndjson);
    console.log('Successfully generated trailing vectors at ./scripts/vectors.ndjson');
}

generateEmbeddings().catch(console.error);
