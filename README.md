# Smart Construction OS

A full-stack, enterprise-grade Construction Management Platform connecting **Workers**, **Contractors**, and **Builders**. Features instant worker hiring, invoicing, daily transaction & cash flow tracking, emergency SOS alerts, and role-based dashboards.

---

## 1. Tech Stack

- **Frontend**: Vanilla JavaScript (ES6+), HTML5, CSS3 with responsive glassmorphism design system. Zero external frontend framework dependencies.
- **Backend**: Node.js & Express.js REST API.
- **Database**: MongoDB with Mongoose ODM (supports MongoDB Atlas cloud database and local instances).
- **Authentication**: JWT (JSON Web Tokens) with `bcryptjs` password hashing and role-based access control.

---

## 2. Project Architecture

```
smart_construction/
├── index.html                   # Main application UI
├── styles.css                   # Core CSS design system
├── api.js                       # Centralized API service for frontend
├── app.js                       # Dashboard, Auth, Invoices & Worker logic
├── hiring.js                    # Contractor Hiring module
├── hiring.css                   # Hiring interface styling
├── cashflow.js                  # Daily cash flow & financial transactions
├── sos.js                       # SOS Emergency alert handling
├── i18n.js                      # Multi-language translation engine
├── server.js                    # Frontend static server (Port 3000)
├── package.json                 # Root package scripts
├── README.md                    # System documentation
│
└── backend/
    ├── server.js                # Express REST API Server (Port 5000)
    ├── package.json             # Backend dependencies
    ├── .env                     # Environment variables
    ├── .env.example             # Template environment variables
    ├── test-flow.js             # 18-step automated end-to-end test suite
    ├── config/
    │   └── db.js                # MongoDB connection handler & seeder trigger
    ├── models/
    │   ├── User.js              # User authentication model
    │   ├── Worker.js            # Worker profile & rate cards
    │   ├── Contractor.js        # Contractor company & projects
    │   ├── HiringRequest.js     # Relational Contractor-Worker hiring contracts
    │   ├── Invoice.js           # Digital bills & receipts
    │   ├── Transaction.js       # Income & expense records
    │   ├── SOS.js               # Emergency safety alerts
    │   └── WorkerRecord.js      # Worker daily earnings & profit records
    ├── routes/
    │   ├── authRoutes.js        # /api/auth
    │   ├── workerRoutes.js      # /api/workers
    │   ├── contractorRoutes.js  # /api/contractors
    │   ├── hiringRoutes.js      # /api/hiring
    │   ├── invoiceRoutes.js     # /api/invoices
    │   ├── transactionRoutes.js # /api/transactions
    │   └── sosRoutes.js         # /api/sos
    ├── controllers/
    │   ├── authController.js
    │   ├── workerController.js
    │   ├── contractorController.js
    │   ├── hiringController.js
    │   ├── invoiceController.js
    │   ├── transactionController.js
    │   └── sosController.js
    ├── middleware/
    │   └── authMiddleware.js    # JWT verification & role authorization
    └── utils/
        ├── generateToken.js     # JWT signing
        └── seeder.js            # Auto-seed initial demo workers & contractor
```

---

## 3. Installation & Setup

### Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- A MongoDB instance: either a free [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) cluster or local MongoDB daemon.

### Step 1: Clone and Install Dependencies

#### Install Frontend
```bash
npm install
```

#### Install Backend
```bash
cd backend
npm install
```

---

## 4. Database Setup (MongoDB Atlas & Local)

### Option A: MongoDB Atlas (Cloud - Recommended)
1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) and sign in.
2. Create a free **M0 Sandbox** cluster.
3. Under **Security > Database Access**, create a user with read/write privileges (e.g. `smart_admin`).
4. Under **Security > Network Access**, click **Add IP Address** and choose **Allow Access From Anywhere** (`0.0.0.0/0`) for development.
5. In your cluster dashboard, click **Connect > Drivers > Node.js** and copy your connection string:
   ```
   mongodb+srv://<username>:<password>@cluster0.abcde.mongodb.net/smart_construction?retryWrites=true&w=majority
   ```
6. Paste the URI into `backend/.env`.

### Option B: Local MongoDB
Ensure your local `mongod` service is running:
```powershell
net start MongoDB
```

