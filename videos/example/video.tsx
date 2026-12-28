import {defineVideo} from '../../kit';
import {Ask} from './scenes/Ask';
import {Close} from './scenes/Close';
import {Code} from './scenes/Code';
import {Design} from './scenes/Design';
import {Hook} from './scenes/Hook';
import {Render} from './scenes/Render';

/** A promo for Selfcut, made with Selfcut. Seconds include the transitions. */
export default defineVideo({
  scenes: [
    {id: 'hook', component: Hook, dur: 3.4},
    {id: 'ask', component: Ask, dur: 5.8, enter: {type: 'push'}, glow: 0.7},
    {id: 'design', component: Design, dur: 5.2, enter: {type: 'sweep', dur: 0.9}, mode: 'light'},
    {id: 'code', component: Code, dur: 5.4, glow: 0.6},
    {id: 'render', component: Render, dur: 3.9, enter: {type: 'whip'}},
    {id: 'close', component: Close, dur: 4.6},
  ],
});
