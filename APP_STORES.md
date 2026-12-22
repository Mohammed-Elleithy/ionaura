# Putting Ionaura in the app stores

The installable app is already live: anyone can add Ionaura to the home screen from ionaura.app (Account > Get the app). It works offline and updates by itself. The stores are an extra shop window, not a requirement.

## Recommended order
1. **Now:** use the installable app with your first classes. No accounts, no fees.
2. **Google Play first.** It accepts a web app wrapped with Bubblewrap (a "Trusted Web Activity"), so the store app is the same site.
3. **App Store later.** Apple refuses apps that are only a website in a wrapper (guideline 4.2), so the iPhone version needs phone features such as notifications built in (Capacitor project).

## What only Mo can do
| Step | Cost and time | Notes |
|---|---|---|
| Decide who publishes: you personally, or a company | - | The name is shown publicly in both stores. A company account needs a D-U-N-S number (free in most countries). Decide this together with the billing and legal set-up. |
| Google Play developer account, play.google.com/console | US$25 once | A new personal account must first run a closed test: 12 testers, opted in for 14 days in a row. Invite about 20. Google applies this rule to personal accounts only. |
| Apple Developer account, developer.apple.com/programs | US$99 a year | An accredited school can ask for the fee to be waived, but then the app belongs to the school, not to you. |
| Accept the store agreements, tax and bank forms | - | Yours to read and sign. |

Checked on 22 December 2026 on Google's and Apple's help pages. Check prices again when you sign up.

## What Claude prepares once an account exists
- Android project (Bubblewrap), signed package, and `/.well-known/assetlinks.json` on ionaura.app. This needs the signing fingerprint that Play Console shows.
- iPhone project (Capacitor) with notifications. Building it needs a Mac or a cloud Mac service.
- Store texts in English, Portuguese and Spanish, screenshots, icon (icon-512.png is ready) and the privacy answers.

## Rules to respect
- Children use the app: both stores have extra rules on age ratings, ads and data. Ionaura shows no ads after log-in; keep it that way.
- Both stores ask for a way to delete an account from inside the app and on the web.
- Selling digital subscriptions inside the app can bring store fees. Schools should pay by invoice on the website; put no prices or "buy" buttons in the app.

## Notifications (not switched on)
Phone notifications need a pair of server keys and a small server function. Generate the keys yourself and store the private one in Supabase > Edge Functions > Secrets. Never put it in this repository.
