import './styles.css';
import { GameController } from './controllers/GameController';

const wrapper = document.getElementById('canvas-wrapper') as HTMLElement;
const game = new GameController(wrapper);
game.start();
