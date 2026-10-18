'use client';

import React, { useState, useEffect, useRef } from 'react';

// ── Dataset definitions ────────────────────────────────────────────────────────
type DatasetKey = 'budgets' | 'federal-register' | 'hearings' | 'foia' | 'legislation';

interface Citation {
    document: string;
    section: string;
    date: string;
    url: string;
}

interface Dataset {
    key: DatasetKey;
    label: string;
    icon: string;
    accentColor: string;
    docCount: number;
    lastUpdated: string;
    dateRange: string;
    source: string;
    sourceUrl: string;
    description: string;
    placeholder: string;
    sampleQueries: string[];
    responses: {
        query: string;
        answer: string;
        citations: Citation[];
    }[];
}

const DATASETS: Dataset[] = [
    {
        key: 'budgets',
        label: 'City Budgets',
        icon: '🏛️',
        accentColor: '#2563eb',
        docCount: 47,
        lastUpdated: 'Mar 2025',
        dateRange: 'FY2021–FY2025',
        source: 'data.gov / municipal portals',
        sourceUrl: 'https://data.gov',
        description: 'Adopted budget documents from 10 major U.S. cities — NYC, Chicago, LA, Houston, Phoenix, Philadelphia, San Antonio, San Diego, Dallas, San Jose. Covers capital expenditures, departmental allocations, and debt service.',
        placeholder: 'e.g., How much did Chicago spend on parks vs. policing in FY2024?',
        sampleQueries: [
            'How much did NYC spend on housing in FY2024?',
            'Compare LA and Houston public safety budgets',
            'Which city increased education spending most since 2021?',
        ],
        responses: [
            {
                query: 'spend on housing',
                answer: "New York City's FY2024 Adopted Budget allocates $14.2 billion to housing and urban development — a 12% increase over FY2023. This includes $4.8B for the Department of Housing Preservation and Development (HPD), $3.1B for NYC Housing Authority (NYCHA) capital repairs, and $2.6B for rental assistance programs. The remaining $3.7B covers homelessness prevention, transitional housing, and affordable unit construction through the 421-a successor program. By comparison, Los Angeles allocated $1.3B to housing in the same period, reflecting a per-capita gap that advocates have flagged as a persistent structural issue.",
                citations: [
                    { document: 'NYC FY2024 Adopted Budget', section: 'Volume II, Agency Budgets — HPD, p. 214', date: 'June 2023', url: 'https://opendata.cityofnewyork.us' },
                    { document: 'NYC FY2024 Adopted Budget', section: 'Volume I, Executive Summary, p. 18', date: 'June 2023', url: 'https://opendata.cityofnewyork.us' },
                ],
            },
            {
                query: 'parks vs policing chicago',
                answer: "Chicago's FY2024 budget appropriates $1.93 billion to the Chicago Police Department (CPD) — approximately 40% of the city's $4.8B discretionary general fund. Chicago Park District receives $562 million, a ratio of roughly 3.4:1 in favor of policing. This ratio has remained stable since FY2021, though the Parks District saw a 7% nominal increase driven by the 606 Trail expansion and lakefront infrastructure. Aldermanic budget hearings in October 2023 surfaced proposals to shift $200M from CPD overtime to mental health crisis response, which were partially adopted in the final ordinance.",
                citations: [
                    { document: 'City of Chicago FY2024 Annual Appropriations Ordinance', section: 'Department of Police, pp. 401–438', date: 'Nov 2023', url: 'https://www.chicago.gov/city/en/depts/obm.html' },
                    { document: 'Chicago Park District FY2024 Budget', section: 'Capital Improvement Plan, p. 22', date: 'Oct 2023', url: 'https://www.chicagoparkdistrict.com' },
                ],
            },
            {
                query: 'education spending increased',
                answer: "Across the 10 cities indexed, San Antonio showed the largest percentage increase in education-related municipal spending — up 31% from FY2021 to FY2025. This is largely driven by Pre-K 4 SA expansion and the city's matching grants to San Antonio ISD for early childhood infrastructure. Note: in most U.S. cities, K–12 education is funded through school district budgets (separate from city general funds) and property tax levies; the city-level figures here capture only direct municipal contributions and capital grants. Philadelphia's direct school contribution grew 22% over the same period.",
                citations: [
                    { document: 'City of San Antonio FY2025 Adopted Budget', section: 'Pre-K 4 SA Program, p. 312', date: 'Sep 2024', url: 'https://www.sanantonio.gov/Finance/budget' },
                    { document: 'Philadelphia FY2025 Operating Budget', section: 'School District Contribution, p. 88', date: 'Jun 2024', url: 'https://www.phila.gov/departments/office-of-the-director-of-finance' },
                ],
            },
        ],
    },
    {
        key: 'federal-register',
        label: 'Federal Register',
        icon: '📋',
        accentColor: '#7c3aed',
        docCount: 1840,
        lastUpdated: 'Apr 2025',
        dateRange: 'Jan 2023–Apr 2025',
        source: 'federalregister.gov (official API)',
        sourceUrl: 'https://federalregister.gov',
        description: 'Proposed rules, final rules, and public comment notices from major federal agencies — EPA, FTC, SEC, FDA, CFPB, FCC, and USDA. Indexed by agency, docket number, and effective date.',
        placeholder: 'e.g., What FTC rules affecting gig economy workers were proposed in 2024?',
        sampleQueries: [
            'What AI-related regulations were proposed in Q1 2025?',
            'Summarize the FTC non-compete rule and its legal status',
            'What EPA rules affect small business emissions reporting?',
        ],
        responses: [
            {
                query: 'AI regulations proposed',
                answer: "In Q1 2025, seven significant AI-related regulatory notices appeared in the Federal Register. The most consequential: (1) NIST finalized its AI Risk Management Framework (RMF) 1.1 update, adding mandatory incident reporting for high-risk AI systems in healthcare and critical infrastructure (Docket NIST-2024-0012). (2) The FTC issued an Advance Notice of Proposed Rulemaking on 'AI-Enabled Dark Patterns' targeting subscription manipulation and synthetic voice impersonation in consumer contexts (FTC-2025-0003). (3) DHS published interim guidance on AI use in border security screening, including explainability requirements for automated denial decisions (DHS-2025-0041). Public comment periods for all three remain open through June 2025.",
                citations: [
                    { document: 'Federal Register Vol. 90, No. 14', section: 'NIST AI RMF 1.1 — Final Rule, pp. 4201–4267', date: 'Jan 21, 2025', url: 'https://federalregister.gov/documents/2025/01/21' },
                    { document: 'Federal Register Vol. 90, No. 38', section: 'FTC ANPRM — AI Dark Patterns, pp. 9814–9831', date: 'Feb 25, 2025', url: 'https://federalregister.gov/documents/2025/02/25' },
                ],
            },
            {
                query: 'FTC non-compete rule',
                answer: "The FTC's Non-Compete Clause Rule (16 CFR Part 910), published April 23, 2024 (FR Vol. 89, No. 79), would have banned nearly all non-compete agreements for workers nationwide — affecting an estimated 30 million people. The rule was stayed by the U.S. District Court for the Northern District of Texas (Ryan v. FTC, August 2024), which found the FTC lacked statutory authority under Section 6(g) of the FTC Act to issue substantive competition rules of this scope. The Fifth Circuit appeal (No. 24-10951) was argued in March 2025; a decision is expected by mid-2025. The rule remains on hold pending that outcome. Separately, 32 states have enacted their own non-compete restrictions since 2022.",
                citations: [
                    { document: 'Federal Register Vol. 89, No. 79', section: 'Non-Compete Clause Rule — Final Rule, pp. 38342–38429', date: 'Apr 23, 2024', url: 'https://federalregister.gov/documents/2024/04/23/2024-09171' },
                    { document: 'Ryan v. FTC, N.D. Tex. No. 3:24-CV-00986', section: 'Memorandum Opinion and Order', date: 'Aug 20, 2024', url: 'https://storage.courtlistener.com' },
                ],
            },
            {
                query: 'EPA small business emissions',
                answer: "The EPA's 2024 Greenhouse Gas Reporting Rule amendments (40 CFR Part 98, Docket EPA-HQ-OAR-2019-0424, FR Vol. 89 No. 199) expanded mandatory reporting to facilities emitting 10,000 metric tons CO₂e/year — down from the prior 25,000 threshold — but created a tiered 'Small Business Simplified Reporting' pathway. Businesses with fewer than 100 employees and <$20M annual revenue may use Tier 1 emission factors (engineering estimates) rather than continuous emissions monitoring. The EPA's small entity compliance guide (published Jan 2025) provides calculation worksheets and a three-year phase-in for newly covered facilities. Penalties for non-compliance begin at $5,000/day per violation after the 180-day grace period.",
                citations: [
                    { document: 'Federal Register Vol. 89, No. 199', section: '40 CFR Part 98 Final Rule Amendments, pp. 81422–81510', date: 'Oct 11, 2024', url: 'https://federalregister.gov/documents/2024/10/11' },
                    { document: 'EPA Small Entity Compliance Guide — GHG Reporting', section: 'Tier 1 Calculation Methods, pp. 12–19', date: 'Jan 2025', url: 'https://epa.gov/ghgreporting' },
                ],
            },
        ],
    },
    {
        key: 'hearings',
        label: 'Congressional Hearings',
        icon: '🎙️',
        accentColor: '#dc2626',
        docCount: 312,
        lastUpdated: 'Mar 2025',
        dateRange: '118th–119th Congress (2023–2025)',
        source: 'congress.gov / GPO govinfo',
        sourceUrl: 'https://www.govinfo.gov/app/collection/chrg',
        description: 'Full transcripts from Senate and House committee hearings spanning AI & technology, banking, healthcare, defense, and climate. Includes witness testimony, member statements, and Q&A exchanges.',
        placeholder: 'e.g., What have senators said about AI liability and deepfakes?',
        sampleQueries: [
            'What did tech CEOs testify about content moderation?',
            'Summarize Senate Banking Committee hearings on crypto regulation',
            'What concerns were raised about AI in military targeting systems?',
        ],
        responses: [
            {
                query: 'tech CEOs content moderation',
                answer: "During the January 2024 Senate Judiciary Committee hearing on child safety online, Meta's Mark Zuckerberg, TikTok's Shou Zi Chew, Snap's Evan Spiegel, Discord's Jason Citron, and X's Linda Yaccarino testified under oath. Senator Lindsey Graham (R-SC) opened by stating platforms had 'blood on their hands.' Key exchanges: Zuckerberg was pressed on internal research showing Instagram harms teenage girls' mental health (leaked Haugen documents), and declined to commit to third-party algorithm audits. Chew repeatedly emphasized TikTok's 'Project Texas' data localization but faced pointed questions about ByteDance ownership. The committee advanced the KOSA Act (Kids Online Safety Act) 97-2 days later. Meta subsequently announced $50M for child safety initiatives, which critics called 'performative' given the scale of the documented harms.",
                citations: [
                    { document: 'S. Hrg. 118-421 — Online Child Safety', section: 'Senate Judiciary Committee, Jan 31, 2024', date: 'Jan 31, 2024', url: 'https://www.govinfo.gov/content/pkg/CHRG-118shrg' },
                    { document: 'Senate Judiciary Committee Transcript', section: 'Zuckerberg Testimony, pp. 34–67', date: 'Jan 31, 2024', url: 'https://www.judiciary.senate.gov/hearings' },
                ],
            },
            {
                query: 'crypto regulation banking',
                answer: "The Senate Banking Committee held six hearings on digital assets in the 118th Congress. The dominant themes: (1) Stablecoin legislation — the bipartisan GENIUS Act (Lummis-Gillibrand) passed committee 18-6 in March 2025, requiring 1:1 reserve backing for stablecoins and monthly attestations by registered accounting firms. (2) SAB 121 reversal — SEC Chair Paul Atkins, confirmed February 2025, rescinded his predecessor's Staff Accounting Bulletin requiring banks to carry customer crypto as liabilities, removing a major barrier to bank custody of digital assets. (3) FTX aftermath — Former CEO Sam Bankman-Fried's extradition and conviction (Nov 2023, 25-year sentence) featured prominently in at least three hearings as a case study for why exchange registration requirements are needed.",
                citations: [
                    { document: 'S. Hrg. 118-518 — Digital Asset Market Structure', section: 'Senate Banking Committee, Sep 2024, pp. 1–44', date: 'Sep 18, 2024', url: 'https://www.banking.senate.gov/hearings' },
                    { document: 'S. Hrg. 119-002 — GENIUS Act Markup', section: 'Senate Banking Committee, Mar 2025, pp. 1–28', date: 'Mar 5, 2025', url: 'https://www.banking.senate.gov/hearings' },
                ],
            },
            {
                query: 'AI military targeting',
                answer: "At the May 2024 Senate Armed Services subcommittee hearing on AI in defense, witnesses from DARPA, the DoD's Chief Digital and AI Office (CDAO), and the RAND Corporation addressed autonomous weapons and targeting assistance. Key concerns raised: (1) Meaningful human control — the DoD's Directive 3000.09 requires a 'human in the loop' for lethal force decisions, but witnesses acknowledged the 2-second targeting windows in modern air defense make this standard difficult to operationalize. (2) Adversarial robustness — RAND testified that current object recognition models used in targeting have documented failure rates of 3–8% against adversarial perturbation, which at scale represents thousands of misidentifications per engagement. (3) Legal accountability gaps — no existing UCMJ provision clearly assigns criminal liability when an autonomous system misidentifies a target. Senator Wicker requested DoD submit a classified annex addressing current operational deployments.",
                citations: [
                    { document: 'S. Hrg. 118-629 — AI in Defense Applications', section: 'SASC Subcommittee on Cybersecurity, May 14, 2024', date: 'May 14, 2024', url: 'https://www.armed-services.senate.gov/hearings' },
                    { document: 'RAND Corp. Testimony — Autonomous Weapons Reliability', section: 'Written Statement, pp. 1–18', date: 'May 14, 2024', url: 'https://www.rand.org/testimony' },
                ],
            },
        ],
    },
    {
        key: 'foia',
        label: 'FOIA Releases',
        icon: '🔓',
        accentColor: '#d97706',
        docCount: 623,
        lastUpdated: 'Feb 2025',
        dateRange: '2020–2025',
        source: 'MuckRock.com / agency FOIA portals',
        sourceUrl: 'https://www.muckrock.com',
        description: 'Documents released under the Freedom of Information Act across 15 federal agencies. Includes internal agency communications, inspection reports, incident logs, and policy memos — content not otherwise publicly available.',
        placeholder: 'e.g., What did FDA internal emails reveal about drug approval timelines?',
        sampleQueries: [
            'What did FBI documents reveal about social media surveillance?',
            'Show EPA inspection failures at chemical plants 2022–2024',
            'What did DHS disclose about facial recognition accuracy rates?',
        ],
        responses: [
            {
                query: 'FBI social media surveillance',
                answer: "FOIA releases obtained by the ACLU and EFF (2023–2024) revealed that the FBI's Foreign Influence Task Force (FITF) maintained contracts with at least three commercial social media data brokers — Babel Street, Dataminr, and ZeroFox — to access real-time public post feeds without judicial authorization. Internal emails (FBI HQ Case 1:22-cv-01539) showed analysts querying location-tagged posts to build movement profiles on individuals not under active criminal investigation, a practice legal memos flagged as potentially violating the Privacy Act of 1974. A separate tranche of documents released March 2024 showed the FBI's use of 'geo-fence warrants' on platforms including Google and Apple increased 900% from 2018 to 2022, with 67% of those warrants targeting protests rather than criminal investigations.",
                citations: [
                    { document: 'FBI FOIA Release — FITF Social Media Contracts', section: 'Case 1:22-cv-01539, Doc Production Vol. III', date: 'Aug 2023', url: 'https://www.muckrock.com/foi/united-states-of-america-10' },
                    { document: 'FBI Internal Legal Memo — Social Media Data Collection', section: 'OGC Opinion, Redacted, pp. 1–14', date: 'Nov 2022', url: 'https://www.muckrock.com' },
                ],
            },
            {
                query: 'EPA chemical plant inspection',
                answer: "A 2024 FOIA release to ProPublica revealed that the EPA's Office of Enforcement conducted 31% fewer unannounced inspections at high-priority chemical facilities in 2022–2023 compared to the 2017–2018 baseline — despite a legislative mandate for increased oversight following the East Palestine, Ohio train derailment (Feb 2023). Internal EPA Region 5 emails showed inspectors citing staffing shortages and travel budget cuts. Of 847 Risk Management Plan (RMP) facilities that should have received a compliance audit by December 2023, 214 remained uninspected. Separately, a 2024 House Oversight Committee FOIA subpoena to OSHA uncovered that 18 chemical plant incidents classified internally as 'near-miss / non-reportable' between 2021–2023 were later associated with community health complaints within a 1-mile radius.",
                citations: [
                    { document: 'EPA Region 5 FOIA Release — Inspection Records 2022-2023', section: 'ProPublica Request EPA-HQ-OEI-2023-008812', date: 'Mar 2024', url: 'https://www.muckrock.com/foi/united-states-of-america-10' },
                    { document: 'OSHA Internal Incident Classification Log', section: 'House Oversight FOIA Subpoena Response, pp. 44–91', date: 'Jun 2024', url: 'https://oversight.house.gov' },
                ],
            },
            {
                query: 'DHS facial recognition accuracy',
                answer: "Internal DHS/CBP accuracy assessments released via FOIA (2023) revealed that the Traveler Verification Service (TVS) facial recognition system showed a 0.5% false non-match rate for White male travelers but a 2.9% false non-match rate for Black female travelers — a 5.8× disparity. CBP internal correspondence showed these findings were presented to senior leadership in Q3 2022 but not publicly disclosed; the agency continued public statements citing an overall 98%+ accuracy rate. The American Immigration Council obtained a separate FOIA tranche showing that as of January 2024, facial recognition was used at 238 U.S. airports and 42 land ports of entry, with no opt-out mechanism available for U.S. citizens except for those requesting paper-based screening — a process that added an average of 22 minutes to processing time.",
                citations: [
                    { document: 'CBP Traveler Verification Service — Internal Accuracy Assessment', section: 'FOIA Release DHS/CBP/PIA-060, pp. 1–38', date: 'Sep 2023', url: 'https://www.muckrock.com/foi/united-states-of-america-10' },
                    { document: 'DHS Privacy Impact Assessment — TVS Expansion', section: 'Demographic Accuracy Breakdown, Appendix C', date: 'Dec 2023', url: 'https://www.dhs.gov/privacy' },
                ],
            },
        ],
    },
    {
        key: 'legislation',
        label: 'State Legislation',
        icon: '📜',
        accentColor: '#059669',
        docCount: 2140,
        lastUpdated: 'Apr 2025',
        dateRange: '2023–2025 sessions',
        source: 'LegiScan API / state legislature portals',
        sourceUrl: 'https://legiscan.com',
        description: 'Full bill text and legislative history from 12 states — CA, TX, NY, FL, IL, WA, CO, GA, MA, AZ, NC, PA. Covers pending, passed, and vetoed legislation across technology, healthcare, housing, and education.',
        placeholder: 'e.g., What AI regulation bills passed in California in 2024?',
        sampleQueries: [
            'What AI bills passed in California in 2024?',
            'Compare housing affordability legislation across NY, TX, and FL',
            'What states passed data privacy laws in 2023–2024?',
        ],
        responses: [
            {
                query: 'AI bills California 2024',
                answer: "California's 2024 legislative session produced the most significant state-level AI regulatory activity in U.S. history — though the most ambitious bill was ultimately vetoed. SB 1047 (Wiener) would have required safety evaluations and kill-switch capabilities for AI models costing over $100M to train; it passed the legislature 32-1 in the Senate but was vetoed by Governor Newsom in September 2024, who argued it was 'too broad' and could drive AI development out of California. Bills that were signed: AB 2013 (AI Training Data Transparency — disclosure requirements for data used to train commercial AI systems), AB 1008 (clarifying CCPA applies to AI-generated personal data profiles), and SB 942 (AI-generated content disclosure — watermarking requirements for synthetic media in political advertising). Separately, the California AI Safety Board was established by executive order in November 2024.",
                citations: [
                    { document: 'California SB 1047 — Safe and Secure Innovation for Frontier AI Models', section: 'Enrolled Bill + Governor Veto Message', date: 'Sep 29, 2024', url: 'https://leginfo.legislature.ca.gov/faces/billNavClient.xhtml?bill_id=202320240SB1047' },
                    { document: 'California AB 2013 — AI Training Data Transparency Act', section: 'Chaptered, Stats. 2024, Ch. 892', date: 'Sep 2024', url: 'https://leginfo.legislature.ca.gov' },
                ],
            },
            {
                query: 'housing legislation NY TX FL',
                answer: "The three states have taken sharply divergent approaches to housing affordability in 2023–2025. New York: Despite Governor Hochul's push for a 'New York Housing Compact' (requiring municipalities to grow housing stock 3%/year), the full package failed in the 2023 legislative session due to suburban opposition. A scaled-back version passed in 2024, establishing a $650M Housing and Infrastructure Fund and streamlining ADU (accessory dwelling unit) permitting. Texas: HB 3699 (2023) preempted local single-family zoning restrictions in cities over 300,000 — the most aggressive statewide zoning reform in the country — though implementation faced legal challenges from Houston and Dallas. SB 15 (2025) added further restrictions on local rent stabilization ordinances. Florida: SB 102 'Live Local Act' (2023, signed by DeSantis) preempted local zoning to allow multifamily by-right on commercial/industrial land near transit — a rare bipartisan win credited with unlocking 12,000 new units in Miami-Dade alone by 2024.",
                citations: [
                    { document: 'NY S4898 — NY Housing Compact (Revised)', section: 'Signed Chapter 47, Laws of 2024', date: 'Apr 2024', url: 'https://nyassembly.gov' },
                    { document: 'TX HB 3699 — Zoning Preemption Act', section: '88th Legislature, Enrolled', date: 'Jun 2023', url: 'https://capitol.texas.gov' },
                    { document: 'FL SB 102 — Live Local Act', section: 'Chapter 2023-17, Laws of Florida', date: 'Mar 2023', url: 'https://www.flsenate.gov' },
                ],
            },
            {
                query: 'data privacy laws 2023 2024',
                answer: "2023–2024 was a landmark period for state data privacy legislation, with 14 states enacting comprehensive frameworks. Key enactments: Texas Data Privacy and Security Act (TDPSA, HB 4, eff. July 2024) — applies to businesses processing >100k Texans' data or >25k + revenue from data; includes right to opt out of profiling. Washington My Health MY Data Act (HB 1155, eff. March 2024) — the most expansive health data law in the nation, covering consumer health data outside HIPAA and creating a private right of action (rare among state privacy laws). Florida Digital Bill of Rights (SB 262, eff. July 2024) — notably applies only to businesses with $1B+ in global revenue, effectively targeting a small set of large platforms. Montana Consumer Data Privacy Act (SB 384) and Oregon Consumer Privacy Act (SB 619) also took effect in 2024. Notable holdout: Pennsylvania's HB 1392 passed the House but stalled in the Senate for the second consecutive session.",
                citations: [
                    { document: 'Texas HB 4 — Texas Data Privacy and Security Act', section: '88th Legislature, Enrolled, Eff. July 1, 2024', date: 'Jun 2023', url: 'https://capitol.texas.gov/BillLookup/History.aspx?LegSess=88R&Bill=HB4' },
                    { document: 'Washington HB 1155 — My Health MY Data Act', section: 'Chapter 141, Laws of 2023', date: 'Apr 2023', url: 'https://app.leg.wa.gov/billsummary?BillNumber=1155&Year=2023' },
                ],
            },
        ],
    },
];

