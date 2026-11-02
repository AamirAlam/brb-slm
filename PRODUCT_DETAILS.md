# BRB — Before Retention Breaks

> BRB stands for “Before Retention Breaks.”

## Product summary

BRB is a specialized small language model for understanding why subscribers cancel and selecting an appropriate, business-approved retention response.

It is designed for small subscription-based SaaS businesses that lose recurring revenue when customers cancel for reasons such as:

- Price or budget pressure
- Low product usage
- Temporary need
- Missing features
- Product or integration problems

These reasons do not always mean the customer permanently wants to stop using the product. BRB identifies the customer's underlying intent and passes a structured result to a deterministic retention system. The system can suggest a lower plan, temporary pause, support intervention, or another approved alternative—while always respecting the customer's decision to cancel.

The goal is not to pressure customers with generic discounts. The goal is intent-based retention that addresses the actual problem.

## Target users and buyers

### Initial customer profile

- Small subscription-based SaaS businesses worldwide
- Businesses operating with small teams and limited retention budgets
- Businesses with relatively low or moderate monthly cancellation volume
- Businesses without a dedicated churn, retention, or customer-success operations team
- Businesses using Stripe or similar billing infrastructure

### Target buyers

- SaaS founders
- Growth managers
- Customer success teams
- Support and operations leads

### Customer problem

When a subscriber initiates cancellation, a business may need to read the cancellation message, infer the reason, decide whether an alternative is relevant, confirm offer eligibility, and respond quickly. Small teams often perform this work manually or use fixed cancellation flows that do not account for the customer's actual situation.

For example:

- “I cannot afford this anymore” may indicate a lower-priced plan is appropriate.
- “I only need this for a project starting in January” may indicate a temporary pause.
- “I barely use the product” may indicate a lower-usage plan.
- “The integration does not work” may require support or a product fix, not a discount.

The core problem is matching each customer's intent to an appropriate retention option without ignoring the reason they gave.

## Product workflow

The workflow begins when a subscriber starts to cancel.

1. The customer provides a cancellation reason, or skips the reason field.
2. BRB interprets the message and identifies the primary intent.
3. BRB optionally identifies a secondary intent when multiple reasons are present.
4. BRB extracts supporting evidence from the customer's message.
5. BRB returns a confidence or uncertainty signal.
6. BRB abstains and escalates to a human when the message is ambiguous, unsupported, or unclear.
7. Deterministic business software checks plan availability, offer eligibility, discount limits, contribution margin, and merchant policy.
8. The retention system suggests an approved alternative, such as a lower plan, temporary pause, support response, or offer.
9. The customer remains free to accept the alternative or complete cancellation.

Model failure must never block cancellation.

## Initial use case

The first version will focus on three high-value cancellation categories:

- Price or budget concerns
- Low usage
- Missing features or product limitations

The initial system will classify messages such as:

- “Your software is too expensive.”
- “I do not use it enough.”
- “I only need this for a short project.”
- “The feature I need is missing.”

The model will not independently generate discounts, change billing information, decide whether cancellation is allowed, or override merchant policy. Those actions remain under deterministic business rules.

## Why a specialized SLM

A narrow, domain-specific model may provide a useful balance between language understanding, predictable output, latency, privacy, and inference cost.

### Role of the SLM

- Interpret ambiguous cancellation language
- Identify implicit intent rather than relying only on keywords
- Handle multiple reasons in a single message
- Distinguish between similar intents
- Extract evidence spans from the message
- Return a fixed JSON structure
- Abstain when evidence is insufficient
- Route uncertain cases to human review

### Role of deterministic software

- Validate offer eligibility
- Calculate discount limits
- Confirm plan availability
- Enforce minimum contribution margin
- Apply merchant-specific policies
- Record cancellation reasons
- Calculate retention metrics
- Prevent unauthorized offers
- Ensure cancellation remains available

General-purpose LLMs may produce useful outputs, but they may have higher inference costs and less predictable behavior. A simple keyword matcher or traditional classifier may be cheaper, but may struggle with indirect, ambiguous, multi-intent, or conversational language.