### Environment Configuration (`backend/.env`)
Create or edit `backend/.env` with your values:
```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.abcde.mongodb.net/smart_construction?retryWrites=true&w=majority
JWT_SECRET=sc_jwt_secret_key_2024_dev
```

---

## 5. Running the Application

### Start the Backend API Server
```bash
cd backend
npm run dev
# or: node server.js
```
*The server connects to MongoDB, seeds initial demo workers if empty, and listens on `http://localhost:5000`.*

### Start the Frontend Static Web Server
In the root directory:
```bash
npm run dev
# or: node server.js
```
Open your browser and navigate to:
```
http://localhost:3000
```

---

## 6. Database Collections & Schema Design

### Key Relational Model:
```
User
 ├── Worker Profile (userId -> User._id)
 └── Contractor Profile (userId -> User._id)

HiringRequest
 ├── contractorId -> User._id (Authenticated Contractor)
 ├── workerId     -> User._id (Selected Worker)
 ├── status       -> pending | accepted | rejected | cancelled | completed
 └── details      -> jobTitle, workDescription, location, paymentType, dailyRate, fixedPrice
```

### Collections:
1. **`users`**: Authentication credentials, name, email/username, phone, role (`worker`, `contractor`, `builder`, `admin`).
2. **`workers`**: Linked via `userId`. Contains skills, rating, experience, daily/hourly rates, and service price cards.
3. **`contractors`**: Linked via `userId`. Company name, projects list, location, contact details.
4. **`hiringrequests`**: Real database record binding contractor and worker. Stores status, terms, dates, and notes.
5. **`invoices`**: Digital invoices linked to `userId`, `contractorId`, `workerId`, with supplier name, amount, GST number, image attachment.
6. **`transactions`**: Cash flow tracking entries linked to `userId`, categorized by materials, labour, equipment, etc., with running balances.
7. **`sos`**: Real-time emergency alerts with GPS coordinates (`latitude`, `longitude`), timestamp, and status.

---

## 7. Data Flow & Contractor-Worker Hiring Lifecycle

```mermaid
sequenceDiagram
    autonumber
    actor Contractor
    participant Frontend
    participant Backend API
    participant MongoDB
    actor Worker

    Contractor->>Frontend: Login (POST /api/auth/login)
    Frontend->>Contractor: Displays Contractor Dashboard
    Contractor->>Frontend: Clicks "Hire", filters by skill
    Frontend->>Backend API: GET /api/workers?skill=skillMason
    Backend API->>MongoDB: Query active workers
    MongoDB-->>Frontend: List of workers with ratings & rates
    Contractor->>Frontend: Selects worker & clicks "Hire Worker"
    Frontend->>Backend API: POST /api/hiring (workerId, jobTitle, dailyRate, location)
    Note over Backend API: Extracts contractorId from JWT
    Backend API->>MongoDB: Insert HiringRequest (status: 'pending')
    Backend API-->>Frontend: 201 Created (Pending)
    
    Worker->>Frontend: Login as Worker
    Frontend->>Backend API: GET /api/hiring/worker/my-requests
    Backend API->>MongoDB: Query requests where workerId = JWT userId
    MongoDB-->>Worker: Shows Contractor Name, Company, Work, Rate, [Accept] [Reject]
    
    alt Worker Accepts
        Worker->>Frontend: Clicks [Accept]
        Frontend->>Backend API: PATCH /api/hiring/:id/accept
        Backend API->>MongoDB: Update status: 'accepted', updatedAt: Date.now()
        Backend API-->>Worker: Updated to "Accepted"
        Contractor->>Frontend: Views "Hiring History"
        Frontend->>Backend API: GET /api/hiring/contractor/my-requests
        Backend API-->>Contractor: Shows "✅ Accepted"
    else Worker Rejects
        Worker->>Frontend: Clicks [Reject]
        Frontend->>Backend API: PATCH /api/hiring/:id/reject
        Backend API->>MongoDB: Update status: 'rejected'
        Backend API-->>Worker: Updated to "Rejected"
    end
```

---

## 8. REST API Endpoints

