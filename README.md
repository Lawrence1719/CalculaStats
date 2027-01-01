# CalculaStats

Explore a set of numbers in the browser. Compare their frequencies, inspect the distribution, and expand a statistic to see how it was calculated.

## Try a dataset

Enter `2, 4, 6, 8, 10` and select **Calculate**. The mean and median are both 6. Expand **Q1** and **Q3** to see the two halves: the lower half is 2, 4 and the upper half is 8, 10. Their medians are 3 and 9, giving an interquartile range of 6.

- Use a period for decimals. Commas separate observations, so enter one thousand as `1000`, not `1,000`.
- Remove a number with its × button or edit the input. Calculate again before copying the updated summary.
- The bar chart counts individual values. The line and area charts group observations into at most ten intervals.

## Calculation conventions

- Variance and standard deviation describe the **population**: variance divides by the number of observations, not that number minus one.
- For odd sample sizes, the overall median is excluded from both halves. A single observation serves as all three quartiles.
- Outliers are strictly below Q1 − 1.5 × IQR or above Q3 + 1.5 × IQR.
- A tie among all distinct values is reported as no mode. A partial tie for the highest frequency lists multiple modes.
- Results are displayed to at most two decimal places. The calculator uses JavaScript numbers, not arbitrary-precision arithmetic.

## Local development

Use Node.js 24 and npm. From the repository root:

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. To check a change:

```sh
npm test
npm run lint
npm run build
npm run preview
```

The tests use Node's built-in test runner with TypeScript stripping. The build runs TypeScript checks and writes the production site to `dist/`. Preview serves the last build, not live edits.
