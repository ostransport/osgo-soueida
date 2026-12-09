// Point d'entrée Cloudflare : la logique est dans core.js (testée avec les émulateurs Firebase et un faux serveur SMTP)
import { connect } from 'cloudflare:sockets';
import { handle } from './core.js';
export default { fetch: (req, env) => handle(req, env, { connect }) };
