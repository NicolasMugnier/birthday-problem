'use strict';

// ─── Math ──────────────────────────────────────────────────────────────────

function birthdayProbability(n) {
    if (n <= 1) return 0;
    let pNoMatch = 1;
    for (let i = 0; i < n; i++) {
        pNoMatch *= (365 - i) / 365;
    }
    return 1 - pNoMatch;
}

function probabilityColor(p) {
    // Green → Yellow → Red as p goes 0 → 1
    if (p < 0.5) {
        const hue = 145 - p * 2 * 85; // 145 (green) → 60 (yellow)
        return `hsl(${hue}, 78%, 52%)`;
    } else {
        const hue = 60 - (p - 0.5) * 2 * 60; // 60 (yellow) → 0 (red)
        return `hsl(${hue}, 88%, 55%)`;
    }
}

// ─── Data ──────────────────────────────────────────────────────────────────

const MAX_N = 100;
const probabilities = [];
for (let n = 1; n <= MAX_N; n++) {
    probabilities.push(birthdayProbability(n) * 100);
}

// ─── Chart ─────────────────────────────────────────────────────────────────

const canvas = document.getElementById('probability-chart');
const ctxChart = canvas.getContext('2d');

function makeGradient() {
    const rect = canvas.getBoundingClientRect();
    const h = rect.height || 300;
    const grad = ctxChart.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, 'rgba(99, 102, 241, 0.35)');
    grad.addColorStop(0.7, 'rgba(99, 102, 241, 0.06)');
    grad.addColorStop(1, 'rgba(99, 102, 241, 0)');
    return grad;
}

const chart = new Chart(ctxChart, {
    type: 'line',
    data: {
        labels: Array.from({ length: MAX_N }, (_, i) => i + 1),
        datasets: [{
            data: probabilities,
            borderColor: '#6366f1',
            borderWidth: 2.5,
            fill: true,
            backgroundColor: () => makeGradient(),
            tension: 0.4,
            pointRadius: 0,
            pointHoverRadius: 5,
            pointHoverBackgroundColor: '#6366f1',
            pointHoverBorderColor: '#fff',
            pointHoverBorderWidth: 2,
        }]
    },
    options: {
        responsive: true,
        maintainAspectRatio: true,
        interaction: { mode: 'index', intersect: false },
        scales: {
            x: {
                type: 'linear',
                min: 1,
                max: MAX_N,
                title: {
                    display: true,
                    text: 'Number of people',
                    color: '#7777a0',
                    font: { family: "'Inter', sans-serif", size: 12 },
                    padding: { top: 10 },
                },
                ticks: {
                    color: '#7777a0',
                    stepSize: 10,
                    font: { family: "'JetBrains Mono', monospace", size: 11 },
                },
                grid: { color: 'rgba(255,255,255,0.05)' },
            },
            y: {
                min: 0,
                max: 100,
                title: {
                    display: true,
                    text: 'Probability (%)',
                    color: '#7777a0',
                    font: { family: "'Inter', sans-serif", size: 12 },
                    padding: { bottom: 10 },
                },
                ticks: {
                    color: '#7777a0',
                    font: { family: "'JetBrains Mono', monospace", size: 11 },
                    callback: v => v + '%',
                    stepSize: 20,
                },
                grid: { color: 'rgba(255,255,255,0.05)' },
            },
        },
        plugins: {
            legend: { display: false },
            tooltip: {
                backgroundColor: '#14141f',
                borderColor: '#1e1e30',
                borderWidth: 1,
                titleColor: '#ddddf0',
                bodyColor: '#9090b8',
                padding: 12,
                callbacks: {
                    title: items => `${items[0].parsed.x} people`,
                    label: item => `Probability: ${item.parsed.y.toFixed(2)}%`,
                },
            },
            annotation: {
                annotations: {
                    currentLine: {
                        type: 'line',
                        xMin: 23, xMax: 23,
                        borderColor: 'rgba(255,255,255,0.65)',
                        borderWidth: 1.5,
                        borderDash: [5, 5],
                        label: {
                            display: true,
                            content: '23 people · 50.7%',
                            position: 'end',
                            yAdjust: -10,
                            color: '#ddddf0',
                            backgroundColor: 'rgba(14,14,31,0.85)',
                            borderRadius: 6,
                            padding: { x: 8, y: 4 },
                            font: { family: "'JetBrains Mono', monospace", size: 11 },
                        },
                    },
                    fiftyLine: {
                        type: 'line',
                        yMin: 50, yMax: 50,
                        borderColor: 'rgba(245,158,11,0.45)',
                        borderWidth: 1,
                        borderDash: [4, 6],
                        label: {
                            display: true,
                            content: '50%',
                            position: 'start',
                            xAdjust: 8,
                            color: '#f59e0b',
                            backgroundColor: 'transparent',
                            font: { family: "'JetBrains Mono', monospace", size: 10 },
                        },
                    },
                    ninetyNineLine: {
                        type: 'line',
                        yMin: 99, yMax: 99,
                        borderColor: 'rgba(239,68,68,0.35)',
                        borderWidth: 1,
                        borderDash: [4, 6],
                        label: {
                            display: true,
                            content: '99%',
                            position: 'start',
                            xAdjust: 8,
                            color: '#ef4444',
                            backgroundColor: 'transparent',
                            font: { family: "'JetBrains Mono', monospace", size: 10 },
                        },
                    },
                },
            },
        },
    },
});

// ─── Slider / UI ────────────────────────────────────────────────────────────

const slider      = document.getElementById('people-slider');
const peopleCount = document.getElementById('people-count');
const probValue   = document.getElementById('probability-value');
const progressFill = document.getElementById('progress-fill');
const pairsCount  = document.getElementById('pairs-count');
const noMatchVal  = document.getElementById('no-match-value');

function updateSliderTrack(n) {
    const pct = ((n - 1) / (MAX_N - 1)) * 100;
    slider.style.background = `linear-gradient(to right, #6366f1 ${pct}%, #1e1e30 ${pct}%)`;
}

function update(n) {
    const prob = birthdayProbability(n);
    const probPct = (prob * 100).toFixed(1);
    const noMatchPct = ((1 - prob) * 100).toFixed(1);
    const pairs = (n * (n - 1)) / 2;
    const color = probabilityColor(prob);

    // DOM
    peopleCount.textContent = n;
    probValue.textContent = probPct + '%';
    probValue.style.color = color;
    progressFill.style.width = probPct + '%';
    progressFill.style.backgroundColor = color;
    pairsCount.textContent = pairs.toLocaleString();
    noMatchVal.textContent = noMatchPct + '%';

    // Slider track fill
    updateSliderTrack(n);

    // Chart annotation
    const ann = chart.options.plugins.annotation.annotations;
    ann.currentLine.xMin = n;
    ann.currentLine.xMax = n;
    ann.currentLine.label.content = `${n} people · ${probPct}%`;
    chart.update('none');
}

slider.addEventListener('input', () => update(parseInt(slider.value, 10)));

// Init
update(23);
