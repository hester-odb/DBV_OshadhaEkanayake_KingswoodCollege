export function createSeedPledges() {
    return [
        {
            id: 'pledge-1',
            author: 'Maya Lin',
            message: 'When I see someone piled on in a group chat, I reach out privately and change the tone publicly.',
            category: 'upstander',
            cheers: 18,
            createdAt: '2026-12-10T09:30:00.000Z',
        },
        {
            id: 'pledge-2',
            author: 'Arjun Mehta',
            message: 'Before replying in anger, I pause for 60 seconds and ask: would I say this face-to-face?',
            category: 'empathy',
            cheers: 14,
            createdAt: '2026-12-11T14:15:00.000Z',
        },
        {
            id: 'pledge-3',
            author: 'Sofia Reyes',
            message: 'I never forward screenshots meant to embarrass a classmate—privacy is basic respect.',
            category: 'respect',
            cheers: 23,
            createdAt: '2026-12-12T18:45:00.000Z',
        },
    ];
}
export function createSeedCharters() {
    return [
        {
            id: 'charter-demo-1',
            shareCode: 'RES-DEMO01',
            ownerAlias: 'Resilia Starter Blueprint',
            rules: [
                {
                    id: 'rule-1',
                    category: 'privacy',
                    statement: 'Keep social profiles private and never post real-time school or home locations.',
                },
                {
                    id: 'rule-2',
                    category: 'boundaries',
                    statement: 'Ask permission before sharing any photo or video that includes friends.',
                },
                {
                    id: 'rule-3',
                    category: 'devices',
                    statement: 'Charge phones outside the bedroom after 10:00 PM for deeper sleep.',
                },
            ],
            createdAt: '2026-12-01T08:00:00.000Z',
        },
    ];
}
export function createSeedForensicCases() {
    return [
        {
            id: 'case-bank-alert',
            title: 'Urgent Account Suspension Notice',
            medium: 'email',
            difficulty: 'starter',
            senderOrSource: 'security@paypa1-verify-support.com',
            subjectOrHeadline: 'ACTION REQUIRED: Your account will be locked in 2 hours',
            timestampLabel: 'Today, 08:14 AM',
            segments: [
                {
                    id: 'seg-sender',
                    label: 'Sender Address',
                    text: 'From: PayPal Security <security@paypa1-verify-support.com>',
                },
                {
                    id: 'seg-greeting',
                    label: 'Greeting',
                    text: 'Dear Valued Customer,',
                },
                {
                    id: 'seg-body-1',
                    label: 'Alert Body',
                    text: 'Unusual login activity was detected on your wallet. Failure to confirm your identity within 2 hours will result in permanent suspension.',
                },
                {
                    id: 'seg-cta',
                    label: 'Verification Link',
                    text: 'Verify now at: http://paypa1-verify-support.com/restore-access',
                },
                {
                    id: 'seg-footer',
                    label: 'Reference Footer',
                    text: 'Case ID #88412 — Automated Security Notice',
                },
            ],
            clues: [
                {
                    segmentId: 'seg-sender',
                    reason: 'Look-alike domain ("paypa1" uses the digit 1 instead of L, and is not paypal.com).',
                },
                {
                    segmentId: 'seg-body-1',
                    reason: 'Artificial 2-hour panic deadline designed to rush you past rational verification.',
                },
                {
                    segmentId: 'seg-cta',
                    reason: 'Unencrypted HTTP link pointing to an external look-alike domain instead of the official app.',
                },
            ],
            takeaway: 'Always inspect the exact root domain and navigate directly via your saved bookmark or official app rather than email links.',
        },
        {
            id: 'case-parcel-sms',
            title: 'Unclaimed Delivery Fee SMS',
            medium: 'sms',
            difficulty: 'starter',
            senderOrSource: '+44 7700 900412',
            subjectOrHeadline: 'Parcel Delivery Hold Notification',
            timestampLabel: 'Yesterday, 06:42 PM',
            segments: [
                {
                    id: 'seg-num',
                    label: 'Sender Number',
                    text: 'Unknown mobile number: +44 7700 900412',
                },
                {
                    id: 'seg-msg',
                    label: 'Message Text',
                    text: 'Your package could not be delivered due to an unpaid $1.99 customs fee.',
                },
                {
                    id: 'seg-link',
                    label: 'Shortened Link',
                    text: 'Pay immediately to avoid return: bit.ly/post-fee-39x',
                },
                {
                    id: 'seg-note',
                    label: 'Carrier Note',
                    text: 'Reply STOP to opt out.',
                },
            ],
            clues: [
                {
                    segmentId: 'seg-num',
                    reason: 'Legitimate postal carriers rarely demand fees from random personal mobile numbers.',
                },
                {
                    segmentId: 'seg-link',
                    reason: 'Obfuscated URL shortener hides the real destination where card details are harvested.',
                },
            ],
            takeaway: 'Smishing (SMS phishing) uses tiny urgent fees ($1–$3) and URL shorteners to steal full payment card credentials.',
        },
        {
            id: 'case-viral-news',
            title: 'Viral Social Media Health Claim',
            medium: 'news',
            difficulty: 'intermediate',
            senderOrSource: 'DailyTruthPulse.info',
            subjectOrHeadline: 'SHOCKING: Scientists Admit Blue Light Glasses Erase 99% of Fatigue Overnight!',
            timestampLabel: 'Shared 42K times',
            segments: [
                {
                    id: 'seg-domain',
                    label: 'Publisher Domain',
                    text: 'Published on DailyTruthPulse.info (no editorial board or About page listed)',
                },
                {
                    id: 'seg-headline',
                    label: 'Headline Framing',
                    text: 'SHOCKING: Scientists Admit Blue Light Glasses Erase 99% of Fatigue Overnight!',
                },
                {
                    id: 'seg-quote',
                    label: 'Source Citation',
                    text: 'According to "top researchers in Europe," a single pair replaces sleep hygiene completely.',
                },
                {
                    id: 'seg-date',
                    label: 'Publication Timestamp',
                    text: 'Updated December 2026 • 3 min read',
                },
                {
                    id: 'seg-upsell',
                    label: 'Sponsored Offer',
                    text: 'Click below to buy our exclusive partner frames before they are banned!',
                },
            ],
            clues: [
                {
                    segmentId: 'seg-headline',
                    reason: 'Sensationalist ALL-CAPS trigger words ("SHOCKING") and impossible absolute claims ("99% overnight").',
                },
                {
                    segmentId: 'seg-quote',
                    reason: 'Vague attribution ("top researchers in Europe") with zero named institutions or peer-reviewed studies.',
                },
                {
                    segmentId: 'seg-upsell',
                    reason: 'Fear-of-missing-out ("before they are banned") tied directly to a product sales funnel.',
                },
            ],
            takeaway: 'Use lateral reading: check who runs the site, verify whether named peer-reviewed studies exist, and watch for miracle-cure sales pitches.',
        },
        {
            id: 'case-scholarship-dm',
            title: 'Instant Scholarship Grant Offer',
            medium: 'email',
            difficulty: 'advanced',
            senderOrSource: 'awards@edu-grant-foundation.org',
            subjectOrHeadline: 'Congratulations! You were pre-selected for a $2,500 Student Tech Grant',
            timestampLabel: 'Today, 11:05 AM',
            segments: [
                {
                    id: 'seg-org',
                    label: 'Sender Header',
                    text: 'awards@edu-grant-foundation.org (registered 4 days ago)',
                },
                {
                    id: 'seg-hook',
                    label: 'Award Notice',
                    text: 'Even though you did not apply, our committee selected your profile for a $2,500 tech stipend.',
                },
                {
                    id: 'seg-fee',
                    label: 'Claim Requirement',
                    text: 'To release funds, upload your government ID and pay a refundable $25 processing deposit via gift card.',
                },
                {
                    id: 'seg-support',
                    label: 'Contact Line',
                    text: 'Questions? Reply directly to this thread.',
                },
            ],
            clues: [
                {
                    segmentId: 'seg-org',
                    reason: 'Newly registered look-alike .org domain not tied to any accredited university or agency.',
                },
                {
                    segmentId: 'seg-hook',
                    reason: 'Unsolicited prize or grant that you never entered or applied for.',
                },
                {
                    segmentId: 'seg-fee',
                    reason: 'Demanding upfront payment via gift cards and sensitive ID documents is a hallmark advance-fee scam.',
                },
            ],
            takeaway: 'Real grants and scholarships never charge an upfront gift-card fee or award money without an application.',
        },
    ];
}
export function createSeedDetoxChallenges() {
    return [
        {
            id: 'detox-golden-hour',
            title: 'First-Hour Sunrise Shield',
            durationMinutes: 60,
            category: 'mindfulness',
            steps: [
                'Keep your phone in another room or on Airplane Mode for the first 45–60 minutes after waking.',
                'Drink water, stretch, and look at natural daylight before checking any notifications.',
                'Write down one priority before opening social feeds or messages.',
            ],
            benefit: 'Reduces morning cortisol spikes and stops reactive scrolling from hijacking your attention.',
        },
        {
            id: 'detox-walk-unplugged',
            title: '20-Minute Unplugged Walk',
            durationMinutes: 20,
            category: 'movement',
            steps: [
                'Step outside without headphones, podcasts, or checking step counters.',
                'Notice 5 colors, 4 textures, and 3 natural sounds along your route.',
                'Return with one fresh observation or idea written on paper.',
            ],
            benefit: 'Restores default-mode brain recovery and eases eye strain from near-field screens.',
        },
        {
            id: 'detox-table-stack',
            title: 'Screen-Free Meal Table',
            durationMinutes: 30,
            category: 'connection',
            steps: [
                'Place every device face-down in a basket or another room during lunch or dinner.',
                'Focus fully on taste, pace, and real-world conversation.',
                'Wait 10 minutes after finishing before picking devices back up.',
            ],
            benefit: 'Deepens presence with friends and family while improving mindful eating.',
        },
        {
            id: 'detox-analog-sketch',
            title: '15-Minute Paper Sketch or Journal',
            durationMinutes: 15,
            category: 'creativity',
            steps: [
                'Grab a blank sheet of paper and pen—no tabs, no notifications.',
                'Doodle, mind-map a project, or write three things you appreciated today.',
                'Keep the page visible on your desk as an analog anchor.',
            ],
            benefit: 'Engages tactile creativity without algorithmic comparison or feed pressure.',
        },
        {
            id: 'detox-gray-evening',
            title: 'Sunset Grayscale & Dock',
            durationMinutes: 45,
            category: 'mindfulness',
            steps: [
                'Turn on grayscale display mode 45 minutes before bed to reduce dopamine color hooks.',
                'Plug your phone in across the room instead of beside your pillow.',
                'Read a physical book or listen to calm audio until sleepy.',
            ],
            benefit: 'Protects melatonin onset and cuts late-night doomscrolling dramatically.',
        },
        {
            id: 'detox-20-20-20',
            title: 'Micro Eye & Posture Reset',
            durationMinutes: 5,
            category: 'movement',
            steps: [
                'Every 20 minutes of study, look 20 feet away for 20 seconds.',
                'Roll your shoulders back 5 times and take 4 slow belly breaths.',
                'Drink a glass of water before resuming work.',
            ],
            benefit: 'Prevents digital eye fatigue, neck tension, and cognitive tunnel vision.',
        },
    ];
}
