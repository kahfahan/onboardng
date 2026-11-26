import './bootstrap';
import {
    guides,
    knowledgeTopics,
    onboardingItems,
    peopleRoles,
    qaWorkflow,
    slides,
    useCases,
} from './ops-hub-content';

const stage = document.querySelector('#slideStage');
const body = document.body;
const ui = {
    eyebrow: document.querySelector('#slideEyebrow'),
    counter: document.querySelector('#slideCounter'),
    fill: document.querySelector('#progressFill'),
    progress: document.querySelector('.progress-track'),
    progressTitle: document.querySelector('#progressTitle'),
    theme: document.querySelector('#themeSelect'),
    liveMessage: document.querySelector('#liveMessage'),
    autoplayButton: document.querySelector('[data-action="autoplay"]'),
    fullscreenButton: document.querySelector('[data-action="fullscreen"]'),
};

const state = {
    currentSlide: 0,
    autoplay: false,
    timer: null,
    selectedGuide: guides[0].id,
    onboardingDone: new Set(),
    decisionHistory: [{ id: qaWorkflow.startNode, via: '' }],
    selectedFlowNode: qaWorkflow.startNode,
    flowZoom: 100,
    selectedRole: peopleRoles[0].id,
    knowledgeTab: 'sop',
    selectedUseCase: useCases[0].id,
    toastTimer: null,
};

const slideById = Object.fromEntries(slides.map((slide, index) => [slide.id, index]));
const qaNodeById = Object.fromEntries(qaWorkflow.nodes.map((node) => [node.id, node]));
const workflowNodeWidth = 180;
const workflowNodeHeight = 78;
const autoplayDelay = 7800;

function escapeHtml(value) {
    return String(value)
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#39;');
}

function validateWorkflow(workflow) {
    const nodeIds = new Set(workflow.nodes.map((node) => node.id));
    if (nodeIds.size !== workflow.nodes.length || !nodeIds.has(workflow.startNode)) {
        throw new Error(`Workflow "${workflow.id}" has duplicate node IDs or an invalid start node.`);
    }

    for (const node of workflow.nodes) {
        const nextIds = node.type === 'question' ? node.options.map((option) => option.next) : node.next ? [node.next] : [];
        if (node.type === 'question' && node.options.length < 2) {
            throw new Error(`Question "${node.id}" must provide at least two choices.`);
        }
        if (node.type !== 'end' && nextIds.length === 0) {
            throw new Error(`Workflow node "${node.id}" has no next step.`);
        }
        for (const nextId of nextIds) {
            if (!nodeIds.has(nextId)) {
                throw new Error(`Workflow node "${node.id}" points to missing node "${nextId}".`);
            }
        }
    }

    const visited = new Set();
    const visit = (nodeId) => {
        if (visited.has(nodeId)) return;
        visited.add(nodeId);
        const node = qaNodeById[nodeId];
        const nextIds = node.type === 'question' ? node.options.map((option) => option.next) : node.next ? [node.next] : [];
        nextIds.forEach(visit);
    };
    visit(workflow.startNode);
    if (visited.size !== workflow.nodes.length) {
        throw new Error(`Workflow "${workflow.id}" contains unreachable nodes.`);
    }
}

validateWorkflow(qaWorkflow);

function showToast(message) {
    window.clearTimeout(state.toastTimer);
    document.querySelector('.toast')?.remove();
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.setAttribute('role', 'status');
    toast.textContent = message;
    document.body.append(toast);
    ui.liveMessage.textContent = message;
    state.toastTimer = window.setTimeout(() => toast.remove(), 3200);
}

function slideHeading(slide, description, bodyMarkup, eyebrow = slide.label) {
    return `
        <section class="slide-content">
            <header class="slide-heading">
                <div class="eyebrow">${escapeHtml(eyebrow)}</div>
                <h1 class="slide-title">${escapeHtml(slide.title)}</h1>
                <p class="slide-lead">${description}</p>
            </header>
            ${bodyMarkup}
        </section>`;
}

