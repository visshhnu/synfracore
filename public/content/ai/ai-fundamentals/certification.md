# AI & ML Fundamentals Certification Guide

## Certifications Available

| Cert | Provider | Level | Cost | Format |
|------|----------|-------|------|--------|
| **AWS Certified AI Practitioner (AIF-C01)** | AWS | Beginner | 100 USD | 65 questions, 90 min (AWS exam page, read 2026-12-28; no pass mark on that page) |
| **Microsoft Azure AI Fundamentals (AI-901)** | Microsoft | Beginner | Priced by country/region | 700 to pass |
| **Google Cloud Digital Leader** | Google | Beginner | See cloud.google.com/learn/certification | MCQ |
| **DeepLearning.AI ML Specialization** | Coursera | Intermediate | Coursera pricing — check coursera.org | Project-based |

_Checked 2026-12-23 against the official pages: AIF-C01 (aws.amazon.com and the AWS AIF-C01 exam guide) and AI-901 (learn.microsoft.com). **AI-900 was retired on June 30, 2026 and replaced by AI-901.** The **TensorFlow Developer Certificate** exam is closed (tensorflow.org/certificate), so it is no longer listed._

---

## Core Concepts — All AI Certs Test These

```
MACHINE LEARNING TYPES:
  Supervised:    labelled data → predict output (classification, regression)
  Unsupervised:  no labels → find patterns (clustering, dimensionality reduction)
  Reinforcement: agent + environment → maximise cumulative reward

KEY ALGORITHMS:
  Linear Regression:    predict continuous values (house prices, salary)
  Logistic Regression:  binary classification (spam/not spam, fraud/normal)
  Decision Trees:       interpretable, splits by information gain
  Random Forests:       ensemble of trees, reduces overfitting
  SVM:                  maximum margin classification
  K-Means:              unsupervised clustering (group similar items)
  Neural Networks:      layered perceptrons for complex non-linear patterns

EVALUATION METRICS:
  Classification:
    Accuracy = correct / total  (misleading for imbalanced classes)
    Precision = TP / (TP + FP)  (quality of positive predictions)
    Recall = TP / (TP + FN)     (coverage of actual positives)
    F1 = 2 x P x R / (P+R)      (harmonic mean — balance precision/recall)
    AUC-ROC: area under curve   (1.0 = perfect, 0.5 = random)
  
  Regression:
    MAE: mean absolute error | RMSE: penalises large errors more | R2: fit quality

DEEP LEARNING:
  Layers: Dense (fully connected), Conv2D (images), LSTM/GRU (sequences)
  Activations: ReLU (hidden layers), Sigmoid (binary), Softmax (multi-class)
  Training: forward pass → loss function → backpropagation → weight update
  Overfitting prevention: Dropout, L1/L2 regularisation, early stopping, data augmentation

TRANSFORMER AND LLM FUNDAMENTALS:
  Tokenisation:    text split into subword tokens (not words)
  Self-attention:  each token attends to all others with learned weights
  Pre-training:    predict next token on massive corpus (unsupervised)
  Fine-tuning:     adapt pre-trained model to specific task with labelled data
  RLHF:           reinforcement learning from human feedback (align to preferences)
  RAG:             retrieval-augmented generation (inject knowledge at inference time)
```

---

## AWS Certified AI Practitioner (AIF-C01) Key Services

```
Amazon SageMaker:     build, train, deploy ML models (managed platform)
Amazon Bedrock:       foundation models as API (Claude, Llama, Titan, Stable Diffusion)
Amazon Rekognition:   image/video analysis (object detection, faces, text)
Amazon Comprehend:    NLP (sentiment, entities, key phrases, language detection)
Amazon Textract:      extract text + structure from documents (OCR + layout)
Amazon Polly:         text to speech | Amazon Transcribe: speech to text
Amazon Translate:     machine translation | Amazon Kendra: intelligent search
Amazon Personalize:   recommendation engine (like Netflix recommendations)
Amazon Forecast:      time-series forecasting

Exam domains (AIF-C01, % of scored content — AWS exam guide, read 2026-12-23):
  Fundamentals of AI and ML (20%) | Fundamentals of GenAI (24%)
  Applications of Foundation Models (28%) | Guidelines for Responsible AI (14%)
  Security, Compliance, and Governance for AI Solutions (14%)
```

---

## Microsoft AI-901 Key Services

```
Microsoft Foundry:        build and deploy generative-AI apps on hosted models
Azure AI Vision:          image analysis, OCR, face detection, spatial analysis
Azure AI Language:        sentiment, NER, translation, summarisation, QnA
Azure AI Search:          semantic search with vector support (RAG foundation)
Azure AI Speech:          text-to-speech, speech-to-text, speaker recognition
Azure Machine Learning:   end-to-end ML platform (train, register, deploy, monitor)

Exam domains (AI-901 — learn.microsoft.com, read 2026-12-23):
  Identify AI concepts and capabilities (40-45%)
  Implement AI solutions by using Microsoft Foundry (55-60%)
```

## Study Resources

- **Microsoft Learn** — free AI-901 study guide and practice assessment
- **AWS Skill Builder** — free AIF-C01 learning plan with digital labs
- **Andrew Ng ML Specialization** — Coursera, audit free, 3 courses (gold standard)
- **Fast.ai** (fast.ai) — free, top-down practical deep learning
- **Kaggle Learn** — free micro-courses with hands-on notebooks

## Revision Notes
```
AI-901 (replaced AI-900 on June 30, 2026): 700 to pass; expects basic Python and Azure familiarity
AIF-C01: 100 USD, 65 questions, 90 min (AWS exam page, read 2026-12-28) — GenAI-focused, for people who use (not build) AI on AWS

SUPERVISED vs UNSUPERVISED vs REINFORCEMENT — know the difference cold
METRICS: Precision (quality) | Recall (coverage) | F1 (balance)
  Use F1 when classes are imbalanced

NEURAL NETS: input → hidden layers (ReLU) → output (softmax/sigmoid) → loss → backprop
TRANSFORMER: self-attention = tokens look at each other with learned importance weights
LLM PATH: pre-train (next token) → instruction fine-tune → RLHF → deployment

PITFALLS:
  Overfitting: memorises training → fails on test → add dropout, more data
  Underfitting: too simple → more complex model, more features
  Data leakage: test data influences training → strict train/validation/test split
  Class imbalance: dominant class inflates accuracy → use F1, SMOTE, class weights
```
