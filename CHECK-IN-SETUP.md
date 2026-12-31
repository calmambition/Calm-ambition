# Burnout check-in: deploy and test

Last checked against the code: 31 December 2026. For how it all fits together, see [BUILD-SUMMARY.md](BUILD-SUMMARY.md).

Everything below is already set up. You only need the first two sections for a normal change.

## Publish a change

1. Page wording or layout (`check-in/index.html`): merge to `main`. GitHub Pages publishes it within a few minutes.
2. Prompt, readout email or limits (`worker.js`): merge to `main`, then deploy from the project folder with `main` up to date:

   ```bash
   npx wrangler deploy
   ```

The order does not matter. The old page works with the new Worker, and the new page works with the old Worker.

## Test after a deploy

1. Open https://calmambition.github.io/Calm-ambition/check-in/ on your phone.
2. Complete the check-in with made-up answers and an email address you can open. Type an apostrophe in the free text.
3. Check the readout appears, has no em dashes and quotes your words correctly.
4. Check the visitor's copy arrives from hello@calmambition.com.au. Look in junk too.
5. Check the lead email from Formspree reaches your inbox.
6. In Google Analytics, open Realtime and look for the `check_in_` events.

A real test uses the live AI model and sends real email. You can run 10 readouts and 6 emails an hour from one connection.

## Preview the page on your Mac

```bash
python3 -m http.server 8123
```

Then open http://localhost:8123/check-in/. The questions work, but the readout will not, because the Worker only answers requests from the live site.

## Secrets

These live in Cloudflare, never in this repo. Each command asks you to paste the value:

```bash
npx wrangler secret put ANTHROPIC_API_KEY
```

```bash
npx wrangler secret put RESEND_API_KEY
```

The Resend key also signs readouts. If you change it, anyone at the email step at that moment sees their readout but does not get the emailed copy.

## If something goes wrong

| What you see | Likely cause |
| --- | --- |
| "Something went wrong" after the questions | The AI request failed. Check the Anthropic spend limit and `ANTHROPIC_API_KEY`. |
| Readout shows, no visitor email | Resend refused it, the page was open for over 24 hours, or the hourly limit was reached. Check the Resend log. |
| No lead email | Check the submission and its spam folder in Formspree. |
| Error 403 from the Worker | The page is not on an allowed address, or the readout was changed after it was written. See `ALLOWED_ORIGINS` in `worker.js`. |
| Error 429 from the Worker | A rate limit was reached. Hourly limits clear in an hour. |

To watch the live Worker's errors:

```bash
npx wrangler tail
```

## Moving to calmambition.com.au

The Worker already accepts the new address, with or without www. The discovery call link in the readout email is `BOOKING_URL` in `worker.js`. Update it and deploy after the domain is live.
