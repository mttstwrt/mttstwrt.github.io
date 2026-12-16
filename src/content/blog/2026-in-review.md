---
title: '2026 In Review'
description: 'A summary of my projects this year, including coding agents, Minecraft mods, autonomous dev loops, and local models'
pubDate: 2026-12-15
---

I started using coding agents in early 2026 because I was curious and wanted to be ahead of the learning curve.

My first project was [LightView](https://github.com/mttstwrt/LightView), a Google Photos alternative tailored to my needs with tag-based sorting and scriptable autotagging. I also made a few Obsidian plugins, including a built-in AI agent ([Vault Assistant](https://github.com/mttstwrt/vault-assistant), now deprecated) and a [life tracker](https://github.com/mttstwrt/Life-Tracker) that turned out pretty well, but I have since stopped using. I had a handful of small projects that went nowhere, like a dashboard that takes your exported Fidelity portfolio and shows the "true" individual stock weights by decomposing any ETFs and mutual funds you own.

Recently I have been building Minecraft mods: [Verdant Deep](https://github.com/mttstwrt/mc-verdant-deep), a new structure (and biome?) mod, a volumetric effects library mod for physics enabled fogs and similar effects (used by Verdant Deep and some upcoming projects), a refactor of my [Architect's Toolbox](https://github.com/mttstwrt/Architects_Toolbox) mod, and an attempt at a mod that improves village paths (this has been rough), and many more ideas in the works.

A lot of that effort went into tooling for testing the mods. Giving agents more tools to test has let them do more without my micromanaging. I built dedicated scripts for launching dev servers and clients, and exposed the tester over MCP, so agents can drive a running game and confirm results themselves. The volumetrics library grew even more tooling for testing the physics without launching Minecraft at all. That's a big topic with a lot to show, so it'll get its own post.

My recent adventures have focused on setting up autonomous dev loops with [T3 Code](https://t3.codes/), an agent control dashboard that I like because it aggregates multiple subscription sources and can delegate threads across all connected machines easily (for me that's a homelab with an N100 chip and my desktop). The idea is that I chat with an agent one-on-one to create the backlog, then agents on a schedule do the tasks, test the changes, verify that what I wanted was done, merge, and start the next item (this is not going well).

I also tried a lot of local AI models. I have a 4090 with 32 GB system RAM, and I have been running models on it for a while. I found that frontier subscription models were so far ahead for not much money that it barely made sense to use local models on hardware I already own, and it makes even less sense to buy new hardware, such as the newer 128 GB DGX/RTX Spark, just to run models. Recently new open models came out, including Qwen 4 35B A3B, which runs on my main desktop. Benchmarks say it approaches GPT 6.0 Luna intelligence, and I haven't run into the overthinking problems of Qwen 3.8 27B. So the subscriptions stay for the heavy lifting, but I am curious to see how far local models can go. I also swapped from llama.cpp to Strata and am getting 300-400 tok/s on my hardware with this model.

I finally went Linux this year too. I tried a handful of distros in March and landed on CachyOS. This one _just works_ and I never looked back. I started on KDE and moved to Hyprland a couple of months ago using the [ml4w dotfiles](https://github.com/mylinuxforwork/dotfiles) as a base and added a few customizations on top like [skwd-paper](https://github.com/liixini/skwd-paper), which have been awesome.

This is the first post on a blog I've been meaning to start for months. I'm still working on autonomous backlog completion for my Minecraft mods and turning it into a workflow that works for any project. Expect thoughts and experiments on AI, project updates, and whatever new tech I'm messing with.
