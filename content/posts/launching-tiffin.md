---
title: "Launching Tiffin: A Food App in Five Weeks"
category: Case Study
tags:
  - tiffin
  - launch
  - react-native
  - supabase
readTime: 9 min
date: December 2026
order: 1
excerpt: Tiffin is a social app for home cooking. How two of us and a team of coding agents shipped it in five weeks, and the systems that made that safe.
---

On Tiffin, neighbors post what they're making, follow the cooks they like,
and claim a plate of real homemade food nearby. My co-founder, Sahil Shah, and I took it from an empty repository on October
28 to the App Store on December 2.

[![Three phone screens: the Tiffin home feed with a chickpea bowl, the Explore photo grid, and a dish page for pesto farfalle](/blog/tiffin-launch/01-app.jpg)](/blog/tiffin-launch/01-app.jpg)
*The For You feed, the Explore grid sorted by what's ready soonest, and a dish page.*

## What Tiffin is

Tiffin is two things that share one account:

- **A social feed, open across the U.S.** Anyone can post a photo of what
  they cooked, comment, like, follow and message.
- **A food marketplace in three areas.** In Dallas–Fort Worth, Austin and the
  New York City area, cooks list portions with a pickup window, and neighbors
  ask about a dish and claim one.

Tiffin doesn't take payments. You pay the cook directly, however the two of
you agree, and you pick the food up yourself. That kept us out of payments,
refunds and delivery, and let us spend the time on what makes a neighborhood
food app work: trust, discovery and conversation.

## We deleted the checkout

The first version of Tiffin was a structured marketplace: timed listings,
seller acceptance, inventory, counteroffers, pickup codes. It was well built
and well tested, and it was the wrong shape.

Home cooking isn't a cart. People want to ask whether the dressing can come
on the side, whether there's a nut-free batch, whether 6:30 works instead of
6. Every one of those questions was turning into a feature request against
the order flow.

So in mid-November, Sahil retired structured ordering. Asking about a dish
now opens a chat pinned to that listing. The cook marks a plate claimed, and
both people leave a review that stays hidden until the other one does.

[![Two phone screens: a chat with a cook about pesto farfalle, and the Inbox showing a chickpea bowl claimed by the buyer](/blog/tiffin-launch/03-handoff.jpg)](/blog/tiffin-launch/03-handoff.jpg)
*The handoff: ask in chat, agree on a time, and the claim shows up in your Inbox.*

It was the most important product decision of the build, and I'm glad we
made it before launch instead of after.

## Cooks are the product

Buyers come for the food, but they stay for specific cooks. A cook's page
shows their rating, plates claimed, credentials like a food handler
certificate, perks like extra pesto, and their menu next to their posts.

Listing food takes five short steps. The composer asks for cuisine, dietary
tags, ingredients, storage and handling, and it requires an allergen answer,
even if that answer is "None".

[![Three phone screens: a cook profile with ratings and perks, a map of cooks in Dallas–Fort Worth, and the New post screen explaining how listing works](/blog/tiffin-launch/04-cooks.jpg)](/blog/tiffin-launch/04-cooks.jpg)
*A cook's profile, cooks on the map, and how listing works.*

## How the launch went

**iOS shipped fast.** The first TestFlight build crashed on launch, which we
fixed and resubmitted. Version 1.0 went live on December 2. Version 1.1.0
followed with Austin, New York City and share links, and 1.1.1 with fixes
from the first days of real use.

**Android is waiting on a rule, not on code.** The Android build is done and
in internal testing. New Google Play accounts need a closed test with 12
testers for 14 days before they can apply for production, so that's next.

**The checklist isn't finished.** We kept one list of what had to be true in
production, not merely merged, before a public release. It has 27 items, and
launching didn't close all of them. Some of the work is built and waiting for
a check on real devices. Examples include the age check Texas law now
requires, hiding old messages from a blocked account, and the "I'm not a
robot" check on iPhone.

