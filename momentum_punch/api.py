from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from momentum_punch import optimizer
from momentum_punch import risk_overlay
from momentum_punch import synthetic_data

app = FastAPI(title="Momentum Punch API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/api/dashboard-data")
def get_dashboard_data():
    prices = synthetic_data.generate_prices()
    latest_date = prices.index[-1]

    sentiment_series = synthetic_data.generate_sentiment_scores(prices.index).loc[latest_date]
    stress_index = float(synthetic_data.generate_stress_index(prices.index).loc[latest_date])

    mu, sigma = optimizer.historical_mu_sigma(prices)
    mu_adjusted = optimizer.tilt_mu_by_sentiment(mu, sentiment_series)
    pesos_etfs = optimizer.optimize_weights(mu_adjusted, sigma)

    alocacao_final = risk_overlay.apply_circuit_breaker(pesos_etfs, stress_index)
    risco_ativo = alocacao_final.get("_mode") == "RISK-OFF"

    alocacao_limpa = {k: float(v * 100) for k, v in alocacao_final.items() if not str(k).startswith("_")}
    scores_dit = sentiment_series.to_dict()

    return {
        "geopolitical_risk": risco_ativo,
        "sentiment_scores": scores_dit,
        "markowitz_allocation": alocacao_limpa,
        "metadata": {
            "stress_index": stress_index,
            "mode": alocacao_final.get("_mode"),
            "date": str(latest_date.date())
        }
    }