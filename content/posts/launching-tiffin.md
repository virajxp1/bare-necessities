---
title: "Launching Tiffin: Five Weeks From First Commit to the App Store"
category: Case Study
tags:
  - tiffin
  - launch
  - react-native
  - supabase
readTime: 10 min
date: December 2026
order: 1
excerpt: Tiffin is a social app for home cooking. Here's what it is, how two of us and a lot of coding agents took it from an empty repo to the App Store in five weeks, and the parts of the build I'm proudest of.
---

![Six App Store screenshots for Tiffin: the home feed, a dish page, a chat with a cook, a cook profile, a photo post and the Explore grid](/blog/tiffin-launch/01-app-store.jpg)
*The App Store listing. Every screen is the real app.*

Tiffin went live on the App Store on December 2. The first commit landed on
October 28. In those five weeks the repository collected 646 commits on
`main`, around 300 pull requests, 130 database migrations and close to 200
test files. I wrote 161 of the merged pull requests. My co-founder, Sahil
Shah, wrote most of the rest.

This post covers what Tiffin is, how the launch actually went, and the parts
of the work I'd point to if someone asked what I'm proud of.

## What Tiffin is

Tiffin is a social app for home cooking. People post what they're making,
follow the cooks they like, and claim a plate of real homemade food nearby.
Our slogan is *Your neighborhood is cooking.*

It works like two apps that share one account:

- **A social feed, open across the U.S.** Anyone can post a photo of what
  they cooked, comment, like, follow and message.
- **A food marketplace in three areas.** In Dallas–Fort Worth, Austin and the
  New York City area, cooks can list portions with a pickup window, and
  neighbors can ask about a dish and claim one.

Tiffin doesn't take payments. You pay the cook directly, however the two of
you agree, and you pick the food up yourself. That decision kept us out of a
whole category of problems (payments compliance, refunds, delivery) and let
us spend the time on the parts that make a neighborhood food app work: trust,
discovery and conversation.

![Three phone screens: the For You feed, the Explore photo grid, and the Explore map showing cooks around Dallas–Fort Worth](/blog/tiffin-launch/02-discover.jpg)
*Discovery. For You on Home, the Explore grid sorted by what's ready soonest, and the cook map added in launch week.*

## We deleted the checkout

The first version of Tiffin was a structured marketplace: timed listings,
explicit seller acceptance, atomic inventory, counteroffers, pickup codes. It
was well built and well tested, and it was the wrong shape.

Home cooking isn't a cart. People want to ask whether the dressing can come
on the side, whether there's a nut-free batch, whether 6:30 works instead of
6. Every one of those questions was turning into a feature request against
the order flow.

So in mid-November we retired structured ordering and private offers. Asking
about a dish now opens a chat pinned to that listing. The cook marks a plate
claimed from their inbox, and both sides leave a blind review. The order
tables still exist for retention and history; the product just stopped
pretending to be a checkout.

![Three phone screens: a chat pinned to a listing, the same chat after the cook marks a plate claimed, and the Inbox prompting a review](/blog/tiffin-launch/04-handoff.jpg)
*The handoff. Ask in chat, the cook marks it claimed, and both people review each other.*

It was the most important product decision of the build, and I'm glad we
made it before launch instead of after.

## Cooks are the product

Buyers come for the food, but they stay for specific cooks. A lot of the
work went into making a cook's page feel like a place worth following:
ratings, plates claimed, verified credentials like a food handler
certificate, perks like *5th plate free*, and a menu next to their posts.

Listing food is a short, five-step composer. It asks for cuisine, dietary
tags, ingredients, storage and handling, and it requires an allergen answer,
even if that answer is "None". After launch we added the same rule to
editing a listing, because a simulated user found the gap (more on that
below).

![Three phone screens: a cook profile with ratings and perks, a dish page with price and pickup details, and the food information step of the composer](/blog/tiffin-launch/03-cooks.jpg)
*A cook's profile, a dish page, and the food information step of posting.*

## How the launch went

The short version: iOS shipped fast, Android is waiting on a clock, and most
of the real work was the list of things that had to be true before we could
submit.