One item isn't an engineering question at all: which foods a home cook may
legally sell. Cottage food rules differ by state; in New York, for example, they
cover only shelf-stable foods. Cooks agree to follow their local rules when they start
selling, and we're treating the full answer as legal work, not code.

**Launch week was mostly listening.** On our Android test builds,
notifications didn't arrive and the keyboard covered the chat box; both are
fixed. A buyer's question could sit unanswered, so cooks now get one
reminder. Following a cook offers alerts when they post food, and a sold-out
dish offers a restock alert. Small copy changes now explain when to pay,
what photos need, and when pickup closes, in the places people got confused.

[![A link preview card reading "Priya packed you a tiffin", with a tiffin carrier illustration](/blog/tiffin-launch/05-share-card.jpg)](/blog/tiffin-launch/05-share-card.jpg)
*Shared links render a preview card and open the app when it's installed.*

## What I built

By mid-December the repository had 646 commits, about 300 pull requests, 130
database migrations and about 250 test files. I wrote 161 of the merged pull
requests and Sahil wrote 112. Sahil owned most of what you see: the composer,
profiles, Explore, the claims flow, and the store and legal work. My half was
mostly what runs underneath: the cloud infrastructure, security, analytics
and the tools we use to run the app.

### Cloud infrastructure and CI/CD

I moved our CI off GitHub Actions and onto Buildkite, running on our own
Google Cloud machines. Terraform defines the machine groups, the service accounts
and the secrets in Secret Manager, so the whole setup can be rebuilt from
the repository.

The runners scale on demand. A small cloud function checks the Buildkite
queue every minute and starts machines when jobs are waiting, up to five at
once. When demand drops, it pauses an idle runner, checks again, and only
then deletes it, so a machine never disappears in the middle of a job. With
nothing to build, it scales to zero and costs nothing.

Every pull request runs layers of tests on those runners: database tests that
check one user can't read another's data, buyer and seller journeys through
the API, and two-browser tests where a cook and a neighbor complete a real
claim against a fresh copy of the backend. When `main` passes, a separate,
locked-down deploy queue ships the web app to Firebase Hosting. Only that
queue can deploy, and it refuses any job except the deploy itself.

### Two-factor sign-in and auth security

Security is where I'd point first. Staff tools sit behind two-factor
authentication end to end. A staff member signs in, then confirms with an
authenticator app, and only then does the database treat them as staff.
Every staff action checks that second factor on the server, not just in the
browser, and production CI signs in to the live console with a temporary
staff account to prove it still works.

Phone sign-up needed protection too, because every sign-up sends a text
message we pay for. I added limits inside the sign-up process itself, per
network address and overall, so a bot can't create accounts by calling the
API directly. Then I put a Google reCAPTCHA check in front of every code we
send. Most people never see it; anyone who looks suspicious gets the "I'm not
a robot" box instead of being turned away.

### Analytics with PostHog

I added product analytics with PostHog, built to be private from the start.
Everything goes through one small module, so there's one place to audit. It
records events like a dish being viewed, a message sent, or a plate claimed,
and only after the server confirms the action happened. Events carry IDs, never
message text, phone numbers or addresses.

Deleting an account also deletes that person's analytics. Analytics stayed
off until that worked: we shipped the deletion step first, checked it in
production, and only then turned PostHog on. Now we can follow the path
that matters, from viewing a dish to messaging the cook to a claimed plate.

### Mission Control, the admin console and reporting

Running an app with strangers, food and messages takes a back office. I
built Mission Control as the front door: one starting point for operations,
the admin console, user simulations and analytics, each with its own
sign-in.

[![Mission Control, a simple page linking to Operations, the admin console and product analytics](/blog/tiffin-launch/09-mission-control.jpg)](/blog/tiffin-launch/09-mission-control.jpg)
*Mission Control: one starting point, with each tool keeping its own access controls.*

