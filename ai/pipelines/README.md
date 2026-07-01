# AI/ML Pipelines

## Pipeline Architecture

```
Raw Content
    │
    ▼
┌─────────────────────┐
│  Geocode            │ ← GeoBERT (fine-tuned BERT)
└─────────────────────┘
    │
    ▼
┌─────────────────────┐
│  Landmark Recog     │ ← EfficientNet-B4 (landmarks)
└─────────────────────┘
    │
    ▼
┌─────────────────────┐
│  Sentiment/Mood     │ ← RoBERTa-base (2M texts)
└─────────────────────┘
    │
    ▼
┌─────────────────────┐
│  NSFW / Safety      │ ← CLIP-based (5M images)
└─────────────────────┘
    │
    ▼
┌─────────────────────┐
│  Summary Gen        │ ← Mistral-7B (LoRA fine-tuned)
└─────────────────────┘
    │
    ▼
Enriched Content → Kafka → Hotspot Service
```

## Model Details

| Model | Architecture | Training Data | Inference Time |
|-------|-------------|---------------|----------------|
| GeoBERT | BERT-base | 500K geo-tagged tweets | 200ms |
| LandmarkNet | EfficientNet-B4 | 1M landmark images | 150ms |
| MoodBERT | RoBERTa-base | 2M labeled texts | 100ms |
| SafetyNet | CLIP-based | 5M labeled images | 250ms |
| Summarizer | Mistral-7B (LoRA) | 100K location-summary pairs | 800ms |
| ActivityPredictor | XGBoost | Historical activity logs | 50ms |

## Training Infrastructure

- **Platform:** AWS SageMaker / GCP Vertex AI (P4d instances)
- **Inference:** NVIDIA Triton Inference Server on EKS (A100 GPUs)
- **Batch:** Scheduled Spark jobs
- **Registry:** MLflow + S3
