import app from "./app.js";
import config from "./config/index.js";
import { initDB } from "./db/index.js";

const main = async () => {

    await initDB();

    app.listen(config.port, '0.0.0.0', () => {
        console.log(`Example app listening on port ${config.port}`);
    });

};

main();