### Authentication (`/api/auth`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/auth/register` | Public | Register new user (`worker`, `contractor`, `builder`) |
| `POST` | `/api/auth/login` | Public | Authenticate with email & password, returns JWT |
| `GET` | `/api/auth/me` | Protected | Get profile & role information for authenticated user |

### Workers (`/api/workers`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/workers` | Protected | List/filter workers by skill, location, minRating, availability |
| `GET` | `/api/workers/:id` | Protected | Get detailed profile of single worker |
| `PUT` | `/api/workers/profile` | Worker | Update own worker profile details |
| `GET` | `/api/workers/prices/me` | Worker | Fetch worker's customized price cards |
| `PUT` | `/api/workers/prices` | Worker | Save/update worker price cards |
| `POST` | `/api/workers/daily-record`| Worker | Save daily work, earnings, and expenses record |
| `GET` | `/api/workers/daily-records`| Worker | Retrieve past daily financial records |

### Contractor (`/api/contractors`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/contractors/profile` | Contractor | Get company profile & active projects |
| `PUT` | `/api/contractors/profile` | Contractor | Update company profile & projects |

### Hiring (`/api/hiring`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/hiring` | Contractor/Builder | Send hiring request to worker (contractorId from JWT) |
| `GET` | `/api/hiring/contractor/my-requests` | Contractor/Builder | Retrieve hiring requests created by contractor |
| `GET` | `/api/hiring/worker/my-requests` | Worker | Retrieve hiring requests assigned to logged-in worker |
| `PATCH`| `/api/hiring/:id/accept` | Worker | Accept pending hiring request |
| `PATCH`| `/api/hiring/:id/reject` | Worker | Reject pending hiring request |
| `PATCH`| `/api/hiring/:id/cancel` | Contractor | Cancel a pending hiring request |
| `PATCH`| `/api/hiring/:id/complete`| Contractor/Worker | Mark accepted work as completed |

### Invoices (`/api/invoices`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/invoices` | Protected | Create new invoice with supplier, material, photo, amount |
| `GET` | `/api/invoices` | Protected | Retrieve all invoices for current user (supports search) |
| `GET` | `/api/invoices/:id` | Protected | Get specific invoice details |
| `PUT` | `/api/invoices/:id` | Protected | Update invoice details |

### Cash Flow / Transactions (`/api/transactions`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/transactions` | Protected | Record income or expense with category and notes |
| `GET` | `/api/transactions` | Protected | List all user transactions sorted by newest first |
| `GET` | `/api/transactions/stats` | Protected | Get balance summary (total income, expense, net balance) |

### Emergency SOS (`/api/sos`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/sos` | Protected | Trigger emergency SOS alert with geolocation |
| `GET` | `/api/sos` | Protected | Get recent SOS alerts |
| `PATCH`| `/api/sos/:id/resolve` | Protected | Mark SOS alert as resolved |

---

## 9. Automated Verification Testing

An end-to-end integration test suite is included in `backend/test-flow.js`, executing all 18 test cases specified in the project requirements:
```bash
cd backend
node test-flow.js
```

### Verification Matrix:
- [x] **TEST 1**: Register Worker
- [x] **TEST 2**: Register Contractor
- [x] **TEST 3**: Login Worker (JWT generated & validated)
- [x] **TEST 4**: Login Contractor (JWT generated & validated)
- [x] **TEST 5**: Contractor views and filters Workers
- [x] **TEST 6**: Contractor submits Hiring Request
- [x] **TEST 7**: MongoDB validates status = `pending`
- [x] **TEST 8**: Worker authentication & session verification
- [x] **TEST 9**: Worker sees incoming Hiring Request
- [x] **TEST 10**: Worker accepts Hiring Request
- [x] **TEST 11**: MongoDB status updates to `accepted`
- [x] **TEST 12**: Contractor sees updated `accepted` status
- [x] **TEST 13**: Test Reject flow (status updates to `rejected`)
- [x] **TEST 14**: Test Role-based access control (403 Forbidden on unauthorized operations)
- [x] **TEST 15**: Test 404 handling on invalid hiring request IDs
- [x] **TEST 16**: Test Invoice creation and listing
- [x] **TEST 17**: Test Transaction creation and financial stats
- [x] **TEST 18**: Test SOS creation and retrieval
