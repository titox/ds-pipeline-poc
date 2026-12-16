# Talk with the Design Lead: running order and notes

About 30 minutes. In English. The listener is not technical: he plans the mid and long term and leads the change around AI and design. Talk about people, risk, time and rollout. Keep the tooling in the background unless he asks.

| Time | Part | On screen |
|---|---|---|
| 0:00 to 0:02 | Hello | Nothing, just talk |
| 0:02 to 0:10 | The video | `Video3-Clean-v12.mp4` |
| 0:10 to 0:20 | His feedback, your reply | Back to the video if needed |
| (only if asked) | Technical detail | Clips from the Simulation video |
| 0:20 to 0:28 | What the industry says | The five facts below |
| 0:28 to 0:30 | Next step | One ask |

---

## 1. Hello (2 min)

Something like:

> Thanks for the time. Over the last few weeks I've been testing how a design system can go from Figma to working code and documentation with AI doing most of the repetitive work, and the designer keeping every decision. I'll show you a short video, then I'd like to hear what you think. At the end I'll share some numbers on where the industry is going, because I think they match what we saw.

## 2. The video (about 8 min)

Play `Video3-Clean-v12.mp4`. Say little while it runs. If you pause, use one line per pause:

- "Here the designer is still in Figma. Nothing gets copied and pasted."
- "Here the AI asks a question instead of guessing. The designer answers."
- "Here the automatic checks compare the code with what was agreed in Figma."

## 3. His feedback and your reply (10 min)

Ask first, then listen. Open questions:

- "What did you notice first?"
- "Where do you see this fitting in our teams?"
- "What would worry you about rolling this out?"

Likely questions and short answers:

**Does this replace designers?**
No. The designer decides and approves every change. The AI does the steps nobody enjoys: writing the docs, the specs, the checks. The industry data says the same (fact 3 below).

**Is it safe? Does our design go anywhere?**
The Figma plugin runs on the designer's computer. No API key, no account. Nothing changes in Figma without a yes, and it can be undone.

**What does it cost?**
The local part costs nothing extra. Supernova charges credits for each page written, and the run states the cost before it writes. Don't give a monthly figure you haven't checked.

**How long to roll it out?**
Be honest: this is a proof of concept on one web component library. Mobile is out of scope. The next step is a pilot with one real team and one real component.

**What's the hard part?**
People, more than tools. Teams need a shared rule for when and how they use AI, and a review step they trust.

## 4. If it gets technical: Simulation video

Only if he asks "how does it actually work?". Pick one clip, two minutes at most, then come back to the big picture. Good candidates:

- The plugin panel with the audit score.
- A question card arriving in Figma.
- The CI check failing when code and design disagree.

## 5. What the industry says (8 min)

Source: Envato, *The State of AI in Creative Work* (second edition). Survey of 1,033 working creatives in 103 countries, September 2026.

Say the limit up front: most people in the sample are freelancers (45%) and video makers (27%). Only 3% are web designers or developers. So read it as the direction of the wider creative industry, not as a picture of an in-house product design team.

### Fact 1. Everyone uses AI, almost nobody has rules

- 87% use AI at work, 58% every day (49% a year ago).
- Nearly 6 in 10 people in teams have no written AI policy. Even in companies of 250+ people, 4 in 10 have nothing in writing.
- Over half have used AI on client work without saying so.

**Our link:** the pipeline puts the rules inside the tools. Tokens only, a contract the code must match, a human yes for every change. That is a policy people follow without having to remember it.

### Fact 2. Consistency is where AI struggles most

- Visual consistency is the hardest thing to get across to AI: 31% name it the single hardest, 56% put it in their top picks.
- The report's advice: lock in your references before you generate, and check every output against them.

**Our link:** that is what a design system is. Tokens and components are the references. The contract check is the "check every output against them" step, done automatically.

### Fact 3. Taste beats prompting, nearly three to one

- 53% say their taste and judgement matter most for quality. Prompt writing comes last of eight factors (19%).
- AI concepts get cut mainly for missing the brief (34%) or for errors (32%). Only 5% for "lacking soul".
- People generate three to five concepts and keep about two.

**Our link:** the skill to grow in the team is direction and review, not prompt writing. A clear brief matters more than ever. In our flow the brief is the Figma component and its spec.

### Fact 4. Agents are arriving, but people keep the final call

- 36% of AI users regularly hand work to agents.
- But at any stage of the work, only 4 to 11% let AI run with little input. The most common approach is a close brief and a full review.
- Resistance is growing too: people who actively avoid AI went from 3% to 8% (19% in the US).

**Our link:** our flow is built this way already. The agent runs the chain, the designer approves. For change management, the 8% matters: some people will push back, and they need a say in the rules.

### Fact 5. AI pays back in time, not money

- 49% of AI users say it made them faster. Fewer than 1 in 10 earn more.
- When rates moved, people credited speed (34%), reputation (31%) and creative direction (30%) ahead of AI skills (25%).
- 45% want to learn AI skills. One expert in the report expects junior and assistant roles to struggle and need to change.

**Our link:** measure the value as time freed and fewer errors, not as headcount. Plan where the freed time goes. And plan for juniors now: move them towards review and quality, where the industry says the value is.

### The one-line summary for him

The industry has already adopted AI. What it lacks is rules, consistency and a clear role for people. A design system pipeline gives us all of that, which is why it's a good place to start the change.

## 6. Close (2 min)

One ask, not a list. For example:

> Could we pick one team and one real component for a four-week pilot, and agree together on the rules for how AI is used in it?
