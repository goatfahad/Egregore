# Egregore

A visual simulation of how opinions spread and cluster in society. Watch as individual agents interact, influence each other, and form consensus groups based on the Hegselmann-Krause model.

## What is this?

Egregore simulates a society of individuals (agents) who each have their own opinion on a topic. These agents move around and interact with others who have similar views. Over time, you'll see clusters form as like-minded individuals group together.

The name "Egregore" comes from an occult concept of a collective group mind or thought-form created by a group of people. It felt fitting for a simulation about collective opinion dynamics.

## The Science Behind It

This simulation is based on the **Hegselmann-Krause bounded confidence model**, which sounds complicated but is actually pretty intuitive:

Imagine you're at a party discussing politics. You're more likely to have a meaningful conversation with someone whose views are somewhat close to yours. If someone's opinion is too far from yours, you probably won't engage much or change your mind.

That's the core idea: **people only influence each other if their opinions are within a certain "confidence bound"**. 

Here's how it works:
- Each person has an opinion (a number between 0 and 1)
- People only listen to others whose opinions are within a certain distance (the confidence bound)
- When people interact, they adjust their opinions slightly toward the average of their neighbors
- Over time, this creates distinct opinion clusters

The fascinating part? Even if everyone starts with random opinions, they naturally organize into separate groups. Sometimes you get consensus (everyone agrees), sometimes you get polarization (two opposing camps), and sometimes you get fragmentation (many small groups).

## Development

Built this over a weekend (roughly 12-15 hours) as an experiment in visualizing social dynamics. Started with the basic physics simulation, then added the opinion dynamics, and finally polished the UI to make it look ethereal and mesmerizing.

The hardest part was optimizing the rendering to handle thousands of agents without killing performance. Had to implement spatial partitioning to avoid checking every agent against every other agent.

## Running Locally

If you want to play with it yourself:

```bash
npm install
npm run dev
```

Then open your browser to `localhost:5173` (or whatever port Vite assigns).

## Playing Around

Try adjusting the parameters:
- **Confidence bound**: Lower values create more fragmentation, higher values lead to consensus
- **Agent count**: More agents = more interesting patterns (but slower)
- **Rigidity**: How strongly agents stick to their current opinions

The "shock" button is fun too - it randomly disrupts the system to see how it recovers.

## Tech Stack

- React + TypeScript
- Canvas API for rendering
- Vite for build tooling

Nothing fancy, just wanted to keep it simple and fast.

---

Live demo: [egregore.vercel.app](https://egregore.vercel.app)
