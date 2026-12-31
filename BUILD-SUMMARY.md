# Burnout check-in: how it works

Last checked against the code: 31 December 2026. For deploys and testing, see [CHECK-IN-SETUP.md](CHECK-IN-SETUP.md).

## What a visitor does

1. Reads the intro on `/check-in/`, which says an email is needed at the end.
2. Answers 12 scale questions, three each for Body, Mind, Drive and Life, from "Rarely" to "Every day".
3. Answers 2 free-text questions: a recent moment when work felt heaviest, and what sustainable would look like in six months.
4. Enters an email address. No name is asked for.
5. Sees the readout on the page, gets a copy by email, and can go on to book a discovery call.

The readout has a headline, a level and short reflection for each of the four areas, one paragraph on the pattern, three small things to try, and an invitation to a call.

## The parts

| Part | What it does | How it goes live |
| --- | --- | --- |
| `check-in/index.html` | The whole page, in plain HTML, CSS and JavaScript | Push to `main` (GitHub Pages) |
| `worker.js` on Cloudflare | Writes the readout and sends the emails | `npx wrangler deploy` |
| `wrangler.toml` | Worker name and the KV store used for rate limits | With the Worker |
| Anthropic API, `claude-sonnet-4-6` | Generates the readout from the prompt in `worker.js` | Change the model in `worker.js`, then deploy |
| Resend | Sends the visitor's copy from hello@calmambition.com.au | Set up in Resend |
| Formspree form `mkoepynv` | Emails you the lead: their address and the readout | Set up in Formspree |

Pushing to GitHub does not deploy the Worker, and deploying the Worker does not publish the page.

## What the Worker accepts

Worker address: `https://calm-ambition-checkin.pri-jain.workers.dev`

| Path | Used by | Limit per connection |
| --- | --- | --- |
| `/readout` | Check-in: 12 answers (0 to 4) and 2 free-text answers | 10 an hour |
| `/email` | Check-in: sends the readout to the visitor | 6 an hour |
| `/intake` | Intake form: emails answers to hello@calmambition.com.au only | 5 an hour |

- Requests must come from `https://calmambition.github.io`, `https://calmambition.com.au` or `https://www.calmambition.com.au`.
- `/readout` signs each readout and `/email` only sends a readout with a valid signature, for 24 hours and at most twice.
- Free text is cut to 1,000 characters and some symbols are removed before it reaches the AI model.

## What is kept

- The Worker does not save answers, readouts or email addresses. Its KV store holds rate-limit counters that expire.
- You receive the visitor's email address and readout through Formspree. The readout may quote what they wrote.
- Resend and Formspree keep their own records of what they send.

## Analytics

Google Analytics (`G-PSCPYSPL1B`) gets these event names. No answers, readouts or email addresses are sent with them.

| Event | When it fires |
| --- | --- |
| `check_in_view` | The page loads |
| `check_in_start` | They start the questions |
| `check_in_finish` | Their readout has been written and the email step shows |
| `check_in_email` | They submit their email address |
| `check_in_cta_click` | They click "Book a discovery call" on the readout |

The gap between `finish` and `email` shows how many people leave at the email step.

## Costs

The main running cost is the Anthropic API, charged per readout. The account has a monthly spend limit, set in the Claude Console.
