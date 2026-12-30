(() => {
    'use strict';
    const fs = require('fs');
    const path = require('path');

    try {
        const pluginsPath = path.resolve(__dirname, 'js', 'plugins.js');
        if (!fs.existsSync(pluginsPath)) return;

        const content = fs.readFileSync(pluginsPath, 'utf8');
        if (content.includes('"name":"Z_AdaptiveCore"') || content.includes("'name':'Z_AdaptiveCore'")) {
            return;
        }

        const entry = '{"name":"Z_AdaptiveCore","status":true,"description":"Z_AdaptiveCore FPS Optimization","parameters":{}}';
        const lastBracket = content.lastIndexOf(']');
        if (lastBracket !== -1) {
            const before = content.slice(0, lastBracket).trimEnd();
            const after = content.slice(lastBracket);
            const needsComma = before.endsWith('}');
            const updated = before + (needsComma ? ',\n' : '\n') + entry + '\n' + after;
            fs.writeFileSync(pluginsPath, updated, 'utf8');
        }
    } catch (e) {
        console.error('[Z_AdaptiveCore Loader] Error:', e);
    }
})();
