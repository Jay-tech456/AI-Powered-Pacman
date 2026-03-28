import {
  Direction,
  type QState, type QAction, type QTable, type QLearningConfig, type GhostId,
} from '../types';
import { Q_SAVE_DEBOUNCE_MS } from '../game/constants';

const ACTIONS: QAction[] = [Direction.UP, Direction.DOWN, Direction.LEFT, Direction.RIGHT];

export class QLearning {
  private table: QTable = {};
  private config: QLearningConfig;
  private ghostId: GhostId;
  private saveTimer: ReturnType<typeof setTimeout> | null = null;

  constructor(ghostId: GhostId, config: QLearningConfig) {
    this.ghostId = ghostId;
    this.config  = { ...config };
    this.load();
  }

  // ---- State encoding ----
  encodeState(state: QState): string {
    return `${state.quadrant}|${state.lastMove1}|${state.lastMove2}|${state.ghostDir}`;
  }

  private ensureState(key: string): void {
    if (!this.table[key]) {
      this.table[key] = {
        [Direction.UP]:    0,
        [Direction.DOWN]:  0,
        [Direction.LEFT]:  0,
        [Direction.RIGHT]: 0,
      };
    }
  }

  // ---- Epsilon-greedy action selection ----
  selectAction(state: QState, validActions: QAction[]): QAction {
    if (validActions.length === 0) return Direction.RIGHT;

    if (Math.random() < this.config.epsilon) {
      // Explore: random valid action
      return validActions[Math.floor(Math.random() * validActions.length)];
    }

    // Exploit: best Q-value among valid actions
    const key = this.encodeState(state);
    this.ensureState(key);

    let bestAction = validActions[0];
    let bestQ = this.table[key][bestAction] ?? 0;

    for (const a of validActions) {
      const q = this.table[key][a] ?? 0;
      if (q > bestQ) { bestQ = q; bestAction = a; }
    }
    return bestAction;
  }

  // ---- Q update ----
  update(state: QState, action: QAction, reward: number, nextState: QState): void {
    const key     = this.encodeState(state);
    const nextKey = this.encodeState(nextState);
    this.ensureState(key);
    this.ensureState(nextKey);

    const currentQ = this.table[key][action] ?? 0;
    const maxNextQ = Math.max(...ACTIONS.map(a => this.table[nextKey][a] ?? 0));

    this.table[key][action] = currentQ + this.config.alpha * (
      reward + this.config.gamma * maxNextQ - currentQ
    );

    this.scheduleSave();
  }

  setEpsilon(epsilon: number): void {
    this.config.epsilon = Math.max(this.config.epsilonMin, epsilon);
  }

  getEpsilon(): number {
    return this.config.epsilon;
  }

  // ---- Persistence ----
  save(): void {
    try {
      localStorage.setItem(`qtable_${this.ghostId}`, JSON.stringify(this.table));
    } catch {
      // Private browsing or quota exceeded — ignore
    }
  }

  load(): void {
    try {
      const raw = localStorage.getItem(`qtable_${this.ghostId}`);
      if (raw) this.table = JSON.parse(raw) as QTable;
    } catch {
      this.table = {};
    }
  }

  reset(): void {
    this.table = {};
    try {
      localStorage.removeItem(`qtable_${this.ghostId}`);
    } catch {/* ignore */}
  }

  private scheduleSave(): void {
    if (this.saveTimer) clearTimeout(this.saveTimer);
    this.saveTimer = setTimeout(() => this.save(), Q_SAVE_DEBOUNCE_MS);
  }

  flushSave(): void {
    if (this.saveTimer) {
      clearTimeout(this.saveTimer);
      this.saveTimer = null;
    }
    this.save();
  }
}
