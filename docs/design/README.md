# Rilis design notes

**One idea:** always show where the money is. `MoneyTrack` puts the amount with
the client, on hold, or with the freelancer, on every screen that shows a
milestone.

- **Colour has meaning.** Amber is only "held". Green is only "released". Red is
  only "cancelled or destructive". Everything else is deep green ink on a pale
  neutral. Tokens live in `app/globals.css`.
- **Type:** Schibsted Grotesk for everything, Geist Mono for ids.
- **One next step.** `lib/next-step.ts` decides whose turn it is and what the
  panel says. On phones that panel comes before the details.
- **Plain words.** States and audit events are translated in `MoneyTrack` and
  `lib/event-text.ts`. The raw record stays one click away on Activity.
