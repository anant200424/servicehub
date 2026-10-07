# Class & Service Architecture Diagram

```mermaid
classDiagram
    class ProviderPerformanceService {
        +computeExplainableScore(data) ExplainableScoreBreakdown
        +getOverview(params) OverviewMetrics
        +getNeedsAttention() ProviderList
        +getHistoricalTrends() TrendSeries
    }

    class RefundService {
        +generateRefundNumber() string
        +requestRefund(userId, role, params) RefundRequest
        +approveRefund(adminId, refundId, amount) RefundResult
        +processSettlement(refundId) SettlementResult
    }

    class OperationalAlertService {
        +evaluateSlaBreaches() EvaluationSummary
        +acknowledgeAlert(alertId, operatorId) Alert
        +resolveAlert(alertId, operatorId, notes) Alert
    }

    class ProviderEligibilityService {
        +calculateDistanceKm(pointA, pointB) number
        +evaluateEligibility(provider, serviceId, location) CheckResult
    }

    class ToolRegistry {
        +executeTool(name, params, context) ToolExecutionResult
        +calculatePricing(basePrice) PriceQuote
    }

    ProviderPerformanceService ..> OperationalAlertService : Integrates SLA Alerts
    RefundService ..> OperationalAlertService : Escalates Overdue Reviews
    ProviderEligibilityService ..> ToolRegistry : Distance Matching
```
