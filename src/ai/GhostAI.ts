import {
  Direction,
  type GhostState, type PacmanState, type QState, type QAction, type Vec2, type TileType,
} from '../types';
import { QLearning } from './QLearning';
import { PlayerTracker } from './PlayerTracker';
import { Q_ALPHA, Q_GAMMA, Q_EPSILON_MIN } from '../game/constants';
import { canMoveGhost } from '../game/physics';
import { reverseDirection, chebyshevDist } from '../game/entities';

const ALL_DIRECTIONS: QAction[] = [Direction.UP, Direction.DOWN, Direction.LEFT, Direction.RIGHT];

export class GhostAI {
  readonly ghostId: string;
  private qLearning: QLearning;

  constructor(ghostId: string, epsilon: number) {
    this.ghostId = ghostId;
    this.qLearning = new QLearning(ghostId as any, {
      alpha: Q_ALPHA,
      gamma: Q_GAMMA,
      epsilon,
      epsilonMin: Q_EPSILON_MIN,
    });
  }

  buildState(ghost: GhostState, pacman: PacmanState, tracker: PlayerTracker): QState {
    const dx = pacman.gridPos.x - ghost.gridPos.x;
    const dy = pacman.gridPos.y - ghost.gridPos.y;
    const quadrant = (dx >= 0 ? 'E' : 'W');
    const vertPart = (dy >= 0 ? 'S' : 'N');
    const [last1, last2] = tracker.getLastTwo();

    return {
      quadrant: `${vertPart}${quadrant}` as QState['quadrant'],
      lastMove1: last1,
      lastMove2: last2,
      ghostDir: ghost.direction,
    };
  }

  /** Choose action for CHASE mode */
  chooseAction(
    ghost: GhostState,
    pacman: PacmanState,
    tracker: PlayerTracker,
    maze: TileType[][],
  ): Direction {
    const state = this.buildState(ghost, pacman, tracker);
    const reverse = reverseDirection(ghost.direction);
    const validActions = ALL_DIRECTIONS.filter(
      d => d !== reverse && canMoveGhost(ghost.gridPos, d, maze)
    );

    const action = this.qLearning.selectAction(state, validActions as QAction[]);
    return action;
  }

  /** Compute reward and update Q-table. Called AFTER ghost moves to a new cell. */
  applyReward(
    prevState: QState,
    action: QAction,
    ghost: GhostState,
    pacman: PacmanState,
    tracker: PlayerTracker,
    prevGhostPos: Vec2,
    caught: boolean,
  ): void {
    const reward = computeReward(prevGhostPos, ghost.gridPos, pacman.gridPos, caught);
    const nextState = this.buildState(ghost, pacman, tracker);
    this.qLearning.update(prevState, action, reward, nextState);
  }

  setEpsilon(epsilon: number): void {
    this.qLearning.setEpsilon(epsilon);
  }

  getEpsilon(): number {
    return this.qLearning.getEpsilon();
  }

  flushSave(): void {
    this.qLearning.flushSave();
  }

  reset(): void {
    this.qLearning.reset();
  }
}

function computeReward(
  prevPos: Vec2,
  newPos: Vec2,
  pacmanPos: Vec2,
  caught: boolean,
): number {
  if (caught) return 100;
  const prevDist = chebyshevDist(prevPos, pacmanPos);
  const newDist  = chebyshevDist(newPos, pacmanPos);
  if (newDist < prevDist) return 1;
  if (newDist > prevDist) return -1;
  return 0;
}
