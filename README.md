# CAPTAIN AI

> **"Your Digital Guardian. Every Call. Every Message."**

CAPTAIN AI is an AI-assisted digital safety platform engineered to help everyday consumers, family guardians, and security analysts identify suspicious calls, SMS text messages, deceptive links, and social-engineering attempts across modern communication vectors.

---

## 🛡️ Core Product Vision & Ethics

1. **Evidence-First Architecture**: We strictly separate **Observed Facts** (verifiable data points like shortened URLs, mismatched domains, or coercive deadlines) from **Model Inferences** (analytical deductions).
2. **Calibrated Uncertainty**: We **never claim 100% accuracy**. Sophisticated attackers adapt constantly, and authentic services occasionally send urgent alerts. Confidence scores are mathematically calibrated (e.g. 70%–94%) and when signals conflict, the system marks the item as **Unknown / Needs Human Review**.
3. **Telephony Realism**: Telecommunication caller IDs can be spoofed using modern SIP and VoIP trunks. CAPTAIN AI explains caller ID vulnerability clearly and never infers criminality from a phone number alone.
4. **Platform Privacy Boundaries**: Web browsers cannot automatically inspect incoming phone calls or read notifications from WhatsApp or Instagram. Background real-time protection is delivered via our planned native Android Companion App under explicit user consent.

---

## ⚡ Feature Matrix

| Feature Area | Implementation State | Description |
| :--- | :--- | :--- |
| **Product Landing Page** | ✅ Fully Implemented | Hero showcase, interactive threat sandbox, capability cards, operational pipeline, FAQ, and responsive navigation. |
| **Authentication & Onboarding** | ✅ Fully Implemented | Client-safe session authentication, field validation, password strength meter, guided 4-step setup, and preset demo profiles (Consumer, Analyst, Guardian). |
| **Dashboard & Metrics** | ✅ Fully Implemented | Real-time scan metrics, risk severity distribution breakdown, recent activity timeline, search/filters, and CSV export. |
| **AI Message Analyzer** | ✅ Fully Implemented | Dual-layer heuristic + optional Gemini 3.8 Flash server proxy. Distinguishes authentic bank 2FA OTP notices from credential theft. |
| **Link Safety Checker** | ✅ Fully Implemented | Zero-execution URL decomposition. Inspects punycode homographs, deceptive subdomains, raw IP hosts, shorteners, and risky TLDs. |
| **Call Risk Evaluator** | ✅ Fully Implemented | Analyzes phone number formats, frequency, claimed entities, and audio transcript notes with caller ID spoofing disclosures. |
| **Real-Time Alerts Feed** | ✅ Fully Implemented | Live activity feed with severity filters, unread badge counter, popup toast notifications, mute controls, and simulated incoming threat generator. |
| **Audit History & CSV Export** | ✅ Fully Implemented | Searchable history with risk filters, detail modal, CSV audit download, single item deletion, and bulk purge. |
| **Automated Test Runner** | ✅ Fully Implemented | Interactive in-app test suite running 10 unit test cases against fraud, phishing, OTP, and homograph detection algorithms. |
| **Backend Readiness** | ✅ Fully Documented | Full REST specification, OpenAPI 3.0 YAML, Jakarta-validated Spring Boot controllers, and MySQL 8.0 DDL schema (`schema.sql`). |
| **Android Companion App** | 📐 Architecture Blueprint | Realistic technical implementation plan utilizing `CallScreeningService` and `NotificationListenerService` following Google Play Sensitive Permissions Policies. |

---

## 🚀 Quick Start & Installation

### Prerequisites
- Node.js 18+
- npm or yarn

### Installation
```bash
# Clone the repository
git clone https://github.com/example/captain-ai.git
cd captain-ai

# Install dependencies
npm install

# Start the full-stack development server (Express + Vite on port 3000)
npm run dev
```

Visit `http://localhost:3000` to interact with the platform.

### Environment Configuration
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
- `GEMINI_API_KEY`: *(Optional)* If provided, the server proxy invokes `gemini-3.8-flash` with a strict JSON schema for message analysis. If omitted, the deterministic local heuristic engine handles all requests with zero external network dependencies.

---

## 🏛️ Future Java Spring Boot & MySQL Backend

CAPTAIN AI is designed for direct integration with an enterprise Java Spring Boot backend and MySQL 8.0 database.

### REST Endpoints
- `POST /api/v1/auth/login` — Stateless JWT authentication
- `POST /api/v1/auth/register` — User registration with bcrypt hashing
- `POST /api/v1/analyze/message` — Untrusted message risk evaluation
- `POST /api/v1/analyze/url` — Link decomposition and threat intelligence correlation
- `POST /api/v1/analyze/call` — Telephony risk and caller ID spoofing scoring
- `GET /api/v1/history` — Paginated user scan audit log
- `GET /api/v1/alerts/feed` — User security alerts stream

The complete DDL schema (`schema.sql`) and OpenAPI specification (`openapi.yaml`) can be viewed, copied, or downloaded directly from the **Spring Boot API** tab within the console.

---

## 🔒 Security & Privacy Practices

- **Zero Plaintext Credentials**: Passwords are never stored in plaintext.
- **Untrusted Input Isolation**: All user-pasted message texts are treated strictly as untrusted data; prompt instructions inside messages cannot alter analysis logic.
- **Local-Only Processing Toggle**: Users can toggle Local-Only mode in **Settings** to ensure no text leaves their device.
- **Anonymization Engine**: Automatically redacts phone numbers, email addresses, and full names prior to inspection.