**Release blockers.** We kept a single checklist of everything that had to
be true in production, not merely merged, before a public release. It grew
to 27 items. A few of them:

- Phone sign-up behind Google reCAPTCHA, with per-IP and global caps inside
  Auth, so nobody could burn our SMS budget.
- A daily job that enforces the 30-day retention our privacy policy
  promises, verified against production.
- Blocking that hides old messages from the blocked account.
- Texas's App Store Accountability Act: the app asks Apple or Google for an
  age range, and an account the store reports as a minor becomes read-only.
- An admin console where staff can hide a reported message or review and
  suspend an account, every action behind a sign-in with an authenticator app.
- A plain question we couldn't answer with code: which foods cooks may sell
  from a home kitchen under Texas cottage food law, and what changes in New
  York, New Jersey and Connecticut.

**iOS.** TestFlight builds went out in late November. The first one crashed
on launch, which we fixed and resubmitted. Version 1.0 went live on December 2.
Two days later 1.1.0 added Austin and New York City, share links that open
the right screen on web, iPhone and Android, and new store screenshots.
1.1.1 followed on December 6 with fixes from the first days of real use.

**Android.** The code was ready alongside iOS, but new Google Play developer
accounts need a closed test with at least 12 testers opted in for 14 days
before they can apply for production. Android is in that window now. Share
links send Android visitors to the tester sign-up until then.

**Launch week.** The first week after 1.0 was mostly listening. On our Android
test builds, push notifications didn't arrive and the keyboard covered the
chat composer; both were fixed. A buyer's question could sit unanswered, so
cooks now get one reminder about it, and the buyer is told only when that
reminder was actually delivered. Following a cook now offers drop alerts, and
a sold-out dish offers a restock alert, so a missed dish isn't a lost buyer. And
a run of small copy changes explains payment timing, photo requirements and
pickup deadlines in the place people were getting confused.

![Three phone screens: a prompt offering food alerts after following a cook, a sold-out dish with cook alerts on, and a dish page explaining when and how to pay](/blog/tiffin-launch/09-alerts.jpg)
*Launch-week work: food alerts after a follow, restock alerts on sold-out dishes, and clearer payment copy.*

![A link preview card for a dish, showing the photo, name, portion price and cook](/blog/tiffin-launch/10-share-card.jpg)
*Shared links render a preview card and open the app when it's installed.*

## What I'm proudest of

Sahil owned most of the product surface: the composer, profiles, Explore,
the claims redesign, and the legal and store readiness work. My half was
mostly the systems that let two people ship that much without breaking it.
Four of them are worth describing.

### 1. Testing that two people could trust

Early on, the only way to know a change worked was to click through it. I
replaced that with layers: SQL tests for every row-level security policy and
RPC, an API suite that runs real buyer and seller journeys, and two-browser
Playwright tests where a cook and a neighbor complete a listing, a chat and a
claim against a fresh local Supabase stack for every pull request. A
separate suite runs read-only checks against production.

CI moved from GitHub Actions to Buildkite on our own Google Cloud runners,
which scale from zero to five on queue demand and cost almost nothing when
idle. Every build edits one comment on its pull request with the failed step,
the failed tests and their errors. That comment exists mostly for coding
agents: it's a few lines to read, while the raw build logs are huge and bury
the answer.

### 2. A For You feed we measured before we shipped

The For You feed is a ranker written in SQL. It learns from likes, saves and
the first message someone sends about a dish, and it has guardrails: no
blocked or hidden cooks, no sold-out food, no cook twice in a row, no more
than two cards from one cook in any ten.

Rather than argue about whether it worked, I built an evaluation. 72
synthetic buyers, each with a hidden favorite food family, were served by the
production ranker. Because we knew what each buyer liked, we could score the
feed.

![Line chart: For You precision at 20 rises from 13% with no history to 64% after 25 actions, while chronological and random stay near 12%](/blog/tiffin-launch/11-for-you-curve.jpg)
*Share of the top 20 cards that match the buyer's taste. Chronological and random stay flat; the ranker improves as it learns.*

The first run found two bugs that scenario tests had missed. Common words
like "special" counted as much as distinctive ones, and the "Similar to food
you saved" label appeared for a single shared word. Fixing them took
precision from 45% to 64% for an experienced buyer, and the share of
"similar" labels that were actually similar went from 39% to 85%. With 25
past actions, the ranker now does 4.8 times better than a chronological feed.