function renderWelcome() {
    return `
        <section class="slide-content">
            <div class="hero-layout">
                <div class="hero-copy">
                    <div class="hero-kicker"><span class="live-dot" aria-hidden="true"></span> Your first weeks, made clear</div>
                    <h1 class="hero-title">Make the next move <span>clear.</span></h1>
                    <p class="slide-lead">Quick steps for people, handoffs and everyday work.</p>
                    <div class="hero-note">For interns learning the team’s workflows</div>
                </div>
                <div class="hero-art" aria-hidden="true">
                    <svg class="hero-illustration" viewBox="0 0 540 290" xmlns="http://www.w3.org/2000/svg">
                        <defs>
                            <linearGradient id="bookCover" x1="0" y1="0" x2="1" y2="1">
                                <stop offset="0" stop-color="#f1e6ff"/>
                                <stop offset="1" stop-color="#cce7ff"/>
                            </linearGradient>
                            <linearGradient id="crayonBody" x1="0" y1="0" x2="1" y2="1">
                                <stop offset="0" stop-color="#d3f6e3"/>
                                <stop offset="1" stop-color="#92d7b3"/>
                            </linearGradient>
                            <filter id="objectShadow" x="-30%" y="-30%" width="160%" height="170%">
                                <feDropShadow dx="0" dy="10" stdDeviation="9" flood-color="#3b3d41" flood-opacity=".14"/>
                            </filter>
                        </defs>
                        <ellipse cx="273" cy="262" rx="112" ry="12" fill="#3b3d41" opacity=".08"/>
                        <g filter="url(#objectShadow)" transform="rotate(-7 270 150)">
                            <rect x="174" y="58" width="202" height="184" rx="25" fill="#c2e9ff"/>
                            <rect x="184" y="48" width="190" height="181" rx="24" fill="#ffffff"/>
                            <rect x="194" y="58" width="180" height="172" rx="20" fill="url(#bookCover)"/>
                            <path d="M213 81h19v125h-19a7 7 0 0 1-7-7V88a7 7 0 0 1 7-7Z" fill="#ffffff" opacity=".58"/>
                            <path d="M226 81v125" stroke="#ffffff" stroke-width="3" stroke-linecap="round" opacity=".78"/>
                            <rect x="250" y="95" width="92" height="25" rx="12.5" fill="#ffffff" opacity=".82"/>
                            <text x="296" y="111" fill="#535862" font-family="Segoe UI, sans-serif" font-size="10" font-weight="600" text-anchor="middle" letter-spacing="1">FIELD GUIDE</text>
                            <circle cx="270" cy="154" r="20" fill="#fff2be"/>
                            <circle cx="263" cy="151" r="2" fill="#181d27"/>
                            <circle cx="277" cy="151" r="2" fill="#181d27"/>
                            <path d="M263 160q7 8 14 0" fill="none" stroke="#181d27" stroke-width="2" stroke-linecap="round"/>
                            <path d="M246 192h96" stroke="#ffffff" stroke-width="4" stroke-linecap="round" opacity=".9"/>
                            <path d="M246 203h67" stroke="#ffffff" stroke-width="4" stroke-linecap="round" opacity=".72"/>
                        </g>
                        <g filter="url(#objectShadow)" transform="rotate(18 111 172)">
                            <rect x="92" y="106" width="35" height="130" rx="17.5" fill="url(#crayonBody)"/>
                            <path d="M92 124a17.5 17.5 0 0 1 35 0v9H92Z" fill="#ffffff" opacity=".55"/>
                            <path d="m92 222 17.5 18 17.5-18Z" fill="#92d7b3"/>
                            <path d="m104 234 5.5 6 5.5-6Z" fill="#181d27" opacity=".65"/>
                            <path d="M101 150h17M101 161h17" stroke="#ffffff" stroke-width="3" stroke-linecap="round" opacity=".8"/>
                        </g>
                        <g filter="url(#objectShadow)" transform="translate(378 59)">
                            <path d="M28 52c-13 0-22-9-22-21 0-11 8-20 19-21C30-2 49-2 57 11c12-1 22 8 22 20 0 12-10 21-23 21Z" fill="#ffffff"/>
                            <path d="M29 34q10 10 20 0" fill="none" stroke="#535862" stroke-width="3" stroke-linecap="round"/>
                            <circle cx="31" cy="26" r="2.5" fill="#181d27"/>
                            <circle cx="48" cy="26" r="2.5" fill="#181d27"/>
                        </g>
                        <g transform="translate(405 188)">
                            <path d="M14 0 18 10 28 14 18 18 14 28 10 18 0 14 10 10Z" fill="#ffd1b8"/>
                        </g>
                    </svg>
                </div>
                <div class="hero-actions"><button class="primary-action" type="button" data-action="go-slide" data-slide="sitemap">Start here&nbsp; →</button></div>
            </div>
        </section>`;
}

function renderOperatingModel(slide) {
    const sourceRows = [
        ['J', 'Jira', 'Tickets and status'],
        ['S', 'Google Sheets', 'Progress and operations records'],
        ['G', 'Intern Ops Hub', 'Guides and next steps'],
    ];
    const rows = sourceRows.map(([glyph, title, summary]) => `
        <div class="source-row">
            <span class="source-glyph" aria-hidden="true">${glyph}</span>
            <span><strong>${title}</strong><small>${summary}</small></span>
        </div>`).join('');
    const bodyMarkup = `
        <div class="source-model">
            <div class="source-stack">${rows}</div>
            <div class="source-arrow" aria-hidden="true">←</div>
            <article class="panel hub-source">
                <span class="source-glyph" aria-hidden="true">IO</span>
                <div class="small-label">Guidance layer</div>
                <h3>Find the step.<br>Update the source.</h3>
                <p>Use the guide, then record work in its current tool.</p>
            </article>
        </div>
        <div class="principle-banner"><span aria-hidden="true">✦</span><span><strong>One source of truth.</strong> Use the team’s existing Jira and tracker.</span></div>
        <div class="section-grid cols-3" style="margin-top:14px">
            <article class="mini-card"><div class="small-label">Intern</div><h3>Follow the guide</h3><p>Check the owner, act, record the result.</p></article>
            <article class="mini-card"><div class="small-label">Supervisor</div><h3>Confirm the process</h3><p>Verify owners, statuses and escalation steps.</p></article>
            <article class="mini-card"><div class="small-label">Maintainer</div><h3>Update the guide</h3><p>Revise after an approved process change.</p></article>
        </div>`;
    return slideHeading(slide, 'Find the steps here. Keep task records in the team’s current tools.', bodyMarkup);
}

