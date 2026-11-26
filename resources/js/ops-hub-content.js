export const slides = [
    { id: 'welcome', label: 'Orientation', title: 'Welcome' },
    { id: 'operating-model', label: 'Operating model', title: 'Where work lives' },
    { id: 'sitemap', label: 'Sitemap', title: 'Choose a section' },
    { id: 'onboarding', label: 'Onboarding', title: 'Your first six tasks' },
    { id: 'guides', label: 'Guides', title: 'Do the task. Record the result.' },
    { id: 'decision-tree', label: 'Decision tree', title: 'What should happen next?' },
    { id: 'flowchart', label: 'Flowchart', title: 'Follow the QA path' },
    { id: 'people', label: 'People', title: 'Who should I ask?' },
    { id: 'knowledge', label: 'Knowledge base', title: 'Quick answers and drafts' },
    { id: 'use-cases', label: 'Use cases', title: 'Start with a situation' },
    { id: 'review', label: 'Supervisor review', title: 'Before launch, confirm these' },
    { id: 'next-steps', label: 'Next steps', title: 'Your next move' },
];

export const guides = [
    {
        id: 'qa-pre-release',
        title: 'QA pre-release',
        priority: 'Draft · verify',
        category: 'Release coordination',
        summary: 'Move a ticket from development handoff to a confirmed QA result.',
        when: 'A ticket is ready for QA or its readiness is unclear.',
        roles: ['Developer PIC', 'QA PIC', 'Release PIC'],
        tools: 'Jira',
        steps: ['Check ticket status and test notes', 'Confirm readiness with the developer', 'Ask the QA PIC to test', 'Record the result in Jira', 'Confirm the release decision'],
    },
    {
        id: 'developer-tester-follow-up',
        title: 'Developer & tester follow-up',
        priority: 'Draft · verify',
        category: 'Status follow-up',
        summary: 'Get the current status, blocker and next check-in.',
        when: 'A ticket is stale, blocked or marked complete.',
        roles: ['Responsible PIC', 'Supervisor for escalation'],
        tools: 'Jira + agreed tracker',
        steps: ['Check the latest Jira update', 'Confirm the owner and blocker', 'Ask for status and ETA', 'Record the update and next check-in', 'Verify completion'],
    },
    {
        id: 'ticket-management',
        title: 'Ticket management',
        priority: 'Draft · verify',
        category: 'Work intake',
        summary: 'Find the ticket owner, status and next action.',
        when: 'A new ticket arrives or its status is unclear.',
        roles: ['Ticket owner', 'Relevant PIC'],
        tools: 'Jira',
        steps: ['Read the request and acceptance criteria', 'Check status and current owner', 'Ask about missing details', 'Update Jira and confirm the next owner'],
    },
    {
        id: 'meeting-mom',
        title: 'Meeting & MoM',
        priority: 'Draft · verify',
        category: 'Team coordination',
        summary: 'Capture decisions with an owner and due date.',
        when: 'You are preparing for or documenting a meeting.',
        roles: ['Meeting organizer', 'Action owners'],
        tools: 'The team-approved document and communication channel',
        steps: ['Prepare agenda and attendees', 'Record decisions and action owners', 'Add due dates and share the MoM', 'Follow up on open actions'],
    },
    {
        id: 'device-inventory',
        title: 'Device inventory',
        priority: 'Draft · verify',
        category: 'Asset records',
        summary: 'Update the existing record for a device handover.',
        when: 'A device is assigned, returned or transferred.',
        roles: ['Inventory PIC', 'Device recipient'],
        tools: 'The existing inventory sheet',
        steps: ['Open the existing inventory row', 'Check device ID and assigned owner', 'Record the handover or change', 'Verify the saved status with the PIC'],
    },
];

export const onboardingItems = [
    { id: 'team', title: 'Find the task owner', guide: 'people' },
    { id: 'tickets', title: 'Check ticket status', guide: 'ticket-management' },
    { id: 'qa', title: 'Request QA', guide: 'qa-pre-release' },
    { id: 'follow-up', title: 'Ask for a task update', guide: 'developer-tester-follow-up' },
    { id: 'meetings', title: 'Record meeting actions', guide: 'meeting-mom' },
    { id: 'devices', title: 'Update device handover', guide: 'device-inventory' },
];