The admin console is where staff handle reports, support requests and cook
credentials. I planned it as six small pull requests and shipped it in four
days, hosted on Google Cloud Run next to the operations dashboard. Sahil then
added hiding a reported message or review and suspending an account.

The operations dashboard is the reporting side: builds, pass rates, queue
wait, runner counts, deploys, site traffic and cloud spend on one page, plus
the daily data-cleanup job and what our simulations cost. Every pull request
also gets a short CI summary: what failed and why. That exists mostly for
coding agents, which otherwise read huge build logs to find one error.

### Simulated users with hidden traps

Before real users arrived, I wanted something better than our own clicking.
So I built a harness that starts a throwaway copy of the whole app and lets a
cast of AI personas use it in a real browser: cooks who list food, buyers who
look for dinner, people who give up. Runs happen on Google Cloud Spot
machines started from Mission Control, which delete themselves when the run
ends.

Capable models are too good at apps, so the harness makes some of them weak
users on purpose. A *skimmer* sees only the first 400 characters of a screen.
An *impatient* user quits after 15 actions without progress. A *fumbler*
makes typos. The default scenario also hides traps: a listing with peanuts, a
dish that sells out right after someone asks about it, and a cook who never
replies.

[![A simulation summary headed "Agents reported friction with waiting for a response", from a run with 10 people over 5 minutes costing $0.0246](/blog/tiffin-launch/07-sim-summary.jpg)](/blog/tiffin-launch/07-sim-summary.jpg)
*A ten-person run's summary: five personas were left waiting on a cook.*

A ten-person run takes about five minutes and costs a few cents. Every
persona answers an exit interview, and the report ranks what it found as
bugs, confusion, friction and wishes, each linked to the screen and quote
behind it.

[![A simulation report headed "A listing sold out after an inquiry and the buyer did not recover"](/blog/tiffin-launch/08-sim-learning.jpg)](/blog/tiffin-launch/08-sim-learning.jpg)
*Each report leads with its most important learning.*

The first runs found real problems. People learned that food was DFW-only
after finishing sign-up, not before. "Ready now" read as a stuck status
rather than a promise. A cook wasn't sure whether to certify for selling
when they only wanted to share. None of that showed up when we clicked
through the app ourselves.

### Some feature work

I also built product features along the way. The biggest was the For You
feed, which learns from what you like, save and ask about. To check that it
actually learned, I served it to 72 simulated buyers, each with a hidden
favorite kind of food, and counted how much of their top 20 matched.

[![Line chart: the share of a buyer's top 20 cards that match their taste rises from 13% with no history to 64% after 25 actions, while chronological and random feeds stay near 12%](/blog/tiffin-launch/06-for-you-curve.jpg)](/blog/tiffin-launch/06-for-you-curve.jpg)
*Share of the top 20 cards that match the buyer's taste. Chronological and random feeds stay flat.*

That evaluation caught two bugs before launch and took an experienced
buyer's matches from 45% to 64%. In launch week I added the cook map, food
and restock alerts, and reply reminders, and fixed Android notifications and
the chat keyboard.

## How we worked

About three in four pull requests were written with a coding agent in a
terminal, with one of us directing it and reviewing the result. That only
works with written rules:

- **Every UI change shows before and after screenshots** of each screen and
  state it touches, including loading, empty and error states. That branch
  now holds about 1,600 images.
- **Every pull request says whether it changes what the app stores declare**
  about data and permissions.
- **Reviews look for real risks,** like one user reading another's data by
  changing an ID, not style nits.
- **There is no demo mode.** If the app can't reach the server, it says so.
  It never fills the screen with sample data.

Agents wrote most of the code. The rules and tests are why we trusted it
with real users.

## What's next

Android, once it clears Google Play's closed test. Then the rest of the launch
checklist, more cities, and the first cooks and neighbors who use it every
week. Tiffin is on the [App Store](https://apps.apple.com/app/id6838506788)
and the [web](https://tiffin-app-web.web.app).