function renderSitemap(slide) {
    const pages = [
        ['01', 'How it works', 'Where each task is recorded', 'operating-model'],
        ['02', 'Guides', 'Tickets · QA · follow-up · meetings · devices', 'guides'],
        ['03', 'People', 'Find the role to contact', 'people'],
        ['04', 'Knowledge', 'Quick answers and message drafts', 'knowledge'],
        ['05', 'Onboarding', 'Six practical learning tasks', 'onboarding'],
        ['06', 'Review', 'Confirm guides before rollout', 'review'],
    ];
    const cards = pages.map(([number, title, detail, destination]) => `
        <button class="map-card" type="button" data-action="go-slide" data-slide="${destination}">
            <span class="map-number">${number} &nbsp; / &nbsp; HUB SECTION</span>
            <strong>${title}</strong><small>${detail}</small>
        </button>`).join('');
    return slideHeading(slide, 'Choose a section to open its guide.', `
        <div class="site-map">
            <div class="site-root">INTERN OPS HUB</div>
            <div class="map-stem" aria-hidden="true"></div>
            <nav class="map-branches" aria-label="Hub sitemap">${cards}</nav>
        </div>`);
}

function renderOnboarding(slide) {
    const completed = state.onboardingDone.size;
    const percent = Math.round((completed / onboardingItems.length) * 100);
    const rows = onboardingItems.map((item, index) => {
        const isComplete = state.onboardingDone.has(item.id);
        const destination = slideById[item.guide] ?? slideById.guides;
        return `
            <div class="check-row ${isComplete ? 'is-complete' : ''}">
                <button class="check-box" type="button" data-action="toggle-check" data-id="${item.id}" aria-label="${isComplete ? 'Mark incomplete' : 'Mark complete'}: ${escapeHtml(item.title)}" aria-pressed="${isComplete}">${isComplete ? '✓' : ''}</button>
                <div class="check-title">${escapeHtml(item.title)}</div>
                <button class="inline-link check-link" type="button" data-action="go-slide" data-index="${destination}" data-guide="${item.guide}">Guide&nbsp; →</button>
            </div>`;
    }).join('');
    const bodyMarkup = `
        <div class="checklist-layout">
            <div class="checklist" aria-label="Learning checklist">${rows}</div>
            <aside class="panel checklist-aside">
                <div class="small-label">Progress</div>
                <div class="completion-number"><span id="completedCount">${completed}</span><span class="muted"> / ${onboardingItems.length}</span></div>
                <div class="completion-bar" aria-hidden="true"><span id="completionFill" style="width:${percent}%"></span></div>
                <p class="tiny-note">Progress here resets when you leave. Update the team tracker.</p>
                <button class="quiet-button" type="button" data-action="reset-checklist" aria-label="Reset checklist" title="Reset checklist" style="margin-top:11px">Reset</button>
            </aside>
        </div>`;
    return slideHeading(slide, 'Tick a task, then open its guide.', bodyMarkup);
}

function renderGuides(slide) {
    const selected = guides.find((guide) => guide.id === state.selectedGuide) ?? guides[0];
    const tabs = guides.map((guide) => `
        <button class="tab-button" type="button" role="tab" id="guide-tab-${guide.id}" aria-selected="${guide.id === selected.id}" aria-controls="guide-panel" data-action="guide-tab" data-id="${guide.id}">${escapeHtml(guide.title)}</button>`).join('');
    const steps = selected.steps.map((step, index) => `<li><span>${String(index + 1).padStart(2, '0')}</span>${escapeHtml(step)}</li>`).join('');
    const bodyMarkup = `
        <div class="tab-list" role="tablist" aria-label="Operational guides">${tabs}</div>
        <section class="guide-detail" id="guide-panel" role="tabpanel" aria-labelledby="guide-tab-${selected.id}">
            <article class="panel guide-main">
                <div class="guide-topline"><span class="status-chip">${escapeHtml(selected.priority)}</span><span class="category-chip">${escapeHtml(selected.category)}</span></div>
                <h3>${escapeHtml(selected.title)}</h3>
                <p>${escapeHtml(selected.summary)}</p>
                <div class="small-label" style="margin-top:12px">Do this</div>
                <ol class="step-list">${steps}</ol>
            </article>
            <aside class="panel guide-facts">
                <div class="guide-fact"><strong>Start when</strong><span>${escapeHtml(selected.when)}</span></div>
                <div class="guide-fact"><strong>Ask</strong><span>${escapeHtml(selected.roles.join(' · '))}</span></div>
                <div class="guide-fact"><strong>Record in</strong><span>${escapeHtml(selected.tools)}</span></div>
            </aside>
        </section>
        <p class="tiny-note" style="margin-top:10px">Draft example · confirm the steps and contacts with the process owner.</p>`;
    return slideHeading(slide, 'Pick a workflow. Follow the steps and record the result.', bodyMarkup);
}

