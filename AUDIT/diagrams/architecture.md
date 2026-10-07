# System Architecture Diagram

```mermaid
graph TD
    ClientBrowser[Desktop & Mobile Web Browser (React 19 + TypeScript)]
    MobileApp[React Native Expo Mobile Client]
    
    subgraph Frontend Layer
        ClientBrowser
        MobileApp
    end

    subgraph API Gateway & Security
        Nginx[Nginx Reverse Proxy / TLS Termination]
        ExpressGateway[Node 22 Express API Gateway]
        RateLimiter[Express Rate Limiter]
        AuthGuard[JWT & RBAC Middleware]
    end

    subgraph Core Business Services
        BookingSvc[Booking Service & State Machine]
        ProviderPerfSvc[Provider Performance Service]
        RefundSvc[Refund & Dispute Service]
        SlaAlertSvc[Operational Alert & SLA Center]
        Customer360Svc[Customer & Provider 360 Service]
    end

    subgraph AI and Knowledge Engine
        ChatbotAgent[Agent & Tool Registry]
        RAGPipeline[RAG Pipeline & Guardrails]
        EmbeddingModel[@xenova/transformers Local MiniLM]
        Reranker[Cross-Encoder Reranker]
        QdrantStore[(Qdrant Vector DB / Local Cache)]
        OllamaLLM[Ollama Local LLM / Fallback]
    end

    subgraph Data & Storage Layer
        MongoDB[(MongoDB Primary Database / Replica Set)]
        AuditLog[(Tamper-evident Audit Ledger)]
    end

    ClientBrowser -->|HTTPS/WSS| Nginx
    MobileApp -->|HTTPS| Nginx
    Nginx --> ExpressGateway
    ExpressGateway --> RateLimiter --> AuthGuard
    AuthGuard --> BookingSvc
    AuthGuard --> ProviderPerfSvc
    AuthGuard --> RefundSvc
    AuthGuard --> SlaAlertSvc
    AuthGuard --> Customer360Svc
    AuthGuard --> ChatbotAgent

    ChatbotAgent --> RAGPipeline
    RAGPipeline --> EmbeddingModel
    RAGPipeline --> QdrantStore
    RAGPipeline --> Reranker
    RAGPipeline --> OllamaLLM

    BookingSvc --> MongoDB
    ProviderPerfSvc --> MongoDB
    RefundSvc --> MongoDB
    SlaAlertSvc --> MongoDB
    Customer360Svc --> MongoDB
    ExpressGateway --> AuditLog
```