export const qaWorkflow = {
    id: 'qa-pre-release',
    title: 'QA pre-release',
    startNode: 'development-complete',
    status: 'Provisional example',
    nodes: [
        {
            id: 'development-complete', type: 'question', x: 40, y: 120,
            title: 'Development complete?', description: 'Check Jira. Ask the developer if status is unclear.',
            options: [
                { label: 'Yes', next: 'qa-readiness' },
                { label: 'No / unclear', next: 'contact-developer' },
            ],
        },
        {
            id: 'contact-developer', type: 'action', x: 300, y: 18,
            title: 'Ask the developer', description: 'Ask for status, blocker and ETA in the agreed channel.',
            next: 'check-development',
        },
        {
            id: 'check-development', type: 'question', x: 300, y: 164,
            title: 'Latest status?', description: 'Re-check Jira after the update.',
            options: [
                { label: 'In progress', next: 'follow-progress' },
                { label: 'Blocked', next: 'capture-blocker' },
                { label: 'Complete', next: 'qa-readiness' },
            ],
        },
        {
            id: 'follow-progress', type: 'action', x: 40, y: 328,
            title: 'Set a check-in', description: 'Agree when to check again. Record it in Jira.',
            next: 'check-development',
        },
        {
            id: 'capture-blocker', type: 'action', x: 560, y: 328,
            title: 'Clarify the blocker', description: 'Record what is blocked and ask the responsible PIC.',
            next: 'check-development',
        },
        {
            id: 'qa-readiness', type: 'question', x: 560, y: 106,
            title: 'Ready for QA?', description: 'Check acceptance criteria and test notes.',
            options: [
                { label: 'Yes', next: 'request-qa' },
                { label: 'Not yet', next: 'resolve-readiness' },
            ],
        },
        {
            id: 'resolve-readiness', type: 'action', x: 560, y: 478,
            title: 'Resolve missing details', description: 'Ask the relevant PIC for what is missing.',
            next: 'qa-readiness',
        },
        {
            id: 'request-qa', type: 'action', x: 820, y: 106,
            title: 'Request QA', description: 'Send the ticket and test notes to the QA PIC.',
            next: 'qa-result',
        },
        {
            id: 'qa-result', type: 'question', x: 1080, y: 208,
            title: 'What is the QA status?', description: 'Check the agreed QA tracker or Jira.',
            options: [
                { label: 'Not started', next: 'follow-qa' },
                { label: 'Testing', next: 'monitor-qa' },
                { label: 'Bug found', next: 'log-bug' },
                { label: 'Passed', next: 'confirm-release' },
            ],
        },
        {
            id: 'follow-qa', type: 'action', x: 1340, y: 18,
            title: 'Check the QA schedule', description: 'Ask the QA PIC for a start date; update Jira.',
            next: 'qa-result',
        },
        {
            id: 'monitor-qa', type: 'action', x: 1340, y: 166,
            title: 'Monitor testing', description: 'Check for a QA update, then choose the reported result.',
            next: 'qa-result',
        },
        {
            id: 'log-bug', type: 'action', x: 1340, y: 314,
            title: 'Record and notify', description: 'Log the bug as agreed. Notify the developer.',
            next: 'wait-for-fix',
        },
        {
            id: 'confirm-release', type: 'action', x: 1340, y: 474,
            title: 'Confirm release readiness', description: 'Record the QA result. Ask the release PIC to decide.',
            next: 'release-ready',
        },
        {
            id: 'wait-for-fix', type: 'question', x: 1080, y: 478,
            title: 'Is the fix ready?', description: 'Check with the developer PIC.',
            options: [
                { label: 'Not yet', next: 'await-fix' },
                { label: 'Yes', next: 'request-retest' },
            ],
        },
        {
            id: 'await-fix', type: 'action', x: 1340, y: 642,
            title: 'Wait for the fix', description: 'Use the agreed check-in time; follow the SOP.',
            next: 'wait-for-fix',
        },
        {
            id: 'request-retest', type: 'action', x: 820, y: 642,
            title: 'Request a retest', description: 'Send the fixed ticket to the QA PIC.',
            next: 'qa-result',
        },
        {
            id: 'release-ready', type: 'end', x: 1340, y: 754,
            title: 'Ready for next step', description: 'Follow the release PIC’s decision and team procedure.',
        },
    ],
};