function currentDecisionNode() {
    return qaNodeById[state.decisionHistory[state.decisionHistory.length - 1].id];
}

function renderDecisionTree(slide) {
    const node = currentDecisionNode();
    const historyItems = state.decisionHistory.slice(-5).map((entry, index, list) => {
        const pathNode = qaNodeById[entry.id];
        return `<li class="path-item ${index === list.length - 1 ? 'current' : ''}">${escapeHtml(pathNode.title)}${entry.via ? ` · ${escapeHtml(entry.via)}` : ''}</li>`;
    }).join('');
    const controls = node.type === 'question'
        ? `<div class="choice-list">${node.options.map((option) => `<button class="choice-button" type="button" data-action="decision-choice" data-next="${option.next}" data-label="${escapeHtml(option.label)}">${escapeHtml(option.label)}</button>`).join('')}</div>`
        : node.type === 'end'
            ? `<div class="notice" style="margin-top:16px"><span aria-hidden="true">✓</span><span>Follow the release PIC’s decision.</span></div>`
            : `<button class="primary-action action-continue" type="button" data-action="decision-continue" data-next="${node.next}">Continue to next step&nbsp; →</button>`;
    const bodyMarkup = `
        <div class="simulation-layout">
            <article class="panel simulation-card" aria-live="polite">
                <span class="node-type">${escapeHtml(node.type === 'question' ? 'Decision point' : node.type === 'end' ? 'End state' : 'Recommended action')}</span>
                <h3>${escapeHtml(node.title)}</h3>
                <p>${escapeHtml(node.description)}</p>
                ${controls}
                <div class="simulation-tools">
                    <button class="quiet-button" type="button" data-action="decision-back" ${state.decisionHistory.length <= 1 ? 'disabled' : ''}>← Back one step</button>
                    <button class="quiet-button" type="button" data-action="decision-reset">Restart simulation</button>
                </div>
            </article>
            <aside class="panel">
                <div class="small-label">Your path</div>
                <ol class="path-list">${historyItems}</ol>
                <div class="notice" style="margin-top:14px"><span aria-hidden="true">!</span><span>Draft example. Confirm owners and steps before use.</span></div>
            </aside>
        </div>`;
    return slideHeading(slide, 'Choose the current status. Follow the next action.', bodyMarkup);
}

function workflowEdges() {
    return qaWorkflow.nodes.flatMap((node) => {
        if (node.type === 'question') {
            return node.options.map((option) => ({ from: node.id, to: option.next, label: option.label }));
        }
        return node.next ? [{ from: node.id, to: node.next, label: '' }] : [];
    });
}

function flowPath(from, to) {
    const startX = from.x + workflowNodeWidth;
    const startY = from.y + workflowNodeHeight / 2;
    const endX = to.x;
    const endY = to.y + workflowNodeHeight / 2;
    if (endX > startX + 5) {
        const curve = Math.max(34, (endX - startX) * .44);
        return `M ${startX} ${startY} C ${startX + curve} ${startY}, ${endX - curve} ${endY}, ${endX} ${endY}`;
    }
    const routeY = Math.max(from.y, to.y) + workflowNodeHeight + 20;
    return `M ${startX - 16} ${startY} C ${startX - 4} ${startY + 36}, ${startX - 38} ${routeY}, ${startX - 58} ${routeY} L ${to.x + workflowNodeWidth / 2} ${routeY} C ${to.x + 14} ${routeY}, ${endX - 12} ${endY + 34}, ${endX + 2} ${endY}`;
}

