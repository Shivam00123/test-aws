import { sum } from "../utils/sum";

describe("Sum function", () => {
  test("should add two positive numbers", () => {
    expect(sum(2, 3)).toBe(5);
  });

  test("should handle negative numbers", () => {
    expect(sum(-2, -3)).toBe(-5);
  });

  test("should handle zero", () => {
    expect(sum(0, 5)).toBe(5);
  });
});