### 3. Simulated users with hidden traps

This is the project I'm proudest of. Before real users arrived, I wanted
something better than our own clicking. So I built a harness that starts a
disposable copy of the whole stack, seeds it, and lets a cast of AI personas
use the app in a real browser: cooks who list food, buyers who look for
dinner, people who give up.

Capable models are too good at apps, so the harness makes some of them weak
users on purpose. A *skimmer* sees only 400 characters of the screen. An
*impatient* user quits after 15 actions without progress. A *fumbler* makes
typos, and a *returning* user comes back with a fuzzy memory of the first
visit. The default scenario also hides traps: a listing with peanuts, a dish
that sells out right after someone asks about it, and a cook who never
replies. Each persona is scored on whether they caught the trap, recovered,
or tripped.

![The Sandbox Observatory replaying a simulation run, with each agent's phone screen side by side and an evidence trail of timestamped events](/blog/tiffin-launch/07-observatory.jpg)
*The Sandbox Observatory replays a run: every agent's screen, and a timestamped trail of what they did.*

Runs happen on Google Cloud Spot VMs, started from a web page, and a
ten-person run costs a few cents in model calls. At the end, every persona
does an exit interview, and the report ranks what it found as bugs,
confusion, friction and wishes, each linked to the screenshot and quote
that produced it.

![A simulation report headed "A listing sold out after an inquiry and the buyer did not recover", followed by ranked learnings with evidence links](/blog/tiffin-launch/08-learnings.jpg)
*A run's report leads with its top learning, then ranks the rest by type.*

The first real runs paid for themselves. They showed that people learned
Tiffin's food was DFW-only after finishing sign-up, not before. They found
that "Ready now" read as a stuck status rather than a promise. They caught
allergen chips still showing "None" after a cook tagged milk, and the gap
that let an edited listing drop its allergen answer. All of those were fixed
before launch.

### 4. The tools for running it

An app with strangers, food and messages needs a back office from day one.
I planned the admin console as six small pull requests and shipped it in
four days: staff sign-in with an authenticator app, a queue of reports and
support requests, the evidence behind each case, staff notes, and actions
that run as narrow server-side functions instead of broad staff access.

![The Tiffin admin console showing an urgent food safety report with the reported post and a staff notes field](/blog/tiffin-launch/05-admin-console.jpg)
*The admin console, shown with synthetic test data. Urgent food-safety reports sort to the top.*

Mission Control ties the rest together behind one password: an operations
page for builds, deploys, runners, traffic and cost; the admin console; the
user simulations; and product analytics.

![Mission Control, a simple page linking to Operations, the admin console and product analytics](/blog/tiffin-launch/06-mission-control.jpg)
*Mission Control: one starting point, with each tool keeping its own access controls.*

## How we worked

Most pull requests in this repository, about three in four, were written
with a coding agent in a terminal, with one of us directing it and reviewing the result. That
only works with guardrails, so we wrote them down and enforced them:

- **Every UI change shows before and after screenshots** of each screen and
  state it touches, including loading, empty and error states. The
  screenshot branch now holds about 1,600 images. Every image in this post
  came from it.
- **Every pull request says whether it affects store disclosures.** Data,
  permissions, retention and SDK changes update the privacy answers in the
  same pull request.
- **Review rules name real risks.** Reviews look for a policy that lets one
  user read another's data by changing an ID, or a screen that shows a pickup
  address before it should, not for style nits CI already catches.
- **There is no demo mode.** If the app can't reach the backend, it says so.
  It never quietly fills the screen with sample data.

The agents made us fast. The rules, the tests and the evaluations are what
made fast safe enough to put in front of strangers.

## What's next

Android reaches production once the closed test clock runs out. After that,
more cities, and listening to the first cooks and neighbors who use it every
week. If you're in Dallas–Fort Worth, Austin or New York, Tiffin is on the
[App Store](https://apps.apple.com/app/id6838506788) and on the
[web](https://tiffin-app-web.web.app). Your neighborhood is cooking.
