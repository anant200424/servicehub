# ServiceHub Complete Customer Guide & Vendor Onboarding Manual

## How to Book a Doorstep Service Step-by-Step
1. **Browse Service Catalog**: Navigate to the services catalog and choose from Plumbing, Electrician, AC Repair, Cleaning, or Salon at Home.
2. **Select Hourly Time Slot**: Pick your preferred date and 2-hour arrival window that fits your schedule.
3. **Confirm Address**: Select your saved address or enter a new doorstep service location.
4. **Authoritative Digital Payment**: Pay upfront securely via Razorpay (UPI, Credit/Debit card, Netbanking). Funds are securely held in escrow until service completion.
5. **Receive 4-Digit Security OTP**: When the specialist arrives at your doorstep, verify their photo ID and share your completion OTP only when you are 100% satisfied with the work.

## How Service Providers and Vendors Join ServiceHub
1. **Registration**: Click "Join as Partner" or "Provider Register" to create an enterprise vendor profile.
2. **Document Verification (KYC)**: Upload Aadhaar card, PAN card, address proof, trade skill certifications, and trade license.
3. **Background Check**: ServiceHub conducts strict police background checks and in-person trade skill vetting.
4. **Activation**: Once verified by Platform Admins, providers receive orders directly on their Provider Dashboard with instant payout to their bank account.

## Document Upload and AI Knowledge Base SOP
- **Admin Document Upload**: Platform Admins can upload enterprise operational guides, warranty manuals, and service policies in PDF, TXT, Markdown, or JSON formats via the "AI Knowledge Base" tab or Chatbot Document Upload tool.
- **RAG Vector Indexing**: Uploaded documents are automatically parsed into semantic chunks, embedded using Xenova all-MiniLM-L6-v2 (384 dimensions), and indexed in the local Qdrant Vector Database.
- **AI Citation Output**: Whenever a customer or partner asks questions, the ServiceHub AI Assistant semantically searches Qdrant and delivers exact grounded answers with source citations and confidence scores.