<a href="https://github.com/Ayuussshhh"><img align="right" src="https://avatars.githubusercontent.com/u/149790144?s=208&amp;v=4" width="104" height="104" alt="Ayush Agrawal’s GitHub avatar"></a>

# Hey, I’m Ayush Agrawal

**Software engineer in Indore, India.** I build desktop tools, backend systems, and AI products. I’m drawn to the part of a project where you have to decide what the software should do when it’s unsure.

[Portfolio](https://www.ayushhh.me/) · [LinkedIn](https://www.linkedin.com/in/ayush-agrawal-869940290/) · [Repositories](https://github.com/Ayuussshhh?tab=repositories)

[What inspires me](#what-inspires-me) · [How I build](#how-i-build) · [On my workbench](#on-my-workbench)

---

## What inspires me

I like tools that give people a clear next step. A search result that opens at the sentence you remember. An error log that tells you which call failed. A migration check that shows what could lock a table. These are the kinds of problems I enjoy digging into because a small change in the software can save someone a lot of guesswork.

## How I build

- **Keep personal data close.** With Hunch, I wanted search to work right on the machine that owns the files.
- **Give AI a clear role.** In Mandate, the agent prepares the purchase and a deterministic policy makes the approval decision.
- **Leave a trail someone can follow.** I carried this into my SAP R&D work by making failed calls traceable by time, person, and error. [R&D notes](https://www.ayushhh.me/#lab)

## On my workbench

### Hunch

**Shipping · On-device search for Windows**

Search your documents, slides, photos, and recordings with a phrase you remember. Hunch runs the search on your PC and takes you to the matching passage.

[Project site](https://hunchworkin.vercel.app/) · [Code](https://github.com/Ayuussshhh/hunch_working) · [Walkthrough](https://www.ayushhh.me/#hunch)

<details>
<summary>Open the Hunch search pipeline</summary>

A query runs through SQLite FTS5 for keyword matches and EmbeddingGemma for semantic matches. Reciprocal Rank Fusion combines the two ranked lists. The desktop app is built with Rust, Tauri, and React.

```mermaid
flowchart TD
    Query["Search phrase"] --> Keywords["Keyword search"]
    Query --> Meaning["Semantic search"]
    Keywords --> Fusion["Combine rankings"]
    Meaning --> Fusion
    Fusion --> Result["Open the matching passage"]
```

</details>

### Mandate

**Building · Payment approvals for AI agents**

An agent can propose a cart. Mandate checks it against the owner’s purchase rules and creates a payment only after a valid approval.

[Walkthrough](https://www.ayushhh.me/#mandate)

<details>
<summary>Open the Mandate approval flow</summary>

An owner writes a purchase rule in plain language. Mandate compiles it into a policy and blocks ambiguous rules from being activated. Approval is tied to the exact cart, so a change to the cart requires a new decision. Built with Python, FastAPI, LangGraph, and PostgreSQL.

</details>

### Lazur

**Co-founding · AI companion**

I’m co-founding Lazur, an AI companion we’re still shaping.

[Lazur](https://lazur.app/) · [Project note](https://www.ayushhh.me/#lazur)

## More projects

- **[SchemaRisk](https://github.com/Keystones-Lab/Schema-risk)** — A Rust tool that checks PostgreSQL migrations for risks such as long table locks before they run. [crates.io](https://crates.io/crates/schema-risk)
- **[Syzygy](https://github.com/Bhav-ikkk/GraphHacks)** — A dependency graph that shows which tests a change needs before it can move forward. Built with Bhavik Joshi.
- **[QuickDrop](https://github.com/Ayuussshhh/quickdrop)** — A Windows-first desktop app for sending files to another machine on the same network.

On [ayushhh.me](https://www.ayushhh.me/#index), you can open the project folders yourself or ask the portfolio about the work by voice or text.