export const peopleRoles = [
    {
        id: 'supervisor', name: 'Supervisor', team: 'Process owner / escalation',
        handles: 'Process questions, exceptions and escalation.',
        contactWhen: 'Steps are unclear or a decision is needed.',
        channel: 'Use the team-approved channel.',
    },
    {
        id: 'developer', name: 'Developer PIC', team: 'Development',
        handles: 'Progress, blockers, fixes and ETA.',
        contactWhen: 'Status is unclear, blocked or ready for QA.',
        channel: 'Send the ticket link in the agreed channel.',
    },
    {
        id: 'qa', name: 'QA PIC', team: 'Quality assurance',
        handles: 'QA schedule, test results and retests.',
        contactWhen: 'A ticket is ready for QA or needs a retest.',
        channel: 'Use the agreed QA request channel.',
    },
    {
        id: 'tester', name: 'Tester / task PIC', team: 'Testing / delivery',
        handles: 'Task progress, test results and completion.',
        contactWhen: 'A task needs an update or verification.',
        channel: 'Follow the documented follow-up steps.',
    },
    {
        id: 'maintainer', name: 'Content maintainer', team: 'Guidance ownership',
        handles: 'SOP changes and review dates.',
        contactWhen: 'A guide is unclear or out of date.',
        channel: 'Submit updates for process-owner review.',
    },
];

export const knowledgeTopics = {
    sop: {
        title: 'A repeatable SOP structure',
        description: 'Keep each procedure short and actionable.',
        items: ['When to use it', 'What you need first', 'Numbered actions', 'Owner and expected result', 'What to do if blocked', 'Process owner and review date'],
    },
    faq: {
        title: 'Frequently asked questions',
        description: 'Quick answers for common first-week questions.',
        items: [
            ['Where do ticket records live?', 'In Jira. This hub only explains the steps.'],
            ['Where do I record onboarding progress?', 'In the team’s existing tracker.'],
            ['Who do I ask if a step is unclear?', 'Check the role guide, then ask your supervisor.'],
            ['Are these workflow examples official?', 'No. Confirm them with the process owner.'],
        ],
    },
    templates: {
        title: 'Message starters',
        description: 'Copy, personalize and send through the agreed channel.',
        items: [
            { label: 'Progress check', text: 'Hi [name], checking in on [ticket/task]. Could you share the current status and any blocker or ETA? I’ll update [tracker] if needed. Thank you.' },
            { label: 'QA request', text: 'Hi [QA PIC], [ticket] has been confirmed ready for QA. Could you let me know the next step through our agreed process? Context: [link / summary]. Thank you.' },
            { label: 'Clarify a blocker', text: 'Hi [name], [ticket/task] appears blocked by [known detail]. Could you confirm the blocker and who should own the next step? I’ll follow the documented escalation guidance.' },
        ],
    },
};

export const useCases = [
    {
        id: 'find-guidance', tag: 'INTERN · TICKET', title: 'Find the next step',
        situation: 'A ticket arrives with no clear next action.',
        path: 'Guides → Ticket Management → update Jira.',
        outcome: 'One owner and one next action.',
    },
    {
        id: 'branching', tag: 'INTERN · QA', title: 'Handle a QA blocker',
        situation: 'Development is not complete.',
        path: 'QA decision tree → ask developer → set a check-in.',
        outcome: 'The blocker and next check are recorded.',
    },
    {
        id: 'directory', tag: 'INTERN · PEOPLE', title: 'Find who to ask',
        situation: 'A guide says “contact the PIC.”',
        path: 'People → check role → confirm the assigned person.',
        outcome: 'Contact the right owner through the approved channel.',
    },
    {
        id: 'template', tag: 'INTERN · MESSAGE', title: 'Write a follow-up',
        situation: 'You need a ticket update.',
        path: 'Knowledge Base → copy a draft → add ticket link and question.',
        outcome: 'A clear message you review and send.',
    },
    {
        id: 'onboarding', tag: 'INTERN · LEARNING', title: 'Continue onboarding',
        situation: 'You are unsure what to learn next.',
        path: 'Onboarding → choose a topic → open its guide.',
        outcome: 'Progress stays in the team tracker.',
    },
    {
        id: 'review', tag: 'SUPERVISOR · REVIEW', title: 'Validate a workflow',
        situation: 'A team process has changed.',
        path: 'Review each branch → confirm owners → approve the update.',
        outcome: 'Current guidance with a named owner and review date.',
    },
];
