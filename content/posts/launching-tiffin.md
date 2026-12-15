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
excerpt: Tiffin is a social app for home cooking. How we shipped it in five weeks, and the simulated users and cloud infrastructure that keep it improving.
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

Cooks are the heart of it. A cook's page shows their rating, plates claimed,
credentials like a food handler certificate, perks like extra pesto, and their
menu next to their posts.

[![Three phone screens: a cook profile with ratings and perks, a map of cooks in Dallas–Fort Worth, and the New post screen explaining how listing works](/blog/tiffin-launch/04-cooks.jpg)](/blog/tiffin-launch/04-cooks.jpg)
*A cook's profile, cooks on the map, and how listing works.*

## What I built

By mid-December the repository had 646 commits, about 300 pull requests, 130
database migrations and about 250 test files. I wrote 161 of the merged pull
requests and Sahil wrote 112. Sahil owned most of what you see: the composer,
profiles, Explore, the claims flow, and the store and legal work.

My half was about one goal: change the app quickly without breaking it, and
let what real people struggle with decide what we change next. That takes
two things. Something that tells you what people struggle with, and the
infrastructure to ship a fix with confidence. Together they make a small
software factory: find a problem, fix it, prove it's fixed, ship it, repeat.

[![The factory loop: Mission Control starts a simulation run on a Spot VM, the report ranks findings, the top finding becomes an issue and a pull request with a failing test, Buildkite CI runs layered tests, main deploys the web app, and a new run confirms the fix](/blog/tiffin-launch/02-factory-loop.jpg)](/blog/tiffin-launch/02-factory-loop.jpg)
*The loop: simulate, find, fix, test, ship, then simulate again.*

### Simulated users: the part I'm proudest of

Two founders clicking through their own app is a terrible test. We know where
everything is, we know what every label means, and we never get bored. So
instead of guessing how people would use Tiffin, I built a sandbox and
dropped AI agents into it to find out.

Each run starts a throwaway copy of the whole app, backend included, and
gives every persona its own browser. A persona gets one or two lines of
motivation and nothing else: no source code, no map of the app, no hints.

> You are tired after work and want dinner nearby for under $15. You have
> never used this app.

> You cooked extra food and would like neighbors to take some tonight. You
> are unsure how this works.

The default cast is ten people: six looking for food, two cooks and two
neighbors who just browse and share. Their motivations vary by urgency,
budget, taste, trust, patience and how familiar they are with apps like
this. They sign in the way a real person does, with a code sent to a phone.
Leaving, missing a feature or misreading a label all count as results.

Capable models are too good at apps, so some personas are weak users on
purpose. A *skimmer* sees only the first 400 characters of a screen. An
*impatient* user quits after 15 actions without progress. A *fumbler* makes
typos. The default scenario also hides traps: a listing with peanuts, a dish
that sells out right after someone asks about it, and a cook who never
replies. Scripted seed cooks answer questions and mark plates claimed, so
buyers can get all the way to a review.

[![A simulation summary headed "Agents reported friction with waiting for a response", from a run with 10 people over 5 minutes costing $0.0246](/blog/tiffin-launch/07-sim-summary.jpg)](/blog/tiffin-launch/07-sim-summary.jpg)
*A ten-person run's summary: five personas were left waiting on a cook.*

I start a run from Mission Control. It boots a Google Cloud Spot machine
that pulls the latest code, runs the cast, streams screenshots back so I can
watch live, writes the report, and deletes itself. A ten-person run takes
about five minutes and costs a few cents. Every persona answers an exit
interview, and the report ranks what it found as bugs, confusion, friction
and wishes, each linked to the screen and the quote behind it.

[![A simulation report headed "A listing sold out after an inquiry and the buyer did not recover"](/blog/tiffin-launch/08-sim-learning.jpg)](/blog/tiffin-launch/08-sim-learning.jpg)
*Each report leads with its most important learning.*

The findings were rarely dramatic. They were paper cuts, and paper cuts are
what make someone close an app and not come back:

- **Waiting on cooks.** About 115 of 645 persona reactions in three days of
  runs were buyers stuck waiting for a cook to reply. Cooks now get one
  reminder when a question sits unanswered.
- **A sold-out dish still said "Ready now."** The status line ignored the
  listing's real state. It now says Sold out or No longer available.
- **Saving an edit from a link went nowhere.** The save worked, but the cook
  stayed on the form and assumed it failed.
- **A broken share link offered a Retry that could never work.** It now
  says the listing isn't available.
- **Example prices looked already filled in,** so cooks pressed Next past
  them. The examples now read as examples.
- **People learned food was Dallas-only after signing up,** not before, and
  "Ready now" read like a stuck status instead of a promise.

None of that showed up when we clicked through the app ourselves. Each fix
went through the same loop: an issue, then a pull request with a test that
fails without the fix, then a new run to check it. That loop is the factory, and it's why I
think simulations belong next to unit tests, not instead of real users but
long before them.

### Cloud infrastructure and CI/CD

Before Tiffin I had never opened the Google Cloud console. I had never
started a virtual machine, written Terraform or set up a build fleet. A few
weeks later we had all of it.