The research question is not whether an SLM is automatically better. It is whether task-specific training provides a meaningful advantage over simpler approaches at a lower operational cost than a larger general-purpose model.

## Proposed model output

BRB should return a structured result containing:

- Primary cancellation intent
- Secondary intent, if present
- Supporting evidence from the user's message
- Confidence or uncertainty score
- Abstention status
- Structured reason for downstream decision-making

Example conceptual output:

```json
{
  "primary_intent": "price",
  "secondary_intent": "low_usage",
  "evidence": [
    "I cannot afford this anymore",
    "I barely use it"
  ],
  "confidence": 0.96,
  "abstain": false
}
```

If the user skips the reason field or provides insufficient information, the model should return `unknown` or abstain rather than inventing a reason.

## Research hypothesis

A small language model fine-tuned using parameter-efficient methods such as LoRA or QLoRA can classify subscription cancellation intents accurately enough for a real-world retention workflow, while reducing inference cost compared with a general-purpose LLM.

The initial model range is approximately 0.6B to 1.7B parameters, with larger open-weight models tested only if smaller models cannot handle difficult cases. The broader exploration range may include models from approximately 3B to 7B parameters.

## Evaluation strategy

All approaches will use the same intent taxonomy, held-out examples, and required output schema.

### Baselines

1. Keyword and regular-expression rules
2. TF-IDF with logistic regression
3. Sentence embeddings followed by logistic regression
4. Untuned open-weight SLM with structured prompting
5. Fine-tuned specialized SLM
6. Commercial general-purpose LLM with an equivalent classification prompt

The complete workflow will also be compared against fixed cancellation reasons, fixed offers, and existing cancellation or retention capabilities available through platforms such as Stripe and other competitors.

### Primary metrics

- Macro F1 across intent categories: target of at least 0.90
- Multi-intent F1: target above 0.85
- Correct abstention on ambiguous examples: target above 0.95
- Valid JSON/schema output: target of at least 99%
- Evidence-grounded classification
- P95 inference latency below 500 ms
- Stretch latency goal below 150 ms
- Lower inference cost per 1,000 classifications than selected general-purpose LLM baselines
- Zero unauthorized offer selection
- Successful completion of the cancellation flow even when classification fails

### Business metrics

If sufficient merchant traffic is available, a randomized pilot should measure:

- 60-day retention
- Contribution margin
- Subsequent cancellation
- Offer acceptance
- Revenue retained
- Customer experience
- Manual review time saved

Better classification alone does not prove better business value. The system must demonstrate that relevant recommendations improve outcomes without creating unnecessary discounts or harming customer trust.

## Evaluation dataset

### Planned data volume

- 3,000–5,000 initial synthetic cancellation examples
- 1,000–2,000 real-world examples from participating businesses, where permission is available
- At least 500 independently labeled held-out test examples

### Dataset sources

- Synthetic cancellation messages based on documented intent categories
- Voluntary, de-identified customer feedback from participating businesses
- Publicly available examples when licensing and usage terms permit training
- Merchant-provided plans, offers, and eligibility policies

### Required coverage

The dataset should include:

- Direct and indirect wording
- Ambiguous messages
- Multiple reasons in one message
- Negation
- Slang and informal language
- Missing context
- Messages with no stated reason
- Explicit cancellation requests
- Cases where a discount would not address the issue

### Labeling guide

Each example should be labeled for:

- Primary intent
- Secondary intent
- Supporting evidence span
- Ambiguity or abstention requirement
- Offer relevance, where applicable

Human reviewers should independently label a portion of the dataset, resolve disagreements, and check annotation consistency. Training, validation, and test sets must remain separate, with safeguards against paraphrase and semantic leakage.

## Privacy and security

Cancellation messages may contain financial details, health information, email addresses, account identifiers, or other sensitive data. BRB should minimize the data it collects and only use information needed for intent classification.

Safeguards include:

