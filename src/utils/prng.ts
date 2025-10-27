/**
 * Simple deterministic PRNG based on seed
 */
export class PRNG {
  private seed: number;

  constructor(seed: string) {
    // Convert string to numeric seed
    this.seed = 0;
    for (let i = 0; i < seed.length; i++) {
      this.seed = ((this.seed << 5) - this.seed) + seed.charCodeAt(i);
      this.seed = this.seed & this.seed; // Convert to 32-bit integer
    }
    // Ensure seed is never 0
    if (this.seed === 0) {
      this.seed = 123456789;
    }
  }

  private next(): number {
    this.seed = (this.seed * 1664525 + 1013904223) % 2147483647;
    return this.seed;
  }

  random(): number {
    return this.next() / 2147483647;
  }

  randomInt(min: number, max: number): number {
    return Math.floor(this.random() * (max - min + 1)) + min;
  }

  randomFloat(min: number, max: number): number {
    return this.random() * (max - min) + min;
  }

  choice<T>(arr: T[]): T {
    if (arr.length === 0) {
      throw new Error('Cannot choose from an empty array');
    }
    const index = this.randomInt(0, arr.length - 1);
    return arr[index];
  }

  sample<T>(arr: T[], count: number): T[] {
    const result: T[] = [];
    const used = new Set<number>();

    while (result.length < count && result.length < arr.length) {
      const idx = this.randomInt(0, arr.length - 1);
      if (!used.has(idx)) {
        used.add(idx);
        result.push(arr[idx]);
      }
    }

    return result;
  }

  shuffle<T>(arr: T[]): T[] {
    const result = [...arr];
    for (let i = result.length - 1; i > 0; i--) {
      const j = this.randomInt(0, i);
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }
}