function renderFlowchart(slide) {
    const nodes = qaWorkflow.nodes.map((node) => {
        const isSelected = state.selectedFlowNode === node.id;
        const kind = node.type === 'question' ? 'DECISION' : node.type === 'end' ? 'END' : 'ACTION';
        const title = escapeHtml(node.title);
        return `
            <g class="flow-node type-${node.type} ${isSelected ? 'selected' : ''}" role="button" tabindex="0" aria-label="${kind}: ${title}" aria-pressed="${isSelected}" data-action="flow-node" data-id="${node.id}">
                <rect x="${node.x}" y="${node.y}" width="${workflowNodeWidth}" height="${workflowNodeHeight}" rx="14"></rect>
                <text class="flow-node-kind" x="${node.x + 13}" y="${node.y + 19}">${kind}</text>
                <text class="flow-node-title" x="${node.x + 13}" y="${node.y + 43}">${title}</text>
            </g>`;
    }).join('');
    const edges = workflowEdges().map((edge) => {
        const from = qaNodeById[edge.from];
        const to = qaNodeById[edge.to];
        const labelX = (from.x + to.x + workflowNodeWidth) / 2;
        const labelY = (from.y + to.y + workflowNodeHeight) / 2 + 2;
        return `<path class="flow-edge" d="${flowPath(from, to)}"></path>${edge.label ? `<text class="flow-edge-label" x="${labelX}" y="${labelY}">${escapeHtml(edge.label)}</text>` : ''}`;
    }).join('');
    const selectedNode = qaNodeById[state.selectedFlowNode];
    const branches = selectedNode.type === 'question'
        ? selectedNode.options.map((option) => `<span class="branch-chip">${escapeHtml(option.label)} → ${escapeHtml(qaNodeById[option.next].title)}</span>`).join('')
        : selectedNode.next ? `<span class="branch-chip">Next → ${escapeHtml(qaNodeById[selectedNode.next].title)}</span>` : '<span class="branch-chip">Workflow end</span>';
    const zoomWidth = Math.round(1260 * state.flowZoom / 100);
    const bodyMarkup = `
        <div class="flowchart-toolbar">
            <div class="tiny-note">Pan to explore · select a step for its action.</div>
            <div class="zoom-controls" aria-label="Flowchart zoom controls">
                <button class="quiet-button" type="button" data-action="flow-zoom" data-delta="-10" aria-label="Zoom out">−</button>
                <span class="branch-chip" aria-live="polite">${state.flowZoom}%</span>
                <button class="quiet-button" type="button" data-action="flow-zoom" data-delta="10" aria-label="Zoom in">+</button>
            </div>
        </div>
        <div class="flowchart-viewport" aria-label="Pannable QA pre-release flowchart">
            <div class="flowchart-canvas" style="width:${zoomWidth}px;min-width:${zoomWidth}px">
                <svg class="workflow-svg" viewBox="0 0 1540 850" role="group" aria-label="QA pre-release workflow diagram">
                    <defs><marker id="arrowHead" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L0,6 L7,3 z" fill="currentColor"></path></marker></defs>
                    ${edges}
                    ${nodes}
                </svg>
            </div>
        </div>
        <div class="flow-details">
            <article class="panel">
                <div class="small-label">${escapeHtml(selectedNode.type)} · selected node</div>
                <h3 style="margin-top:9px">${escapeHtml(selectedNode.title)}</h3>
                <p>${escapeHtml(selectedNode.description)}</p>
            </article>
            <aside class="panel"><div class="small-label">Next branch</div><div class="flow-branch" style="margin-top:12px">${branches}</div></aside>
        </div>
        <p class="tiny-note" style="margin-top:9px">Draft workflow · confirm with the process owner.</p>`;
    return slideHeading(slide, 'Select a step to see the action. Pan the diagram to explore.', bodyMarkup);
}

function renderPeople(slide) {
    const selected = peopleRoles.find((role) => role.id === state.selectedRole) ?? peopleRoles[0];
    const tabs = peopleRoles.map((role) => `
        <button class="tab-button" type="button" role="tab" id="person-tab-${role.id}" aria-selected="${role.id === selected.id}" aria-controls="person-panel" data-action="role-tab" data-id="${role.id}">${escapeHtml(role.name)}</button>`).join('');
    const initials = selected.name.split(/\s+/).map((part) => part[0]).join('').slice(0, 2).toUpperCase();
    const bodyMarkup = `
        <div class="tab-list" role="tablist" aria-label="Team roles">${tabs}</div>
        <section class="panel person-detail" id="person-panel" role="tabpanel" aria-labelledby="person-tab-${selected.id}">
            <div class="person-mark" aria-hidden="true">${initials}</div>
            <div class="small-label">${escapeHtml(selected.team)}</div>
            <h3>${escapeHtml(selected.name)}</h3>
            <div class="section-grid cols-3" style="margin-top:19px">
                <div><div class="small-label">Responsibilities</div><p style="margin-top:8px">${escapeHtml(selected.handles)}</p></div>
                <div><div class="small-label">When to contact</div><p style="margin-top:8px">${escapeHtml(selected.contactWhen)}</p></div>
                <div><div class="small-label">Channel guidance</div><p style="margin-top:8px">${escapeHtml(selected.channel)}</p></div>
            </div>
        </section>
        <div class="notice" style="margin-top:12px"><span aria-hidden="true">!</span><span>Confirm the assigned person and approved channel with your team.</span></div>`;
    return slideHeading(slide, 'Choose a role. Confirm the person and approved channel.', bodyMarkup);
}

