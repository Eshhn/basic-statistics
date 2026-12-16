# Discrete Probability Distributions

An interactive educational web application for an undergraduate AIML laboratory to explore discrete probability distributions.

## Modules

1. **Binomial Distribution** *(Implemented)*
   - Interactive parameters for number of trials ($n \in [1, 100]$), success probability ($p \in [0, 1]$), and target successes ($k \in [0, n]$)
   - Summary statistics: mean ($\mu = np$), variance ($\sigma^2 = np(1-p)$), and standard deviation ($\sigma$)
   - Exact and cumulative probabilities: $P(X = k)$, $P(X \le k)$, and $P(X \ge k)$
   - Interactive SVG Probability Mass Function (PMF) bar chart
2. **Poisson Distribution** *(Planned / Placeholder)*
3. **Geometric Distribution** *(Planned / Placeholder)*

## Project Structure

- `index.html` — Application layout, navigation (`Home`, `Binomial`, `Poisson`, `Geometric`), and views
- `styles.css` — Styling for the layout, controls, statistics, and chart
- `app.js` — Client-side routing, Binomial PMF calculations, and SVG chart rendering

## Running Locally

Open `index.html` directly in a web browser, or serve the directory with a static file server:

```bash
python3 -m http.server 8000
```