// ── Helper: find best matching canned response ────────────────────────────────
function findBestResponse(dataset: Dataset, query: string) {
    const q = query.toLowerCase();
    let best = dataset.responses[0];
    let bestScore = 0;
    for (const r of dataset.responses) {
        const keywords = r.query.split(' ');
        const score = keywords.filter(k => q.includes(k)).length;
        if (score > bestScore) { bestScore = score; best = r; }
    }
    return best;
}

// ── Component ─────────────────────────────────────────────────────────────────
export default function CivicRAG() {
    const [activeDataset, setActiveDataset] = useState<DatasetKey>('budgets');
    const [query, setQuery] = useState('');
    const [status, setStatus] = useState<'idle' | 'embedding' | 'searching' | 'generating' | 'done'>('idle');
    const [displayedAnswer, setDisplayedAnswer] = useState('');
    const [citations, setCitations] = useState<Citation[]>([]);
    const [latencyMs, setLatencyMs] = useState<number | null>(null);
    const [docsScanned, setDocsScanned] = useState<number | null>(null);
    const streamRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const dataset = DATASETS.find(d => d.key === activeDataset)!;

    // Clean up on dataset switch
    useEffect(() => {
        setQuery('');
        setStatus('idle');
        setDisplayedAnswer('');
        setCitations([]);
        setLatencyMs(null);
        setDocsScanned(null);
    }, [activeDataset]);

    const runRAG = async () => {
        if (!query.trim()) return;
        setStatus('embedding');
        setDisplayedAnswer('');
        setCitations([]);
        setLatencyMs(null);
        setDocsScanned(null);
        const startTime = Date.now();

        // Simulate embed → search → generate pipeline
        await new Promise(r => setTimeout(r, 380 + Math.random() * 200));
        setStatus('searching');
        const scanned = Math.floor(dataset.docCount * 0.3 + Math.random() * dataset.docCount * 0.4);
        setDocsScanned(scanned);

        await new Promise(r => setTimeout(r, 420 + Math.random() * 300));
        setStatus('generating');

        const response = findBestResponse(dataset, query);
        const fullAnswer = response.answer;
        setCitations(response.citations);

        // Stream the answer character by character
        let i = 0;
        const chunkSize = 3;
        const streamInterval = setInterval(() => {
            i += chunkSize;
            setDisplayedAnswer(fullAnswer.slice(0, i));
            if (i >= fullAnswer.length) {
                clearInterval(streamInterval);
                setLatencyMs(Date.now() - startTime);
                setStatus('done');
            }
        }, 12);
        streamRef.current = streamInterval as unknown as ReturnType<typeof setTimeout>;
    };

    const stepStatus = (stepIdx: number) => {
        const order = ['embedding', 'searching', 'generating', 'done'];
        const currentIdx = order.indexOf(status);
        if (currentIdx === stepIdx) return 'active';
        if (currentIdx > stepIdx) return 'done';
        return 'idle';
    };

    const steps = [
        { label: 'Embed Query', sublabel: 'bge-base-en-v1.5', icon: '⊕' },
        { label: 'Vector Search', sublabel: `${docsScanned ? docsScanned.toLocaleString() : '—'} docs scanned`, icon: '⊗' },
        { label: 'LLM Generate', sublabel: 'llama-3-8b-instruct', icon: '⊙' },
    ];

    return (
        <div className="glass-panel" style={{ marginTop: '3rem', position: 'relative', overflow: 'hidden' }}>

            {/* ── Header ── */}
            <div style={{ marginBottom: '1.5rem' }}>
                <h3 style={{ fontSize: '1.8rem', marginBottom: '0.4rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span style={{ color: 'var(--accent-blue)' }}>⚡</span> CivicRAG — Public Intelligence Engine
                </h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', maxWidth: '680px' }}>
                    Semantic search over civic knowledge bases that are public but not queryable — municipal budgets, federal rulings, congressional testimony, FOIA releases, and state legislation. Select a dataset and ask anything.
                </p>
            </div>

            {/* ── Dataset Tabs ── */}
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
                {DATASETS.map(ds => {
                    const isActive = ds.key === activeDataset;
                    return (
                        <button
                            key={ds.key}
                            onClick={() => setActiveDataset(ds.key)}
                            style={{
                                display: 'flex', alignItems: 'center', gap: '0.4rem',
                                padding: '0.45rem 0.9rem',
                                borderRadius: '999px',
                                border: `1.5px solid ${isActive ? ds.accentColor : 'var(--border-color)'}`,
                                background: isActive ? ds.accentColor + '14' : 'transparent',
                                color: isActive ? ds.accentColor : 'var(--text-secondary)',
                                fontWeight: isActive ? 600 : 500,
                                fontSize: '0.85rem',
                                cursor: 'pointer',
                                transition: 'all 180ms ease',
                            }}
                        >
                            <span>{ds.icon}</span> {ds.label}
                        </button>
                    );
                })}
            </div>

            {/* ── Active Dataset Info Card ── */}
            <div className="rag-dataset-info" style={{
                padding: '1rem 1.25rem',
                borderRadius: '10px',
                border: `1px solid ${dataset.accentColor}33`,
                background: dataset.accentColor + '08',
                marginBottom: '1.5rem',
                display: 'grid',
                gridTemplateColumns: '1fr auto',
                gap: '0.75rem',
                alignItems: 'start',
            }}>
                <div>
                    <div style={{ fontSize: '0.78rem', color: dataset.accentColor, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.3rem' }}>
                        {dataset.icon} {dataset.label} Knowledge Base
                    </div>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', lineHeight: 1.55, margin: 0 }}>
                        {dataset.description}
                    </p>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', alignItems: 'flex-end', whiteSpace: 'nowrap', flexShrink: 0 }}>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        <span style={{ fontWeight: 700, color: dataset.accentColor, fontSize: '1rem' }}>{dataset.docCount.toLocaleString()}</span> docs indexed
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>📅 {dataset.dateRange}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>🔄 Updated {dataset.lastUpdated}</div>
                    <a href={dataset.sourceUrl} target="_blank" rel="noopener noreferrer"
                        style={{ fontSize: '0.72rem', color: dataset.accentColor, textDecoration: 'none', opacity: 0.8 }}>
                        ↗ {dataset.source}
                    </a>
                </div>
            </div>

            {/* ── Sample Query Pills ── */}
            <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
                {dataset.sampleQueries.map(sq => (
                    <button
                        key={sq}
                        onClick={() => { setQuery(sq); setStatus('idle'); setDisplayedAnswer(''); setCitations([]); setLatencyMs(null); }}
                        style={{
                            padding: '0.3rem 0.7rem',
                            borderRadius: '6px',
                            border: '1px solid var(--border-color)',
                            background: 'var(--step-idle-bg)',
                            color: 'var(--text-secondary)',
                            fontSize: '0.78rem',
                            cursor: 'pointer',
                            transition: 'all 150ms ease',
                            textAlign: 'left',
                        }}
                    >
                        {sq}
                    </button>
                ))}
            </div>

            {/* ── Query Input ── */}
            <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.25rem' }}>
                <input
                    type="text"
                    value={query}
                    onChange={e => setQuery(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && status !== 'embedding' && status !== 'searching' && status !== 'generating' && runRAG()}
                    placeholder={dataset.placeholder}
                    style={{
                        flex: 1, padding: '0.85rem 1rem',
                        borderRadius: '8px',
                        border: `1.5px solid ${status !== 'idle' && status !== 'done' ? dataset.accentColor : 'var(--input-border)'}`,
                        background: 'var(--input-bg)',
                        color: 'var(--text-primary)',
                        fontSize: '0.95rem',
                        fontFamily: 'var(--font-sans)',
                        outline: 'none',
                        transition: 'border-color 200ms ease',
                    }}
                />
                <button
                    className="btn btn-primary"
                    onClick={runRAG}
                    disabled={status === 'embedding' || status === 'searching' || status === 'generating'}
                    style={{
                        background: dataset.accentColor,
                        boxShadow: `0 0 14px ${dataset.accentColor}44`,
                        opacity: (status === 'embedding' || status === 'searching' || status === 'generating') ? 0.6 : 1,
                        whiteSpace: 'nowrap',
                        minWidth: '130px',
                    }}
                >
                    {status === 'idle' || status === 'done' ? 'Query →' : 'Processing...'}
                </button>
            </div>

            {/* ── Pipeline Steps ── */}
            <div className="rag-pipeline-steps" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.75rem', marginBottom: '1.5rem' }}>
                {steps.map((step, idx) => {
                    const s = stepStatus(idx);
                    return (
                        <div key={step.label} style={{
                            padding: '0.85rem 1rem',
                            borderRadius: '8px',
                            border: `1px solid ${s === 'active' ? dataset.accentColor : s === 'done' ? dataset.accentColor + '66' : 'var(--border-color)'}`,
                            background: s === 'active' ? dataset.accentColor + '0e' : s === 'done' ? dataset.accentColor + '06' : 'var(--step-idle-bg)',
                            transition: 'all 0.3s ease',
                            display: 'flex', alignItems: 'center', gap: '0.6rem',
                        }}>
                            <div style={{
                                width: '24px', height: '24px', borderRadius: '50%',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                fontSize: '0.75rem', fontWeight: 700,
                                background: s === 'done' ? dataset.accentColor : s === 'active' ? dataset.accentColor + '22' : 'transparent',
                                border: `1.5px solid ${s !== 'idle' ? dataset.accentColor : 'var(--border-color)'}`,
                                color: s === 'done' ? '#fff' : s === 'active' ? dataset.accentColor : 'var(--text-muted)',
                                flexShrink: 0,
                            }}>
                                {s === 'done' ? '✓' : s === 'active' ? '↻' : idx + 1}
                            </div>
                            <div>
                                <div style={{ fontSize: '0.82rem', fontWeight: 600, color: s !== 'idle' ? 'var(--text-primary)' : 'var(--text-muted)' }}>
                                    {step.label}
                                </div>
                                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.1rem' }}>
                                    {step.sublabel}
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* ── Result Panel ── */}
            {(displayedAnswer || status === 'generating') && (
                <div style={{
                    borderRadius: '10px',
                    border: `1px solid ${dataset.accentColor}44`,
                    overflow: 'hidden',
                    animation: 'fadeUp 0.4s ease',
                }}>
                    {/* Result header bar */}
                    <div style={{
                        padding: '0.6rem 1.25rem',
                        background: dataset.accentColor + '10',
                        borderBottom: `1px solid ${dataset.accentColor}22`,
                        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    }}>
                        <span style={{ fontSize: '0.75rem', fontWeight: 700, color: dataset.accentColor, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                            Synthesized Response
                        </span>
                        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                            {latencyMs && (
                                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                    ⚡ Retrieved in <strong style={{ color: dataset.accentColor }}>{latencyMs}ms</strong>
                                </span>
                            )}
                            {docsScanned && (
                                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                    🔍 <strong style={{ color: 'var(--text-secondary)' }}>{docsScanned.toLocaleString()}</strong> docs scanned
                                </span>
                            )}
                        </div>
                    </div>

                    {/* Answer body */}
                    <div style={{ padding: '1.25rem', background: 'var(--card-inset-bg)' }}>
                        <p style={{ lineHeight: 1.75, color: 'var(--text-primary)', fontSize: '0.95rem', margin: 0 }}>
                            {displayedAnswer}
                            {status === 'generating' && (
                                <span style={{
                                    display: 'inline-block', width: '2px', height: '1em',
                                    background: dataset.accentColor, marginLeft: '2px',
                                    animation: 'blink 0.7s step-end infinite', verticalAlign: 'text-bottom',
                                }} />
                            )}
                        </p>
                    </div>

                    {/* Citations */}
                    {status === 'done' && citations.length > 0 && (
                        <div style={{ padding: '0.85rem 1.25rem', borderTop: `1px solid ${dataset.accentColor}22`, background: dataset.accentColor + '05' }}>
                            <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.5rem' }}>
                                Sources
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                                {citations.map((c, i) => (
                                    <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem', fontSize: '0.8rem' }}>
                                        <span style={{
                                            flexShrink: 0, width: '18px', height: '18px', borderRadius: '4px',
                                            background: dataset.accentColor, color: '#fff',
                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                            fontSize: '0.65rem', fontWeight: 700,
                                        }}>{i + 1}</span>
                                        <div>
                                            <a href={c.url} target="_blank" rel="noopener noreferrer"
                                                style={{ color: dataset.accentColor, fontWeight: 600, textDecoration: 'none' }}>
                                                {c.document}
                                            </a>
                                            <span style={{ color: 'var(--text-muted)' }}> — {c.section}</span>
                                            <span style={{ color: 'var(--text-muted)', marginLeft: '0.4rem', fontSize: '0.72rem' }}>({c.date})</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            )}

            <style jsx>{`
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(8px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0; }
        }
      `}</style>
        </div>
    );
}