function renderKnowledge(slide) {
    const topic = knowledgeTopics[state.knowledgeTab];
    const tabs = [
        ['sop', 'SOP structure'],
        ['faq', 'FAQ'],
        ['templates', 'Message starters'],
    ].map(([id, label]) => `<button class="tab-button" type="button" role="tab" aria-selected="${id === state.knowledgeTab}" data-action="knowledge-tab" data-id="${id}">${label}</button>`).join('');
    let panelContent;
    if (state.knowledgeTab === 'sop') {
        panelContent = `<ul class="knowledge-list">${topic.items.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>`;
    } else if (state.knowledgeTab === 'faq') {
        panelContent = topic.items.map(([question, answer]) => `<div class="faq-item"><strong>${escapeHtml(question)}</strong><p>${escapeHtml(answer)}</p></div>`).join('');
    } else {
        panelContent = topic.items.map((item, index) => `
            <article class="template-card">
                <div class="template-topline"><strong>${escapeHtml(item.label)}</strong><button class="copy-button" type="button" data-action="copy-template" data-id="${index}">Copy draft</button></div>
                <textarea readonly aria-label="${escapeHtml(item.label)} message draft">${escapeHtml(item.text)}</textarea>
            </article>`).join('');
    }
    const bodyMarkup = `
        <div class="tab-list" role="tablist" aria-label="Knowledge base topics">${tabs}</div>
        <div class="knowledge-layout">
            <article class="panel">
                <div class="small-label">REFERENCE · ${escapeHtml(state.knowledgeTab)}</div>
                <h3 style="margin-top:10px;font-size:23px">${escapeHtml(topic.title)}</h3>
                <p>${escapeHtml(topic.description)}</p>
                ${panelContent}
            </article>
            <aside class="panel">
                <div class="small-label">Keep guidance maintainable</div>
                <h3 style="margin-top:11px">Clear, reviewed, easy to scan.</h3>
                <p>Keep steps short. Name the owner and next action.</p>
                <div class="principle-banner" style="margin-top:14px"><span aria-hidden="true">↗</span><span>Personalize drafts before sending.</span></div>
            </aside>
        </div>`;
    return slideHeading(slide, 'Choose a tab. Copy and personalize a draft before sending.', bodyMarkup);
}

function renderUseCases(slide) {
    const selected = useCases.find((item) => item.id === state.selectedUseCase) ?? useCases[0];
    const tabs = useCases.map((item) => `<button class="tab-button" type="button" role="tab" aria-selected="${item.id === selected.id}" data-action="use-case" data-id="${item.id}">${escapeHtml(item.title)}</button>`).join('');
    const bodyMarkup = `
        <div class="case-layout">
            <nav class="case-tabs" role="tablist" aria-label="Intern Ops Hub use cases">${tabs}</nav>
            <section class="panel case-detail" role="tabpanel">
                <div class="small-label">${escapeHtml(selected.tag)}</div>
                <h3>${escapeHtml(selected.title)}</h3>
                <div class="case-row"><strong>Situation</strong><p>${escapeHtml(selected.situation)}</p></div>
                <div class="case-row"><strong>Guided path</strong><p>${escapeHtml(selected.path)}</p></div>
                <div class="case-row"><strong>Expected result</strong><p class="case-outcome">${escapeHtml(selected.outcome)}</p></div>
            </section>
        </div>
        `;
    return slideHeading(slide, 'Choose a situation to see the quickest route.', bodyMarkup);
}

function renderReview(slide) {
    const checks = [
        ['Confirm ticket statuses', 'Use the team’s real Jira and QA status names.'],
        ['Name each owner', 'Assign development, QA, inventory and content PICs.'],
        ['Set contact steps', 'Confirm channels and check-in timing.'],
        ['Test every branch', 'Review blockers, bugs, retests and escalation.'],
        ['Add owner and review date', 'Confirm access rules before rollout.'],
    ];
    const checklist = checks.map(([title, detail], index) => `
        <li><span class="review-number">${String(index + 1).padStart(2, '0')}</span><span><strong>${escapeHtml(title)}</strong><p>${escapeHtml(detail)}</p></span></li>`).join('');
    const bodyMarkup = `
        <div class="review-layout">
            <article class="panel">
                <div class="small-label">VALIDATION CHECKLIST</div>
                <ul class="review-list" style="margin-top:11px">${checklist}</ul>
            </article>
            <aside class="panel">
                <span class="status-chip">Draft · not validated</span>
                <h3 style="margin-top:17px;font-size:23px">Review before rollout.</h3>
                <p>Examples are drafts, not live ticket or staff data.</p>
                <div class="notice" style="margin-top:14px"><span aria-hidden="true">!</span><span>Use real access controls for restricted content.</span></div>
                <div class="small-label" style="margin-top:14px">Progress record</div>
                <p style="margin-top:6px">Keep using the team tracker.</p>
            </aside>
        </div>`;
    return slideHeading(slide, 'Confirm these five items with the process owner.', bodyMarkup);
}

function renderNextSteps(slide) {
    const bodyMarkup = `
        <div class="final-layout">
            <div>
                <div class="small-label">A useful handover, in three moves</div>
                <h1 class="final-title">Understand the process. <span>Take the next step.</span></h1>
                <p class="slide-lead">Find the guide. Ask the owner. Record the result.</p>
                <div class="final-list">
                    <div class="final-step"><b>01</b><span>Choose the task guide.</span></div>
                    <div class="final-step"><b>02</b><span>Confirm the owner and next step.</span></div>
                    <div class="final-step"><b>03</b><span>Update the team’s source of truth.</span></div>
                </div>
                <div class="final-actions">
                    <button class="primary-action" type="button" data-action="go-slide" data-slide="guides">Explore the guides&nbsp; →</button>
                    <button class="quiet-button" type="button" data-action="go-slide" data-slide="decision-tree">Try the QA simulation</button>
                </div>
            </div>
            <aside class="closing-card">
                <span class="small-label">THE HUB PROMISE</span>
                <p class="closing-quote">“Know where to start.<br><span>Know who to ask.</span><br>Know what happens next.”</p>
                <div class="principle-banner" style="margin-top:18px"><span aria-hidden="true">↗</span><span>Before launch: verify the guide and its owner.</span></div>
            </aside>
        </div>`;
    return `<section class="slide-content"><div class="eyebrow">Wrap-up</div>${bodyMarkup}</section>`;
}

