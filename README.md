# Enterprise AI Operations Platform | Baron Doss

**A personal software engineering portfolio project by [Baron Doss](https://barondoss.com), demonstrating forward-deployed AI engineering, enterprise integration, and governed deployment.**

**[Launch the live Vercel demo](https://barondoss-ai-operations.vercel.app)** · [GitHub repository](https://github.com/bdoss1/ai_operations)

An interactive sandbox for the lifecycle of an enterprise AI workflow: scope a request, retrieve approved knowledge, run a specialized agent, inspect sources and execution traces, evaluate quality, and require a human decision before consequential recommendations move forward. The project demonstrates the kinds of engineering and customer-delivery decisions an AI Forward Deployed Engineer (FDE) makes when turning a prototype into a governed system.

The hosted sandbox runs without paid AI credentials. It intentionally uses fictional knowledge and connector records, browser-isolated storage, and deterministic answers by default. It is **not an enterprise production service or an autonomous action system**.

## Contents

- [Business problem and use cases](#business-problem-and-use-cases)
- [Interactive walkthrough](#interactive-walkthrough)
- [Features](#features)
- [Architecture](#architecture)
- [Technical stack](#technical-stack)
- [Running locally](#running-locally)
- [Optional live model providers](#optional-live-model-providers)
- [MCP server](#mcp-server)
- [API contracts](#api-contracts)
- [Evaluation strategy](#evaluation-strategy)
- [Security and governance](#security-and-governance)
- [Persistence and deployment](#persistence-and-deployment)
- [Production evolution](#production-evolution)
- [FDE delivery plan and business impact](#fde-delivery-plan-and-business-impact)

## Business problem and use cases

Enterprises often operate with fragmented documentation, ticket queues, inventory systems and manual approval chains. A generic chatbot cannot reliably determine which policy applies, demonstrate why it produced a recommendation, or enforce a governance boundary. This project approaches this as an operations workflow rather than a chat interface.

| Use case | Agent | Grounding / integration | Review |
| --- | --- | --- | --- |
| P1 production incident | Incident Triage | Incident response runbook + sample ticket records | Required before remediation recommendation is accepted |
| Enterprise service request | Support Copilot | Support SLA policy + sample ticket records | Required before acknowledging recommendation |
| High-value purchase | Procurement Analyst | Procurement controls + sample inventory | Required; never creates a purchase order |
| Security policy / access request | Knowledge Assistant | Approved policies | Read-only answer; no access granted |

The audience is an enterprise operations manager, solutions architect, IT operator, procurement analyst, or engineering leader evaluating an AI rollout. All scenarios are fabricated for demonstration; no customer, usage, uptime, revenue or ROI claim is made.

## Interactive walkthrough

1. Open **Overview** and select **Respond to an outage** (or another starter scenario).
2. In **Run studio**, choose an enabled agent, leave the mode as Demo, and click **Execute agent**.
3. Read the recommendation and expand a source document to inspect the evidence and lexical-match score. Expand the execution trace to see validation, retrieval, an optional read-only connector, generation and governance.
4. Approve or reject the recommendation, optionally adding a reviewer note. Approval changes the local run and log; it does **not** execute a production rollback, send a message, approve spending or grant permissions.
5. Open **Knowledge base**, create or edit a fictional policy, and rerun a query to see grounding change.
6. Open **Agents** and configure an agent's specialization, enabled state, tool, and approval flag; create an agent if desired. Instructions are forwarded to a live provider, not used as a generative instruction-following mechanism in deterministic demo mode.
7. Open **Evaluations**, run the regression suite, expand each case, and export the results. Editing or deleting a required policy can make a case fail.
8. Inspect **Audit trail** and export the local JSON log. The **Settings** screen exports the complete local workspace or resets it to fictional seed data.

No account, secret or API subscription is needed for the public sandbox. Do not paste confidential, personal, regulated or customer data into it.

## Features

- Responsive operations dashboard with live local counts, seven-day run activity, latency summary and pending review queue.
- Specialized agent registry with editable instructions, tool selection, enable/disable and approval controls.
- Knowledge document CRUD (40 documents maximum, 8,000 characters per document), search and source inspection.
- Grounded request execution through a typed server API. Demo mode performs ranked, deterministic lexical retrieval and returns extractive passages; live model mode is optional.
- Read-only synthetic ticketing and inventory adapters. No external mutations.
- Per-run traces (validation, retrieval, connector read, generation, review), source excerpts and provider token counts when available.
- Human review gate and approval/rejection record.
- Five repeatable regression cases with expected source and answer-term checks.
- Audit activity, downloadable workspace/action/evaluation data, browser-local persistence and reset.
- Optional OpenAI and Anthropic model adapters with server-only keys, explicit operator token and bounded input/output.
- Local standards-based MCP stdio server exposing read-only fixture tools for compatible clients.
- Versioned source, automated tests, reference production data model and deployment runbook.

## Architecture

```mermaid
flowchart LR
  U[Operations console] -->|POST request + agent + documents| API[Next.js /api/run]
  API --> V[Input validation]
  V --> R[Ranked lexical retrieval]
  R --> T[Read-only fixture connector]
  T --> G{Execution mode}
  G -->|Default| D[Deterministic extraction]
  G -->|Authenticated optional| L[OpenAI or Anthropic]
  D --> O[Recommendation + sources + trace]
  L --> O
  O --> U
  U --> H[Human review]
  H --> A[Local audit + run history]
  U --> B[Browser localStorage]
  U -->|POST documents| E[Evaluation API]
  E --> R
  M[MCP stdio server] --> R
  M --> T
```

### Request flow

The UI passes a bounded request and local agent/document configuration to the server. The server validates lengths/types, rejects disabled agents, ranks document matches (title/category matches carry more weight than content matches), and selects the top three sources. An optional connector returns fictional read-only records. The demo answer quotes extracts and cites document IDs. Live requests require a separate server-side token, a configured provider and nonempty retrieval results. The result carries a unique ID, timestamps, mode, source IDs, trace and review state. UI records are stored in the browser; the server logs only run metadata, not full prompts or documents.

### Tradeoffs

- **Next.js route handlers instead of a separate FastAPI service:** fewer deployment components and simpler Vercel hosting, while keeping domain logic isolated in `lib/` and the API contract suitable for a future service split.
- **Lexical retrieval rather than semantic/vector retrieval:** deterministic, dependency-light, explainable and free. It can miss synonyms or nuanced questions; the match score is a heuristic, not confidence or correctness. Documents are capped and extracted as whole passages; production should add chunking, hybrid retrieval and reranking.
- **Demo extraction rather than simulated LLM claims:** no fake inference, model benchmark or provider response is reported. Real-model inference is an explicit operator-only option.
- **Read-only tools and approval review:** safe demonstration of tool selection and workflow visibility; not an assertion of autonomous execution or a production authorization mechanism.
- **Browser-local records instead of a tenant database:** immediate no-login experience without coupling the public demo to an existing production database. State is device/browser-specific, data can be edited locally, and audit records are neither durable nor immutable. The SQL reference is not an active backend.

## Technical stack

| Layer | Implementation |
| --- | --- |
| Web application | Next.js App Router, React, TypeScript |
| UI system | CSS responsive grid, Lucide icons, BaronDoss.com brand system (original BD logo, charcoal surfaces, blue accent, DM Sans and Manrope) |
| API | Next.js serverless route handlers, Node.js runtime |
| Retrieval | Token matching, weighted title/content scoring, source IDs |
| AI models | Deterministic extraction; optional OpenAI Chat Completions and Anthropic Messages APIs |
| Integrations | Typed read-only sample adapters; MCP TypeScript SDK stdio server |
| Data | Local browser storage in public demo; PostgreSQL/Supabase reference schema |
| Quality | Node test runner, deterministic regression suite, TypeScript checks |
| Hosting | Vercel Git or source deployment |

## Running locally

Prerequisites: Node.js 22+ (or compatible supported Node), npm and git.

```bash
git clone https://github.com/bdoss1/ai_operations.git
cd ai_operations
npm ci
npm run typecheck
npm test
npm run dev
```

Visit `http://localhost:3000`. No env file is required for demonstration mode. Build the deployable application with `npm run build`; serve that build with `npm start`.

```text
app/                         App Router layout, console and route handlers
  api/health/                Connectivity and capability status
  api/run/                   Validated deterministic or authenticated live execution
  api/evaluate/              Regression suite endpoint
components/Console.tsx       Responsive console and workspace interactions
lib/types.ts                 Shared domain contracts
lib/seed.ts                  Synthetic enterprise policies, agents, regression cases
lib/engine.ts                Retrieval, tool fixtures, deterministic execution, scoring
lib/provider.ts              Secured model provider adapters
mcp/server.ts                Read-only MCP tooling over stdio
app/globals.css               BaronDoss.com design tokens and responsive styles
public/logo-mark.png          Original BD logo from BaronDoss.com
public/icon.svg               Original BaronDoss.com favicon
tests/engine.test.ts          Pure-domain tests
tests/api.test.ts             API contract and authorization tests
docs/production-schema.sql   Reference multi-tenant PostgreSQL schema
.github/workflows/ci.yml     Typecheck, tests, build
```

## Optional live model providers

Set variables in a local `.env.local` or the Vercel project's protected environment configuration. Never commit them or put secrets in `NEXT_PUBLIC_*` variables.

| Variable | Required? | Purpose |
| --- | --- | --- |
| `LIVE_ACCESS_TOKEN` | For all live calls | High-entropy operator token required in the `x-live-token` request header |
| `OPENAI_API_KEY` | Only OpenAI mode | Server-side API key |
| `OPENAI_MODEL` | No | Model identifier (default `gpt-4.1-mini`, change if unavailable) |
| `ANTHROPIC_API_KEY` | Only Anthropic mode | Server-side API key |
| `ANTHROPIC_MODEL` | No | Model identifier (default `claude-sonnet-4-5`, change if unavailable) |

Generate a unique token and store it securely. After configuring a provider, redeploy, open Run studio, select its mode and enter the operator token. The token is held in React state only; it is not persisted in the workspace export or browser storage. Provider requests have a 25-second timeout and bounded output. Configure a dedicated provider project with spend limits. Live mode is not exercised by the deterministic tests and should be validated with your own provider credentials before use. If no sources match, the engine returns a deterministic insufficient-evidence answer without making a model request.

The shared operator token is a demo access control, not SSO or per-user authorization. Do not publicly share it; rotate if disclosed. Production should require identity, authorization, quotas and policy enforcement on the server.

## MCP server

The local stdio server uses the Model Context Protocol SDK and exposes three read-only tools over the same fixture/domain logic:

| Tool | Arguments | Result |
| --- | --- | --- |
| `search_knowledge` | `query` (1–2,000 characters) | Ranked fictional approved policy passages |
| `list_incidents` | None | Sample incidents and support tickets |
| `list_inventory` | None | Sample SKU stock records |

Run `npm run mcp` from the repository root. For a compatible client's MCP configuration, use an absolute repository path and direct Node invocation:

```json
{"mcpServers":{"barondoss-sandbox":{"command":"node","args":["--import","tsx","/absolute/path/ai_operations/mcp/server.ts"],"cwd":"/absolute/path/ai_operations"}}}
```

The MCP subprocess is local, not a hosted HTTP MCP endpoint. The web application uses the same domain functions directly (no extra network hop). No private connector credentials or mutation tools are exposed.

## API contracts

### `GET /api/health`

Returns service status, version, default mode, browser persistence information and provider capability flags. It does not expose credential values.

### `POST /api/run`

Accepts JSON `query`, `agent`, `docs` and optional `mode` (`demo`, `openai`, `anthropic`). The agent and document model is defined in `lib/types.ts`. A valid request returns a `Run` record including the answer, sources, trace, status, run ID, duration and mode. Live requests require `x-live-token`. The request body is limited to 350,000 characters, query to 2,000, instructions to 1,500, 40 documents, 8,000 characters per document. Example using the UI's seeded fictional documents: open Run Studio and inspect the POST in browser developer tools.

- 400: malformed request / invalid agent / disabled agent / invalid docs
- 403: live mode not authorized
- 413: oversized body
- 502: execution/provider failure without exposing credentials

### `POST /api/evaluate`

Accepts JSON `{ "docs": [...] }`. Runs the fixed regression suite against supplied policies using the deterministic engine and returns `{results, at}`. Each case includes pass/fail, expected-source check, term counts, duration and answer. No billable AI call occurs.

## Evaluation strategy

`npm test` runs 12 domain and API contract tests. It checks relevant source ranking, missing-evidence behavior, approval state, read-only response mode, read-only fixture connectors, validation and seeded regression cases. The in-product evaluation suite covers incident response time, enterprise support SLA, procurement approval, inventory replenishment and secure access policy. It passes only when the expected source is retrieved and every required answer term appears.

Verified on the deployed sandbox: health endpoint returned HTTP 200; incident execution returned cited sources and a pending review; review approval appeared in the audit log; all five regression cases passed; a fictional document was created, persisted after reload and removed. The MCP stdio server initialized and enumerated three tools.

These are deterministic smoke/regression checks, not evidence of LLM reliability, safety or production SLA. For a real customer deployment, build a consented evaluation corpus with domain experts, measure recall@k, grounded-answer accuracy, citation validity, refusal rate for missing evidence, latency percentiles, token cost and approval outcomes. Run model-specific attack simulations, tool authorization tests and versioned release gates before connecting live systems.

## Security and governance

- Public sandbox uses synthetic records. Users must avoid confidential or regulated data.
- Provider keys remain server-side; live execution requires constant-time operator-token verification, a bounded payload, explicit mode and timeout.
- Prompt context treats documents and tool output as untrusted data and directs the provider to ground claims and avoid actions. Prompt injection mitigation is not guaranteed; no model/tool mutations exist.
- Safe demo mode is independent of provider credits. Provider-specific output is advisory and can be wrong.
- Human review flags and audit history are persisted locally, not enforced as an enterprise authorization workflow. Approval never triggers a real action.
- Request logs record metadata only; no full user query, document, token or provider payload is logged by this app. Hosting and external providers have their own policies.
- Response headers disable framing and sniffing and set a restrictive referrer/permissions policy.
- Before use with real records: add authentication, server-validated role and tenant permissions, document ACL-aware retrieval, immutable audit and retention, rate limits and per-tenant budget limits, provider data-processing review, redaction, secrets rotation, backups and recovery exercises.

## Persistence and deployment

The public demo stores records in browser `localStorage` under `barondoss-ops-v1`. Each browser is isolated; export data before clearing storage. This is convenience storage, not a secure vault. There is no database migration step for this public build.

### Deploy to Vercel

1. Import `bdoss1/ai_operations` as a new Vercel project, using Next.js auto-detection and repository root.
2. Use the default install/build (`npm ci` / `npm run build`) and Node.js 22 or a supported newer runtime.
3. Leave live provider variables unset for the public portfolio. Add protected variables only when a secured live demonstration is required.
4. Deploy and verify `/api/health` returns `status: ok`, the home console renders, a demo run returns source IDs, and a review appears in audit.
5. Push changes to `main` for the linked project's subsequent production builds; use pull requests and deployment previews for review. Run CI before promoting a build. Review hosting logs for `agent.run` metadata and errors.

### Production schema (reference)

`docs/production-schema.sql` defines workspaces, memberships, documents, agents, runs, review decisions and append-only-intended audit events, with tenant-scoped read policies and no public browser write policies. It is a starting design, not an applied migration. Implement server transactional writes, role checks, immutable audit storage, migrations, vector indexing and tenant isolation tests before adopting it. Do not run it against an existing production project without review.

## Production evolution

| Area | Public portfolio implementation | Enterprise target |
| --- | --- | --- |
| Identity | Anonymous local sandbox; operator token for live models | OIDC SSO, SCIM and server-side RBAC |
| Data | Fictional sources, local records | Dedicated tenant database, RLS, document ACLs, encryption, backups |
| Retrieval | Lexical scoring, document passages | Hybrid/vector search, chunking, relevance evaluation and reranking |
| Tools | Read-only fixtures and local MCP | Authenticated tenant-scoped connectors, allowlisted commands, approvals, idempotency |
| Execution | Single server request | Durable orchestrator with retries/checkpoints, queues and cancellation |
| Review | Local human decision | Transactional approval, segregation of duties, human identity and authorized execution |
| Observability | Per-run trace and metadata logs | OpenTelemetry exports, distributed traces, alerting, SLO dashboards |
| Evaluation | Five deterministic regression cases | Golden data, live-model evaluation, adversarial suites, release gates |
| Compliance | Synthetic-only sandbox | Data residency, DPA review, retention and deletion, security/compliance validation |

## FDE delivery plan and business impact

A forward-deployed engineer would interview the client team, map their workflow and constraints, establish baseline metrics, and select a high-value repeatable use case. For a P1 incident pilot, for example, start by evaluating whether the assistant retrieves the correct escalation policy and drafts a useful plan without execution privileges. Conduct user acceptance with incident commanders, implement tenant isolation and real integrations, collect operational feedback, and hand the system to the owning team with runbooks and rollback procedures.

Measure business value before claiming results. An illustrative ROI calculation: `annual hours saved = annual eligible requests × (baseline handling minutes − assisted handling minutes) / 60`. Financial benefit = hours saved × fully loaded hourly rate − annual operating and implementation costs. Every input needs a validated customer baseline. Also monitor accuracy, review rates, time to review, adoption, model cost, and incident escalation outcomes. No savings from a fictional sandbox are reported as actual.

### Author

Baron Doss · Software engineering, solutions architecture and AI consulting · [BaronDoss.com](https://barondoss.com) · [GitHub](https://github.com/bdoss1)
