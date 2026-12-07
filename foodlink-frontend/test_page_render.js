const { JSDOM, VirtualConsole } = require('jsdom');

const virtualConsole = new VirtualConsole();
virtualConsole.on("error", (err) => { console.error("PAGE_ERROR:", err); });
virtualConsole.on("warn", (warn) => { console.warn("PAGE_WARN:", warn); });
virtualConsole.on("log", (log) => { console.log("PAGE_LOG:", log); });

async function testRender() {
    try {
        console.log("Loading http://localhost:4200 in JSDOM...");
        const dom = await JSDOM.fromURL("http://localhost:4200", {
            runScripts: "dangerously",
            resources: "usable",
            virtualConsole
        });

        // Wait 3 seconds for Angular to bootstrap
        await new Promise(resolve => setTimeout(resolve, 3000));

        const appRoot = dom.window.document.querySelector('app-root');
        console.log("app-root innerHTML length:", appRoot ? appRoot.innerHTML.length : 0);
        console.log("app-root innerHTML preview:", appRoot ? appRoot.innerHTML.substring(0, 300) : "EMPTY");
    } catch (err) {
        console.error("FAILED_TO_LOAD:", err);
    }
}

testRender();
