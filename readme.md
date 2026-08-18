# ✦ Volatility Counter Momentum Punch | Estratégia Quantitativa

Este projeto é um modelo quantitativo desenvolvido para o Desafio Itaú Asset QuantAI. O objetivo foi criar uma estratégia orientada por regimes de volatilidade, unindo inteligência artificial e análise macroeconômica para otimizar o retorno e a proteção de uma carteira de investimentos.

## ✧ Sobre o Projeto

A estratégia foi desenhada para testar uma hipótese dupla do mercado financeiro: verificar se a extração de informação textual melhora o retorno esperado e avaliar se o estresse macroeconômico justifica, de fato, a redução de risco na carteira. O projeto foca em reagir de forma dinâmica aos cenários econômicos e ao noticiário corporativo.

## ⊹ Arquitetura e Ativos

* **Ativos Operados:** ISUS11, GOVE11, REVE11 e BOVA11, utilizando o CDI como ativo defensivo em momentos de estresse.
* **Módulo GenAI:** LLM Qwen2.5 3B local (Ollama) para a análise de sentimento e extração de relevância de Fatos Relevantes.
* **Módulo Macro:** Índice de estresse [0, 1] construído com base na dispersão do boletim Focus (Selic, câmbio e IPCA).
* **Regras de Ouro:** Posições exclusivamente long-only, sem alavancagem, com rebalanceamento semanal e limite máximo de 50% de alocação por ETF.

## ✶ Resultados em Backtest (Out-of-Sample)

Para validar a performance da estratégia, o backtest foi rodado ao longo de 399 pregões, compreendendo o período de 02/01/2025 a 14/08/2026:

* **Retorno Total:** 51,60% de ganho acumulado no período de testes.
* **CAGR:** 30,05%, refletindo a taxa de crescimento anualizada da estratégia.
* **Sharpe:** 1,01, demonstrando uma ótima relação de retorno ajustado ao risco.
* **Max Drawdown:** -7,51%, validando a eficiência da redução de risco perante o estresse.

> ✱ Acesso a este repositório é restrito e requer autenticação.