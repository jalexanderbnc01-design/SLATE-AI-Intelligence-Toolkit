# Challenge #20 — AI Evaluation Workbench Review

## 01 — Scope & Implementation
Promptfoo and DeepEval grade AI evaluation workbench supporting systematic prompt testing and model comparison.

## 02 — Feature Status: COMPLETE
- **Prompt Testing Editor**: Multi-model comparison across installed Ollama models (`deepseek-r1`, `gemma4`, `qwen3-coder`).
- **Test Case Management**: Expected versus actual assertions, pass/fail thresholds, and custom evaluation criteria.
- **Batch Testing & Metrics**: Accuracy, relevance, consistency, tokens-per-second, and latency profiling.
- **Report Generation**: Exportable JSON and CSV benchmark reports.

## 03 — Source Files & References
- `/src/modules/evaluation-workbench/EvaluationWorkbenchModule.tsx`
- Target Reference: `github.com/promptfoo/promptfoo`, `github.com/confident-ai/deepeval`
