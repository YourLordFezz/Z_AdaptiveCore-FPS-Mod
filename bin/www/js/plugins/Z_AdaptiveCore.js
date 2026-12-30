(() => {
    'use strict';

    const _getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function(type, attrs) {
        if (type === '2d') attrs = Object.assign({}, attrs, { willReadFrequently: true });
        return _getContext.call(this, type, attrs);
    };

    const WASM_BIN = new Uint8Array([
        0x00,0x61,0x73,0x6d,0x01,0x00,0x00,0x00,0x01,0x09,0x01,0x60,0x04,0x7d,0x7d,0x7d,
        0x7d,0x01,0x7f,0x03,0x02,0x01,0x00,0x07,0x08,0x01,0x04,0x63,0x75,0x6c,0x6c,0x00,
        0x00,0x0a,0x1d,0x01,0x1b,0x00,0x20,0x00,0x20,0x02,0x93,0x99,0x43,0x00,0x00,0x70,
        0x41,0x63,0x20,0x01,0x20,0x03,0x93,0x99,0x43,0x00,0x00,0x40,0x41,0x63,0x72,0x0b
    ]);

    let wasmCull = (x1, y1, x2, y2) => (Math.abs(x1 - x2) > 16 || Math.abs(y1 - y2) > 13) ? 1 : 0;
    try {
        wasmCull = new WebAssembly.Instance(new WebAssembly.Module(WASM_BIN)).exports.cull;
    } catch (_) {}

    const patchWorker = () => {
        const fx = globalThis.ShiroinPixelFX;
        if (!fx || !fx.config || fx._patched) return;
        fx._patched = true;
        fx.config.workerBudgetMs = 3;
        fx.config.budgetMs = 2;
        fx.config.maxPerJob = 2;
        fx.config.fps = 24;
        fx.config.lookahead = 1;

        let lastTime = 0;
        let lastWeaponTime = 0;
        let active = 0;
        let activeWeapon = 0;
        const origPlay = fx.play;
        const origShoot = fx.shoot;
        const isWeapon = (e) => typeof e === 'string' && (e.startsWith('light-') || e.includes('sword') || e.includes('slash') || e.includes('fire') || e.includes('flame') || e.includes('dragon'));

        if (origPlay) {
            fx.play = function(id, effect, input, ...rest) {
                const now = performance.now();
                if (isWeapon(effect)) {
                    if (activeWeapon >= 3 || (now - lastWeaponTime) < 65) return String(id || '0');
                    lastWeaponTime = now;
                    activeWeapon++;
                    setTimeout(() => { if (activeWeapon > 0) activeWeapon--; }, 380);
                    return origPlay.call(this, id, effect, input, ...rest);
                }
                if (active >= 4 || (now - lastTime) < 90) return String(id || '0');
                lastTime = now;
                active++;
                setTimeout(() => { if (active > 0) active--; }, 450);
                return origPlay.call(this, id, effect, input, ...rest);
            };
        }
        if (origShoot) {
            fx.shoot = function(effect, input, params, ...rest) {
                const now = performance.now();
                if (isWeapon(effect)) {
                    if (activeWeapon >= 3 || (now - lastWeaponTime) < 65) return null;
                    lastWeaponTime = now;
                    activeWeapon++;
                    setTimeout(() => { if (activeWeapon > 0) activeWeapon--; }, 380);
                    return origShoot.call(this, effect, input, params, ...rest);
                }
                if (active >= 4 || (now - lastTime) < 90) return null;
                lastTime = now;
                active++;
                setTimeout(() => { if (active > 0) active--; }, 450);
                return origShoot.call(this, effect, input, params, ...rest);
            };
        }
    };

    patchWorker();

    let locked = false;
    let emaFrameMs = 32.0;
    let lastTick = performance.now();

    const scrubFilters = (spriteset) => {
        if (!spriteset) return;
        const targets = [spriteset, spriteset._baseSprite, spriteset._tilemap];
        for (let t = 0; t < targets.length; t++) {
            const node = targets[t];
            if (!node) continue;
            if (node.filters && node.filters.length > 0) node.filters = [];
            if (!node.children) continue;
            for (let i = 0; i < node.children.length; i++) {
                const c = node.children[i];
                if (c && c.filters && c.filters.length > 0) c.filters = [];
            }
        }
    };

    const _Scene_Map_start = Scene_Map.prototype.start;
    Scene_Map.prototype.start = function() {
        _Scene_Map_start.call(this);
        patchWorker();
        if (this._spriteset) scrubFilters(this._spriteset);
    };

    const _Scene_Map_update = Scene_Map.prototype.update;
    Scene_Map.prototype.update = function() {
        patchWorker();
        if (!locked) {
            const now = performance.now();
            const dt = now - lastTick;
            lastTick = now;
            if (dt > 1 && dt < 250) {
                emaFrameMs = emaFrameMs * 0.8 + dt * 0.2;
                if (emaFrameMs > 28) {
                    locked = true;
                    scrubFilters(this._spriteset);
                }
            }
        }
        _Scene_Map_update.call(this);
    };

    const _Spriteset_Map_createLowerLayer = Spriteset_Map.prototype.createLowerLayer;
    Spriteset_Map.prototype.createLowerLayer = function() {
        _Spriteset_Map_createLowerLayer.call(this);
        scrubFilters(this);
    };

    let tickCount = 0;
    const _Spriteset_Map_update = Spriteset_Map.prototype.update;
    Spriteset_Map.prototype.update = function() {
        _Spriteset_Map_update.call(this);
        if (++tickCount >= 40) {
            tickCount = 0;
            scrubFilters(this);
        }
    };

    const _Game_Event_update = Game_Event.prototype.update;
    Game_Event.prototype.update = function() {
        if (locked && !this._starting && this._trigger !== 3 && this._trigger !== 4) {
            if (wasmCull(this.x, this.y, $gamePlayer.x, $gamePlayer.y) === 1) {
                if ((Graphics.frameCount + this._eventId) % 4 !== 0) return;
            }
        }
        _Game_Event_update.call(this);
    };

    Scene_MenuBase.prototype.createBackground = function() {
        this._backgroundSprite = new Sprite();
        this._backgroundSprite.bitmap = SceneManager.backgroundBitmap();
        this._backgroundSprite.opacity = 160;
        this.addChild(this._backgroundSprite);
    };
})();
