import { describe, expect, it } from "vitest";

/**
 * Test volontairement instable (flaky) pour tester Mergify CI Insights / Test Engine.
 * Sur un même commit (SHA1), relancer le job CI produit alternativement PASS et FAIL,
 * ce qui permet à CI Insights de classifier ce test comme "flaky" puis de le mettre en quarantaine.
 *
 * Passez SKIP_FLAKY=1 pour forcer un passage déterministe en local.
 */
describe("ci insights flaky demo", () => {
  it("simulates a flaky integration check (~50% failure rate)", () => {
    if (process.env.SKIP_FLAKY === "1") {
      expect(true).toBe(true);
      return;
    }

    const roll = Math.random();
    expect(roll, `Simulated transient flake (roll=${roll.toFixed(3)})`).toBeGreaterThanOrEqual(0.5);
  });
});
