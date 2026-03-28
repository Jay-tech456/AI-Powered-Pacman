import { Direction } from '../types';
import { PLAYER_HISTORY_LEN } from '../game/constants';

export class PlayerTracker {
  private history: Direction[] = [];

  record(dir: Direction): void {
    if (dir === Direction.NONE) return;
    this.history.push(dir);
    if (this.history.length > PLAYER_HISTORY_LEN) {
      this.history.shift();
    }
  }

  getLast(n: number): Direction {
    return this.history[this.history.length - n] ?? Direction.NONE;
  }

  getLastTwo(): [Direction, Direction] {
    return [this.getLast(1), this.getLast(2)];
  }

  reset(): void {
    this.history = [];
  }
}
