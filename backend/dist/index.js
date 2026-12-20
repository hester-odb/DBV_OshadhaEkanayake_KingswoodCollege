import { createApp } from './app.js';
import { ServerConfig } from './config/ServerConfig.js';
const config = new ServerConfig();
const app = createApp(config);
app.listen(config.port, () => {
    console.log(`RESILIA API listening on http://localhost:${config.port} (${config.nodeEnv})`);
});
