import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';

import { useGame, useCart } from './store/useStore';
import { player, doorState, input, camRig } from './store/playerState';
import * as actions from './lib/actions';
// Debug/test hook:  open the site with ?debug to drive the game from the console
if (new URLSearchParams(location.search).has('debug')) window.__fm = { useGame, useCart, player, doorState, input, actions, camRig };

createRoot(document.getElementById('root')).render(<App />);