- Remove or redact personally identifiable information
- Use only synthetic, licensed, or explicitly permitted data
- Encrypt authorized records
- Restrict access to raw and labeled data
- Define data retention periods
- Keep payment credentials with the billing provider
- Process Stripe events and subscription changes on the backend
- Do not send enterprise data to third-party LLM providers when an in-house deployment is selected

## Competitive positioning

Existing products and platforms may provide cancellation management, retention flows, analytics, or generic offers. Examples considered during research include Stripe and other retention or billing tools.

### Differentiator

BRB aims to match cancellation reasons with appropriate, negotiable, merchant-approved responses rather than applying generic discounts.

### Market gap

Smaller SaaS businesses need a simple and affordable workflow that understands why customers cancel without requiring a dedicated retention team or expensive general-purpose LLM infrastructure.

### Defensibility

The model itself may not be difficult to reproduce. The stronger advantage comes from the complete system:

- High-quality, permissioned cancellation data
- Domain-specific intent taxonomy
- Evidence and abstention labels
- Merchant-specific offer rules
- Reliable workflow integration
- Cost and latency optimization
- Evaluation against real business outcomes
- Feedback loops from reviewed recommendations and offer outcomes

This advantage depends on acquiring data legally and ethically and building trust with participating businesses.

## Assumptions to validate

- Businesses receive enough cancellation requests for the tool to be useful.
- Customers provide enough information for intent classification.
- Cancellation reasons can be mapped to suitable approved actions.
- Some customers will accept relevant alternatives.
- The system will perform better, cost less, or save more time than existing rules.
- Businesses will pay for measurable retention value.
- Real-world cancellation language will differ enough from synthetic examples to justify domain-specific training.

## Key risks and failure criteria

### 1. Model performance

The specialized SLM may not outperform rules, logistic regression, or embeddings, especially on ambiguous messages.

**Response:** Prefer the simpler approach if it performs comparably at lower cost and maintenance effort.

### 2. Data quality and availability

Synthetic examples may not reflect real customer language, and obtaining permissioned data may be difficult.

**Response:** Validate the problem and data access early with participating businesses.

### 3. Business value

Accurate intent classification may not increase retention or retained revenue.

**Response:** Separate model evaluation from randomized business experiments and report the result transparently.

### Reconsider the SLM approach if

- A simpler model provides comparable accuracy and abstention performance.
- Fine-tuning does not improve difficult cases.
- Cost savings do not justify training and maintenance.
- Latency or infrastructure requirements are too high.
- Better classification does not improve retention or customer outcomes.

## Development strategy

1. Collect or generate cancellation examples.
2. Define intent categories and annotation guidelines.
3. Remove PII and confirm data permissions.
4. Build rule-based, traditional ML, embedding, and prompted-model baselines.
5. Fine-tune an open-weight SLM using LoRA or QLoRA.
6. Evaluate difficult cases such as negation, ambiguity, multi-intent messages, and missing context.
7. Test quantized inference on CPU and GPU.
8. Connect the strongest candidate to a lightweight cancellation workflow.
9. Add deterministic merchant-approved offer and eligibility rules.
10. Run human review and, if possible, a controlled merchant pilot.

## Compute and technology

### Tools

- Hugging Face Transformers
- PEFT
- LoRA or QLoRA
- JSON and JSON Schema
- Backend integration with Stripe sandbox
- Reproducible experiment and evaluation scripts

### Hardware

Initial experiments target an NVIDIA GPU with approximately 16–24 GB of VRAM. A 24 GB GPU is preferable for larger models, longer sequences, or larger batch sizes.

Quantized inference should be tested on both CPU and GPU. Final deployment requirements depend on model size, input length, batch size, quantization, and traffic concurrency.

## Proposed timeline

### Weeks 1–2: Problem validation

- Interview 10–15 SaaS founders or subscription businesses
- Review existing cancellation and retention workflows
- Define the intent taxonomy and research questions
- Design the architecture and evaluation methodology

**Outcome:** Problem-validation report, initial taxonomy, architecture, and evaluation plan.

### Weeks 3–4: Dataset and baselines