I did it because the factory needs a fast, trustworthy pipeline under it.
Spinning up our own machines was simpler than fitting our tests into someone
else's: it was cheaper, I could shape the machines around exactly what we
needed, and it got us the results we wanted. If agents are going to change the app
many times a day, every change has to be checked the same way, every time,
without anyone waiting in line.

So I moved CI onto Buildkite running on our own Google Cloud machines.
Terraform defines the machine groups, the service accounts and the secrets
in Secret Manager, so the whole setup can be rebuilt from the repository.
The runners scale on demand: a small cloud function checks the queue every
minute and starts machines when jobs are waiting, up to five at once. When
demand drops, it pauses an idle runner, checks again, and only then deletes
it, so a machine never disappears mid-job. With nothing to build, it scales
to zero and costs nothing.

[![CI pipeline: a pull request goes into the Buildkite queue, a Cloud Function autoscaler checks the queue every minute and starts or deletes up to five Compute Engine runners, main deploys the web app, simulations share the runners' machine image, and Terraform defines it all](/blog/tiffin-launch/03-ci-pipeline.jpg)](/blog/tiffin-launch/03-ci-pipeline.jpg)
*CI on our own machines. Terraform defines everything, and the simulations use the same image.*

Every pull request runs layers of tests on those runners: database tests
that check one user can't read another's data, buyer and seller journeys
through the API, and two-browser tests where a cook and a neighbor complete
a real claim against a fresh copy of the backend. When `main` passes, a
separate, locked-down deploy queue ships the web app. The same machine image
runs the simulations, so the sandbox and CI share one foundation.

### Mission Control and reporting

A factory needs a control room. Mission Control is one starting point for
operations, the admin console, user simulations and analytics, each with its
own sign-in.

[![Mission Control, a simple page linking to Operations, the admin console and product analytics](/blog/tiffin-launch/09-mission-control.jpg)](/blog/tiffin-launch/09-mission-control.jpg)
*Mission Control: one starting point, with each tool keeping its own access controls.*

The operations dashboard puts builds, pass rates, queue wait, runner counts,
deploys, site traffic, cloud spend and simulation costs on one page. Every
pull request also gets a short CI summary of what failed and why, mostly so
coding agents don't have to read huge build logs to find one error. The
admin console, where staff handle reports, support requests and cook
credentials, runs on Google Cloud Run next to it. I shipped it in four days
as six small pull requests, and Sahil added the moderation actions.

### Analytics with PostHog

Simulations tell us where people might struggle. Analytics tell us where
they actually do. I added PostHog through one small module, so there's one
place to audit. It records events like a dish being viewed, a message sent
or a plate claimed, only after the server confirms the action, and events
carry IDs, never message text, phone numbers or addresses. We shipped
account deletion, which also erases a person's analytics, before turning
PostHog on. Now we can follow the path that matters, from viewing a dish to
messaging the cook to a claimed plate.

### Features and security

I built product features along the way. The biggest was the For You feed,
which learns from what you like, save and ask about. To check that it
actually learned, I served it to 72 simulated buyers, each with a hidden
favorite kind of food, and counted how much of their top 20 matched.

[![Line chart: the share of a buyer's top 20 cards that match their taste rises from 13% with no history to 64% after 25 actions, while chronological and random feeds stay near 12%](/blog/tiffin-launch/06-for-you-curve.jpg)](/blog/tiffin-launch/06-for-you-curve.jpg)
*Share of the top 20 cards that match the buyer's taste. Chronological and random feeds stay flat.*

That evaluation caught two bugs before launch and took an experienced
buyer's matches from 45% to 64%. In launch week I added the cook map, food
and restock alerts, and reply reminders. On the security side, staff tools
require two-factor sign-in checked on the server, and phone sign-up is
rate-limited and protected by reCAPTCHA, because every code we text costs
money.

## How the launch went

**iOS shipped fast.** The first TestFlight build crashed on launch, which we
fixed and resubmitted. Version 1.0 went live on December 2. Version 1.1.0
followed with Austin, New York City and share links, and 1.1.1 with fixes
from the first days of real use.

**Android is in closed beta.** The Android app is built and running on
testers' phones now. Google Play opens to the public once a new app finishes
a closed test, so this is the best time to get in early:

1. Join the [Tiffin Testers Google Group](https://groups.google.com/g/tiffin-testers).
2. Open the [Android beta link](https://play.google.com/apps/testing/com.tiffinapp.tiffin) with the same Google account and tap
   "Become a tester".
3. Install Tiffin from Google Play.

[![A link preview card reading "Priya packed you a tiffin", with a tiffin carrier illustration](/blog/tiffin-launch/05-share-card.jpg)](/blog/tiffin-launch/05-share-card.jpg)
*Shared links render a preview card and open the app when it's installed.*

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

More cities, Google Play for everyone, and the first cooks and neighbors who
use Tiffin every week. Come cook with us.

**Try Tiffin**

- **iPhone:** [Download on the App Store](https://apps.apple.com/app/id6838506788)
- **Android:** [Join the Google Group](https://groups.google.com/g/tiffin-testers), then [join the closed beta](https://play.google.com/apps/testing/com.tiffinapp.tiffin)
- **Web:** [tiffin-app-web.web.app](https://tiffin-app-web.web.app)
