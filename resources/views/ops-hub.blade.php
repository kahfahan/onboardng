<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="theme-color" content="#ebf5ff">
    <meta name="description" content="An interactive onboarding and operational guidance presentation for interns.">
    <title>Intern Ops Hub — Guided onboarding</title>
    @vite(['resources/css/app.css', 'resources/js/app.js'])
</head>
<body>
    <div class="presentation-shell">
        <header class="topbar">
            <a class="brand" href="/" aria-label="Return to Intern Ops Hub home">
                <span class="brand-mark" aria-hidden="true">IO</span>
                <span class="brand-name">Intern Ops Hub<small>OPERATIONS FIELD GUIDE</small></span>
            </a>
            <div class="topbar-meta"><span class="live-dot" aria-hidden="true"></span> A guided onboarding presentation</div>
            <div class="topbar-controls">
                <label class="sr-only" for="themeSelect">Presentation theme</label>
                <select id="themeSelect" aria-label="Presentation theme">
                    <option value="studio">Daylight</option>
                    <option value="midnight">Midnight</option>
                    <option value="blueprint">Blueprint</option>
                </select>
                <button class="control-button autoplay-button" type="button" data-action="autoplay" aria-label="Toggle automatic slide playback" aria-pressed="false" title="Auto-play slides (A)">
                    <span aria-hidden="true">▶</span> <span data-autoplay-label>Auto-play</span>
                </button>
                <button class="icon-button" type="button" data-action="fullscreen" aria-label="Enter fullscreen" title="Fullscreen (F)">
                    <span aria-hidden="true">⛶</span>
                </button>
            </div>
        </header>

        <main id="presentation" class="presentation" aria-label="Intern Ops Hub slides">
            <div class="slide-count-label" id="slideEyebrow">01 / 12 &nbsp;·&nbsp; ORIENTATION</div>
            <div id="slideStage" class="slide-stage" aria-live="polite" aria-atomic="true"></div>
        </main>

        <footer class="bottombar">
            <button class="nav-button" type="button" data-action="previous" aria-label="Previous slide">
                <span aria-hidden="true">←</span><span class="nav-label">Previous</span>
            </button>
            <div class="progress-wrap">
                <div class="progress-copy"><span id="progressTitle">Welcome</span><span id="slideCounter">01 / 12</span></div>
                <div class="progress-track" role="progressbar" aria-label="Presentation progress" aria-valuemin="1" aria-valuemax="12" aria-valuenow="1">
                    <span id="progressFill"></span>
                </div>
            </div>
            <button class="nav-button nav-next" type="button" data-action="next" aria-label="Next slide">
                <span class="nav-label">Next</span><span aria-hidden="true">→</span>
            </button>
        </footer>
        <div id="liveMessage" class="sr-only" role="status" aria-live="polite"></div>
    </div>
</body>
</html>