- Gather or generate 3,000–5,000 examples
- Create annotation guidelines
- Label primary and secondary intents, evidence, and ambiguity
- Build leakage-resistant train, validation, and test splits
- Implement baseline systems

**Outcome:** Documented dataset, annotation guide, baseline implementations, and initial benchmark.

### Weeks 5–6: Modeling and optimization

- Fine-tune the selected open-weight model
- Evaluate difficult cases
- Test quantization and inference optimization
- Consider a larger model only if needed

**Outcome:** Fine-tuned model or adapter, reproducible training scripts, experiment logs, and baseline comparison.

### Weeks 7–8: Prototype integration

- Integrate the strongest candidate into a cancellation flow
- Add deterministic merchant-approved offer rules
- Add eligibility checks and analytics safeguards
- Integrate with Stripe sandbox
- Ensure model failure never blocks cancellation

**Outcome:** Working prototype, validated workflow, and prioritized improvements.

### Week 9: Final evaluation

- Freeze the test set
- Compare classification, multi-intent handling, evidence grounding, abstention, JSON validity, latency, cost, and offer relevance
- Test unclear reasons and explicit cancellation requests

**Outcome:** Final benchmark, error analysis, human-review findings, and reliability report.

### Week 10: Final deliverables

- Select the best practical approach
- Document methodology, results, limitations, and failure cases
- Package the model or alternative evaluation pipeline
- Prepare the model card, prototype, presentation, and technical report

## Team responsibilities

- **Aamir:** Technical leadership, architecture, model integration, and overall delivery
- **Dishti:** Data analysis, project coordination, documentation, and milestone tracking
- **Lanjita:** Literature review, compute analysis, and research documentation
- **Yash:** Data design, model evaluation, experiments, and benchmarking
- **Neha:** Risk analysis, business impact, policy constraints, validation, and retention strategies

## Deliverables

If approved, the project will deliver:

- A LoRA, QLoRA, or other parameter-efficient adapter for a specialized small language model
- Primary and secondary cancellation-intent classification
- Evidence extraction and abstention support
- Reproducible data preparation, annotation, training, validation, inference, and benchmarking scripts
- Versioned configurations, dependencies, random seeds, and experiment logs
- Approximately 3,000–5,000 labeled development examples
- At least 500 human-reviewed evaluation examples
- Transparent comparison against rules, traditional ML, embeddings, untuned SLMs, and a commercial LLM
- Results covering classification, grounding, output validity, latency, cost, and error analysis
- Research paper and technical documentation
- Well-documented Git repository
- Web-based cancellation-flow prototype
- Merchant-configured offers and eligibility checks
- Stripe sandbox integration
- Safe fallback when the model is uncertain or unavailable
- Recorded demonstration and final presentation
- Limited usability pilot, if suitable partners and traffic are available

## Progress management

- Weekly planning with clear deliverables, owners, and deadlines
- Shared task board with pending, in-progress, blocked, and completed states
- Short weekly team meetings for progress, blockers, experiments, and priorities
- Experiment logs, data versions, model metrics, and decision records
- Phase reviews against the execution plan
- Concise weekly reports covering completed work, measurable results, blockers, risks, and next steps

## Founder and technical background

Aamir is a full-stack engineer with five years of experience building resilient front-end and back-end systems for high-stakes domains.

Relevant experience includes:

- Building testable microservices with test-driven development
- Designing high-throughput web applications connected to real-time blockchain events
- Managing distributed application state and low-latency interfaces
- Leading technical teams and delivering a liquidation-extraction pipeline for lending markets under a four-week deadline
- Winning multiple Elite India hackathons and reaching finalist status
- Building an agentic conversational scam-detection application for LinkedIn and recruitment platforms
- Applying probabilistic thinking, information theory, structured evaluation, and failure-mode analysis to agentic AI
- Fine-tuning a 3B-parameter SLM for context distillation and PII filtering
- Building data-labeling pipelines and preparing low-rank adapter fine-tuning experiments

The broader engineering approach is based on first principles, hypothesis testing, defensive design, and measurable failure analysis rather than treating language models as black boxes.
