// Point d'entrée Cloudflare : la logique est dans core.js (testée hors Cloudflare avec un faux serveur SMTP et l'émulateur Firestore)
import { connect } from 'cloudflare:sockets';
import { handle } from './core.js';
export default { fetch: (req, env) => handle(req, env, { connect }) };
