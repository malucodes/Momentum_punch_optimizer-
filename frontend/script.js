document.addEventListener('DOMContentLoaded', () => {
    // Configurações globais do Chart.js
    Chart.defaults.color = '#9198b1';
    Chart.defaults.font.family = "'Hanken Grotesk', sans-serif";

    // Verifica se os gráficos existem na página atual (ou seja, se estamos no index.html)
    if (document.getElementById('sentimentChart')) {
        fetchDashboardData();
    }
});

async function fetchDashboardData() {
    try {
        const response = await fetch('http://127.0.0.1:8000/api/dashboard-data');
        if (!response.ok) throw new Error(`Erro de rede: ${response.status}`);

        const data = await response.json();

        updateUIElements(data);
        renderSentimentChart(data.sentiment_scores);
        renderAllocationChart(data.markowitz_allocation);

    } catch (error) {
        console.error("Falha ao buscar dados:", error);
    }
}

function updateUIElements(data) {
    const dateObj = new Date(data.metadata.date);
    document.getElementById('current-date').innerText = dateObj.toLocaleDateString('pt-BR', { timeZone: 'UTC' });

    document.getElementById('metric-stress').innerText = data.metadata.stress_index.toFixed(2);

    const scores = data.sentiment_scores;
    const topAsset = Object.keys(scores).reduce((a, b) => scores[a] > scores[b] ? a : b);
    document.getElementById('metric-top-asset').innerText = topAsset;
    document.getElementById('metric-mode').innerText = data.metadata.mode;

    const quoteEl = document.getElementById('conclusion-quote');
    const bodyEl = document.getElementById('conclusion-body');

    if (data.geopolitical_risk) {
        quoteEl.innerText = `"O modelo detectou pico de tensão, ativando a proteção."`;
        bodyEl.innerText = `Nível de estresse geopolítico em ${data.metadata.stress_index.toFixed(2)} ultrapassou o threshold Z. A exposição a renda variável foi cortada, transferindo o excedente para CDI.`;
    } else {
        quoteEl.innerText = `"Padrões preditivos indicam cenário favorável para risco."`;
        bodyEl.innerText = `Algoritmo estabilizado no modo RISK-ON. Recomendamos a realocação das carteiras priorizando ${topAsset}.`;
    }

    const alertTitle = document.getElementById('alert-title');
    const alertDesc = document.getElementById('alert-desc');

    if (data.geopolitical_risk) {
        alertTitle.innerText = "Fuga para CDI Acionada";
        alertDesc.innerText = "Proteção de capital ativada devido a pânico detectado.";
    } else {
        alertTitle.innerText = "Cenário Estável";
        alertTitle.style.color = "#7bd0ff";
        document.querySelector('.alerts-card .card-header .text-primary').style.color = "#7bd0ff";
        document.querySelector('.alerts-card .card-header i').style.color = "#7bd0ff";
        document.getElementById('risk-alert-box').style.borderLeftColor = "#7bd0ff";
        alertDesc.innerText = "Volatilidade controlada. Otimizador de Markowitz operando normalmente.";
    }

    const alloc = data.markowitz_allocation;
    const topAllocAsset = Object.keys(alloc).reduce((a, b) => alloc[a] > alloc[b] ? a : b);
    document.getElementById('alloc-primary-label').innerText = `Maior Posição: ${topAllocAsset}`;
    document.getElementById('alloc-primary-value').innerText = `${alloc[topAllocAsset].toFixed(1)}%`;
    document.getElementById('alloc-progress').style.width = `${alloc[topAllocAsset]}%`;
}

function renderSentimentChart(scores) {
    const ctx = document.getElementById('sentimentChart').getContext('2d');
    const labels = Object.keys(scores);
    const data = Object.values(scores);
    const backgroundColors = data.map(val => val >= 0 ? '#7bd0ff' : '#ffb4ab');

    new Chart(ctx, {
        type: 'bar',
        data: { labels: labels, datasets: [{ data: data, backgroundColor: backgroundColors, borderRadius: 4, barThickness: 32 }] },
        options: {
            responsive: true, maintainAspectRatio: false, indexAxis: 'y',
            scales: {
                x: { min: -1, max: 1, grid: { color: '#1f2a3c' }, ticks: { font: { family: "'JetBrains Mono', monospace" } } },
                y: { grid: { display: false }, ticks: { font: { family: "'JetBrains Mono', monospace", size: 14 } } }
            },
            plugins: { legend: { display: false }, tooltip: { backgroundColor: '#1f2a3c', titleFont: { family: "'JetBrains Mono', monospace" }, bodyFont: { family: "'JetBrains Mono', monospace" } } }
        }
    });
}

function renderAllocationChart(allocation) {
    const ctx = document.getElementById('allocationChart').getContext('2d');
    const activeAllocations = Object.entries(allocation).filter(([key, val]) => val > 0);
    const labels = activeAllocations.map(item => item[0]);
    const data = activeAllocations.map(item => item[1]);
    const palette = ['#ffb693', '#7bd0ff', '#bec6e0', '#ff6b00', '#00a6e0'];

    new Chart(ctx, {
        type: 'doughnut',
        data: { labels: labels, datasets: [{ data: data, backgroundColor: palette, borderWidth: 2, borderColor: '#081425' }] },
        options: {
            responsive: true, maintainAspectRatio: false, cutout: '70%',
            plugins: {
                legend: { position: 'bottom', labels: { padding: 24, font: { size: 14, family: "'JetBrains Mono', monospace" }, usePointStyle: true } },
                tooltip: { backgroundColor: '#1f2a3c', bodyFont: { family: "'JetBrains Mono', monospace", size: 14 }, callbacks: { label: function(context) { return ` ${context.label}: ${context.raw.toFixed(1)}%`; } } }
            }
        }
    });
}