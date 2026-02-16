# Architectural Decisions

> Key design choices and their rationale.

---

## From Planning Session

- **Credit card payments = transfers**: Avoids double-counting (expense recorded at card swipe, payment reduces debt)
- **Split transactions = YES**: One transaction can have multiple category line items
- **Budget rollover = NO**: Each month starts fresh
- **Data model = feature parity**: Each tech stack structures data internally however makes sense
- **Notifications = in-app only**: No push notifications
- **No backup/restore**: Accepted risk for simplicity
- **Structured shorthand grammar**: NOT "natural language" or "NLP" to prevent ML misinterpretation
- **Recurring edit semantics**: "this instance only" or "this and all future instances"
- **Opening balance**: Initial state, not income transaction
- **Single currency**: Chosen at setup, cannot be changed
