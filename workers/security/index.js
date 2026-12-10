// Point d'entrée Cloudflare : la logique est dans core.js (testée avec les émulateurs Firebase et un faux serveur SMTP).
// Tâche planifiée : Speed Smart Dispatch (simulation, toutes les 2 minutes) — voir workers/dispatch.
import { connect } from 'cloudflare:sockets';
import { handle } from './core.js';
import { runDispatch } from '../dispatch/run.js';
export default {
  fetch: (req, env) => handle(req, env, { connect }),
  scheduled: (ev, env, ctx) => ctx.waitUntil(env.GCP_SA ? runDispatch(env).catch(e => console.log('dispatch', e.message)) : Promise.resolve())
};
