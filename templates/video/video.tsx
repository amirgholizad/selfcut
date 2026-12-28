import {defineVideo} from '../../kit';
import {Close} from './scenes/Close';
import {Opening} from './scenes/Opening';

/**
 * The timeline. Scenes play in order; `dur` is in seconds and includes the
 * transitions. Each scene overlaps the one before it by its `enter` transition,
 * so changing one length moves everything after it.
 */
export default defineVideo({
  scenes: [
    {id: 'opening', component: Opening, dur: 3.5},
    {id: 'close', component: Close, dur: 5},
  ],
});