const renderers = {
    welcome: renderWelcome,
    'operating-model': renderOperatingModel,
    sitemap: renderSitemap,
    onboarding: renderOnboarding,
    guides: renderGuides,
    'decision-tree': renderDecisionTree,
    flowchart: renderFlowchart,
    people: renderPeople,
    knowledge: renderKnowledge,
    'use-cases': renderUseCases,
    review: renderReview,
    'next-steps': renderNextSteps,
};

function updateNavigation() {
    const slide = slides[state.currentSlide];
    const current = state.currentSlide + 1;
    const overallPercent = (current / slides.length) * 100;
    ui.eyebrow.innerHTML = `${String(current).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')} &nbsp;·&nbsp; ${escapeHtml(slide.label)}`;
    ui.counter.textContent = `${String(current).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;
    ui.progressTitle.textContent = slide.title;
    ui.progress.setAttribute('aria-valuenow', String(current));
    ui.progress.setAttribute('aria-valuemax', String(slides.length));
    ui.fill.style.transition = state.autoplay ? 'none' : 'width 350ms ease';
    ui.fill.style.width = `${overallPercent}%`;
    document.querySelector('[data-action="previous"]').disabled = current === 1;
    document.querySelector('[data-action="next"]').disabled = current === slides.length;
    ui.autoplayButton.setAttribute('aria-pressed', String(state.autoplay));
    ui.autoplayButton.querySelector('[data-autoplay-label]').textContent = state.autoplay ? 'Pause' : 'Auto-play';
    ui.autoplayButton.querySelector('[aria-hidden="true"]').textContent = state.autoplay ? 'Ⅱ' : '▶';
}

function renderSlide(focusAction = null, focusId = null) {
    const slide = slides[state.currentSlide];
    stage.classList.toggle('is-cover', slide.id === 'welcome');
    stage.innerHTML = renderers[slide.id](slide);
    stage.scrollTop = 0;
    updateNavigation();

    if (focusAction) {
        const target = Array.from(stage.querySelectorAll('[data-action]')).find((element) => {
            return element.dataset.action === focusAction && (focusId === null || element.dataset.id === focusId);
        });
        target?.focus({ preventScroll: true });
    }

    if (state.autoplay) {
        requestAnimationFrame(() => {
            ui.fill.style.transition = `width ${autoplayDelay}ms linear`;
            ui.fill.style.width = '100%';
        });
        window.clearTimeout(state.timer);
        state.timer = window.setTimeout(() => {
            if (state.currentSlide < slides.length - 1) {
                state.currentSlide += 1;
                renderSlide();
            } else {
                setAutoplay(false);
            }
        }, autoplayDelay);
    }
}

function setSlide(index) {
    if (!Number.isInteger(index) || index < 0 || index >= slides.length) return;
    state.autoplay = false;
    window.clearTimeout(state.timer);
    state.currentSlide = index;
    renderSlide();
}

function setAutoplay(enabled) {
    state.autoplay = enabled;
    window.clearTimeout(state.timer);
    renderSlide();
}

function toggleChecklist(itemId) {
    if (state.onboardingDone.has(itemId)) state.onboardingDone.delete(itemId);
    else state.onboardingDone.add(itemId);
    const itemIndex = onboardingItems.findIndex((item) => item.id === itemId);
    const selectorAction = 'toggle-check';
    const slide = slides[state.currentSlide];
    stage.innerHTML = renderers[slide.id](slide);
    updateNavigation();
    const buttons = Array.from(stage.querySelectorAll(`[data-action="${selectorAction}"]`));
    buttons[itemIndex]?.focus({ preventScroll: true });
}

function navigateToAction(button) {
    if (guides.some((guide) => guide.id === button.dataset.guide)) {
        state.selectedGuide = button.dataset.guide;
    }
    const destination = button.dataset.slide ? slideById[button.dataset.slide] : Number(button.dataset.index);
    if (Number.isInteger(destination) && destination >= 0) setSlide(destination);
}

function handleCopyTemplate(index) {
    const template = knowledgeTopics.templates.items[index];
    if (!template) {
        showToast('That message draft could not be found.');
        return;
    }
    const textarea = stage.querySelectorAll('.template-card textarea')[index];
    if (!textarea) {
        showToast('The message draft is not available on this slide.');
        return;
    }
    if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(template.text).then(
            () => showToast(`${template.label} draft copied. Review and personalize it before sending.`),
            () => {
                textarea.focus();
                textarea.select();
                showToast('Clipboard access was denied. The draft is selected so you can copy it manually.');
            },
        );
    } else {
        textarea.focus();
        textarea.select();
        showToast('Clipboard access is unavailable. The draft is selected so you can copy it manually.');
    }
}

function toggleFullscreen() {
    if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => showToast('Could not exit fullscreen in this browser.'));
    } else if (document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen().catch(() => showToast('Fullscreen is unavailable in this browser.'));
    } else {
        showToast('Fullscreen is unavailable in this browser.');
    }
}

function handleAction(button) {
    const { action } = button.dataset;
    switch (action) {
        case 'previous':
            setSlide(state.currentSlide - 1);
            break;
        case 'next':
            setSlide(state.currentSlide + 1);
            break;
        case 'go-slide':
            navigateToAction(button);
            break;
        case 'autoplay':
            setAutoplay(!state.autoplay);
            break;
        case 'fullscreen':
            toggleFullscreen();
            break;
        case 'guide-tab':
            state.selectedGuide = button.dataset.id;
            renderSlide(action, button.dataset.id);
            break;
        case 'toggle-check':
            toggleChecklist(button.dataset.id);
            break;
        case 'reset-checklist':
            state.onboardingDone.clear();
            renderSlide(action);
            break;
        case 'decision-choice':
            state.decisionHistory.push({ id: button.dataset.next, via: button.dataset.label });
            renderSlide(action);
            break;
        case 'decision-continue':
            state.decisionHistory.push({ id: button.dataset.next, via: 'Continue' });
            renderSlide(action);
            break;
        case 'decision-back':
            if (state.decisionHistory.length > 1) state.decisionHistory.pop();
            renderSlide(action);
            break;
        case 'decision-reset':
            state.decisionHistory = [{ id: qaWorkflow.startNode, via: '' }];
            renderSlide(action);
            break;
        case 'flow-node':
            state.selectedFlowNode = button.dataset.id;
            renderSlide(action, button.dataset.id);
            break;
        case 'flow-zoom':
            state.flowZoom = Math.min(140, Math.max(80, state.flowZoom + Number(button.dataset.delta)));
            renderSlide();
            break;
        case 'role-tab':
            state.selectedRole = button.dataset.id;
            renderSlide(action, button.dataset.id);
            break;
        case 'knowledge-tab':
            state.knowledgeTab = button.dataset.id;
            renderSlide(action, button.dataset.id);
            break;
        case 'copy-template':
            handleCopyTemplate(Number(button.dataset.id));
            break;
        case 'use-case':
            state.selectedUseCase = button.dataset.id;
            renderSlide(action, button.dataset.id);
            break;
        default:
            break;
    }
}

document.addEventListener('click', (event) => {
    const button = event.target.closest('[data-action]');
    if (button && !button.disabled) handleAction(button);
});

ui.theme.addEventListener('change', () => {
    body.dataset.theme = ui.theme.value;
    showToast(`${ui.theme.options[ui.theme.selectedIndex].text} theme applied.`);
});

document.addEventListener('fullscreenchange', () => {
    const isFullscreen = Boolean(document.fullscreenElement);
    ui.fullscreenButton.setAttribute('aria-label', isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen');
    ui.fullscreenButton.title = isFullscreen ? 'Exit fullscreen (F)' : 'Fullscreen (F)';
});

document.addEventListener('keydown', (event) => {
    const target = event.target;
    const isEditable = target instanceof HTMLElement
        && (target.isContentEditable || target.matches('input, select, textarea'));
    if (isEditable || event.altKey || event.ctrlKey || event.metaKey) return;

    const isButton = target instanceof HTMLElement && target.closest('button');
    if ((event.key === 'Enter' || event.key === ' ') && target instanceof SVGElement && target.matches('[data-action="flow-node"]')) {
        event.preventDefault();
        target.dispatchEvent(new MouseEvent('click', { bubbles: true }));
        return;
    }
    if (event.key === 'ArrowRight' || event.key === 'PageDown') {
        event.preventDefault();
        setSlide(state.currentSlide + 1);
    } else if (event.key === 'ArrowLeft' || event.key === 'PageUp') {
        event.preventDefault();
        setSlide(state.currentSlide - 1);
    } else if (event.key === 'Home') {
        setSlide(0);
    } else if (event.key === 'End') {
        setSlide(slides.length - 1);
    } else if (event.key === ' ' && !isButton) {
        event.preventDefault();
        setSlide(state.currentSlide + 1);
    } else if (event.key.toLowerCase() === 'a') {
        setAutoplay(!state.autoplay);
    } else if (event.key.toLowerCase() === 'f') {
        toggleFullscreen();
    } else if (event.key.toLowerCase() === 't') {
        const themes = Array.from(ui.theme.options, (option) => option.value);
        const nextIndex = (themes.indexOf(ui.theme.value) + 1) % themes.length;
        ui.theme.value = themes[nextIndex];
        ui.theme.dispatchEvent(new Event('change'));
    }
});

renderSlide();
