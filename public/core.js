"use strict";
var MPM;
(function (MPM) {
    MPM.CHARACTERS = [
        { id: 'rex', name: 'REX', title: 'THE ROOKIE', description: 'A reliable all-rounder who gets stronger when the crowd gets loud.', color: 0x20bfc0, hair: 0x151d38, sprite: 'rex', speed: 1, power: 1, reach: 1, passive: 'SECOND WIND', hypeName: 'CANNONBALL', abilityName: 'QUICK RESET', abilityDescription: 'Instantly recover 35 stamina.', unlock: 'Available from the start.' },
        { id: 'coco', name: 'COCO', title: 'THE SPEEDSTER', description: 'A blur around the court. Wins points by arriving first.', color: 0xff5ca8, hair: 0xec3c91, sprite: 'coco', speed: 1.2, power: 0.86, reach: 0.94, passive: 'DASH CHARGE +30%', hypeName: 'BLUR STRIKE', abilityName: 'AFTERIMAGE', abilityDescription: 'A short burst with a brief dodge window.', unlock: 'Available from the start.' },
        { id: 'titan', name: 'TITAN', title: 'THE HEAVY HITTER', description: 'Slow feet, enormous power. His clean hits move the rival.', color: 0xd77a38, hair: 0x202235, sprite: 'titan', speed: 0.83, power: 1.25, reach: 1.04, passive: 'POWER SHOTS PUSH', hypeName: 'EARTHQUAKE SMASH', abilityName: 'IRON STANCE', abilityDescription: 'Brace for impact and resist the next stun.', unlock: 'Available from the start.' },
        { id: 'mimi', name: 'MIMI', title: 'THE TRICKSTER', description: 'Deceptive slices, wicked spin and impossible angles.', color: 0x9973e9, hair: 0x5636a1, sprite: 'mimi', speed: 1.04, power: 0.91, reach: 1, passive: 'TRICK SPIN', hypeName: 'VORTEX CURVE', abilityName: 'FAKE OUT', abilityDescription: 'Briefly disguise the next shot direction.', unlock: 'Unlock: land 20 Perfect slices.' },
        { id: 'professor', name: 'PROFESSOR NET', title: 'THE WALL', description: 'Owns the net. Fast hands and an intimidating reach.', color: 0x64c9d6, hair: 0x27304b, sprite: 'professor', speed: 0.95, power: 0.98, reach: 1.28, passive: 'VOLLEYS GIVE DOUBLE HYPE', hypeName: 'BRICK WALL', abilityName: 'CLOSE THE NET', abilityDescription: 'A short reach boost and faster recovery.', unlock: 'Unlock: win 10 points at the net.' },
        { id: 'lucky', name: 'LUCKY', title: 'THE WILDCARD', description: 'The court bends in his favor. Pickups love him.', color: 0xa8d84c, hair: 0x352b68, sprite: 'lucky', speed: 1, power: 0.95, reach: 1, passive: 'PICKUPS +50%', hypeName: 'JACKPOT', abilityName: 'DOUBLE OR NOTHING', abilityDescription: 'Trade a little stamina for a burst of Hype.', unlock: 'Unlock: collect 25 pickups.' }
    ];
    MPM.ITEMS = [
        { id: 'wooden', name: 'WOODEN CLASSIC', slot: 'racket', rarity: 'Common', tags: ['Control'], description: 'A forgiving sweet spot. Control +10%.', icon: 'racket', effect: 'control', value: .10, cost: 6 },
        { id: 'power-racket', name: 'POWER RACKET', slot: 'racket', rarity: 'Rare', tags: ['Power'], description: 'Shot power +18%. Perfect hits hit harder.', icon: 'power', effect: 'power', value: .18, cost: 10 },
        { id: 'plasma', name: 'PLASMA STRINGS', slot: 'racket', rarity: 'Epic', tags: ['Electric', 'Power'], description: 'Perfect hits add a shocking after-burst.', icon: 'electric', effect: 'shock', value: 1, cost: 16 },
        { id: 'sneakers', name: 'FRESH SNEAKERS', slot: 'shoes', rarity: 'Common', tags: ['Speed'], description: 'Move speed +12%.', icon: 'shoe', effect: 'speed', value: .12, cost: 6 },
        { id: 'rocket-heels', name: 'ROCKET HEELS', slot: 'shoes', rarity: 'Epic', tags: ['Speed', 'Fire'], description: 'Dash farther and leave a hot trail.', icon: 'rocket', effect: 'dash', value: .28, cost: 16 },
        { id: 'lucky-headband', name: 'LUCKY HEADBAND', slot: 'charm', rarity: 'Common', tags: ['Control'], description: 'Perfect window +18%.', icon: 'headband', effect: 'perfect', value: .18, cost: 6 },
        { id: 'sweatband', name: 'SWEATBAND OF FURY', slot: 'charm', rarity: 'Common', tags: ['Crowd'], description: 'Hype gain +22%.', icon: 'hype', effect: 'hype', value: .22, cost: 6 },
        { id: 'rally-cap', name: 'RALLY CAP', slot: 'charm', rarity: 'Rare', tags: ['Power', 'Crowd'], description: 'Each return in a rally adds 3% power until the point ends.', icon: 'cap', effect: 'rally', value: .03, cost: 10 },
        { id: 'lucky-penny', name: 'LUCKY PENNY', slot: 'charm', rarity: 'Common', tags: ['Coin'], description: 'Coin rewards +20%.', icon: 'coin', effect: 'coins', value: .20, cost: 6 },
        { id: 'fan-club', name: 'FAN CLUB CARD', slot: 'charm', rarity: 'Epic', tags: ['Crowd', 'Chaos'], description: 'Crowd cheers grant random short buffs.', icon: 'fans', effect: 'crowd', value: 1, cost: 16 },
        { id: 'fuzzy-ball', name: 'FUZZY CLASSIC', slot: 'ball', rarity: 'Common', tags: ['Control'], description: 'A reliable ball with balanced flight.', icon: 'ball', effect: 'control', value: .06, cost: 5 },
        { id: 'fire-ball', name: 'FIRE BALL', slot: 'ball', rarity: 'Rare', tags: ['Fire', 'Power'], description: 'Perfect hits leave burning court marks.', icon: 'fire', effect: 'fire', value: 1, cost: 12 },
        { id: 'ice-ball', name: 'ICE BALL', slot: 'ball', rarity: 'Rare', tags: ['Ice', 'Control'], description: 'Perfect hits briefly slow the rival.', icon: 'ice', effect: 'freeze', value: 1, cost: 12 },
        { id: 'magnet-ball', name: 'MAGNET BALL', slot: 'ball', rarity: 'Epic', tags: ['Chaos', 'Spin'], description: 'Shots curve more aggressively toward your aim.', icon: 'magnet', effect: 'spin', value: .24, cost: 16 },
        { id: 'golden-ball', name: 'GOLDEN BALL', slot: 'ball', rarity: 'Epic', tags: ['Coin', 'Crowd'], description: 'Earn coins every time you return the ball.', icon: 'gold', effect: 'coins', value: .25, cost: 16 },
        { id: 'energy-gel', name: 'ENERGY GEL', slot: 'consumable', rarity: 'Common', tags: ['Speed'], description: 'Restore 45 stamina. One use per match.', icon: 'gel', effect: 'heal', value: 45, cost: 4 },
        { id: 'slowmo', name: 'SLOW-MO SODA', slot: 'consumable', rarity: 'Rare', tags: ['Chaos'], description: 'Slow the rival briefly. One use per match.', icon: 'soda', effect: 'slow', value: 2, cost: 8 },
        { id: 'crowd-wave', name: 'CROWD WAVE', slot: 'consumable', rarity: 'Epic', tags: ['Crowd'], description: 'Instantly fill 35 Hype. One use per match.', icon: 'wave', effect: 'hypeBurst', value: 35, cost: 10 },
        { id: 'cursed-court', name: 'SLIPPERY COURT', slot: 'charm', rarity: 'Cursed', tags: ['Chaos'], description: 'Reward +14 coins. Your footwork becomes slippery.', icon: 'curse', effect: 'curseSlip', value: 1, cost: 0 },
        { id: 'stage-fright', name: 'STAGE FRIGHT', slot: 'charm', rarity: 'Cursed', tags: ['Chaos'], description: 'Reward +18 coins. Hype drains faster when you miss.', icon: 'curse', effect: 'curseHype', value: 1, cost: 0 }
    ];
    MPM.COURTS = [
        { id: 'clay', name: 'SUNSET CLAY CLUB', surface: 'CLAY', base: 0xb85c43, line: 0xffe6bb, accent: 0xffb45f, atmosphere: 0x242244 },
        { id: 'hard', name: 'BLUE NEON ARENA', surface: 'HARD COURT', base: 0x315fae, line: 0xe3faff, accent: 0x52dbe6, atmosphere: 0x1b1b3d },
        { id: 'grass', name: 'GREENHOUSE OPEN', surface: 'GRASS', base: 0x4c914e, line: 0xf5ffd2, accent: 0xc7f36b, atmosphere: 0x19352f },
        { id: 'volcano', name: 'VOLCANIC SHOWCOURT', surface: 'LAVA', base: 0x45314d, line: 0xffd58b, accent: 0xff674e, atmosphere: 0x241732 }
    ];
    MPM.MODIFIERS = ['GOLDEN HOUR', 'WIND GUSTS', 'LOW GRAVITY', 'TRAMPOLINE TILES', 'NIGHT MATCH', 'PINBALL SIDELINES', 'MYSTERY CRATE'];
    MPM.OPPONENTS = [
        { name: 'ACE RIVERA', type: 'BASELINER', reaction: .20, speed: 6.5, aggression: .48, accuracy: .72 },
        { name: 'VIOLET VOLLEY', type: 'SERVE & VOLLEY', reaction: .15, speed: 7.2, aggression: .72, accuracy: .67 },
        { name: 'MOONSHOT MAX', type: 'MOONBALLER', reaction: .25, speed: 5.7, aggression: .30, accuracy: .64 },
        { name: 'BRICKHOUSE', type: 'POWER HITTER', reaction: .19, speed: 5.6, aggression: .70, accuracy: .72 },
        { name: 'MIRAGE', type: 'TRICKSTER', reaction: .12, speed: 6.3, aggression: .55, accuracy: .75 },
        { name: 'THE WALL', type: 'COUNTER-PUNCHER', reaction: .10, speed: 7.1, aggression: .25, accuracy: .84 }
    ];
    class SeededRNG {
        constructor(seed) { this.state = (seed >>> 0) || 0x9e3779b9; }
        next() { let t = this.state += 0x6D2B79F5; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }
        int(max) { return Math.floor(this.next() * max); }
        pick(items) { return items[this.int(items.length)]; }
        fork() { return new SeededRNG(Math.floor(this.next() * 0xffffffff)); }
    }
    MPM.SeededRNG = SeededRNG;
    const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
    const lerp = (a, b, t) => a + (b - a) * t;
    const len = (x, y) => Math.sqrt(x * x + y * y);
    const makeFighter = (side, x, y) => ({ side, x, y, vx: 0, vy: 0, stamina: 100, hype: 0, charge: 0, chargeShot: 'drive', swing: 0, dashCooldown: 0, abilityCooldown: 0, frozen: 0, recovery: 0, streak: 0, facing: side === 'player' ? -1 : 1, animTime: 0, perfects: 0, returns: 0 });
    const scoreEmpty = () => ({ player: 0, rival: 0 });
    function statsForBuild(items, character) {
        const s = { power: character.power, speed: character.speed, control: 1, perfectWindow: 1, staminaRegen: 1, hypeGain: 1, coins: 1, reach: character.reach, spin: 1 };
        const tags = {};
        for (const it of items) {
            for (const t of it.tags)
                tags[t] = (tags[t] || 0) + 1;
            switch (it.effect) {
                case 'power':
                    s.power += it.value;
                    break;
                case 'speed':
                    s.speed += it.value;
                    break;
                case 'control':
                    s.control += it.value;
                    break;
                case 'perfect':
                    s.perfectWindow += it.value;
                    break;
                case 'hype':
                    s.hypeGain += it.value;
                    break;
                case 'coins':
                    s.coins += it.value;
                    break;
                case 'spin':
                    s.spin += it.value;
                    break;
                case 'dash':
                    s.speed += it.value * .35;
                    s.staminaRegen += .05;
                    break;
                case 'rally':
                    s.power += Math.min(.18, it.value * 3);
                    break;
            }
        }
        if ((tags['Power'] || 0) >= 3)
            s.power += .16;
        if ((tags['Speed'] || 0) >= 3)
            s.speed += .14;
        if ((tags['Crowd'] || 0) >= 3)
            s.hypeGain += .25;
        if ((tags['Coin'] || 0) >= 2)
            s.coins += .15;
        return s;
    }
    MPM.statsForBuild = statsForBuild;
    function scoreLabel(points, rival, tiebreak) {
        if (tiebreak)
            return `${points} — ${rival}`;
        if (points >= 3 && rival >= 3) {
            if (points === rival)
                return 'DEUCE';
            return points > rival ? 'AD' : '40';
        }
        return (['0', '15', '30', '40'][Math.min(3, points)] || '40');
    }
    MPM.scoreLabel = scoreLabel;
    class GameEngine {
        constructor(seed = Date.now(), mode = 'tour', characterId = 'rex') {
            this.fixedStep = 1 / 60;
            this.accumulator = 0;
            this.rivalReaction = 0;
            this.rivalServeWait = 0;
            this.playerServerFaults = 0;
            this.servePerfect = false;
            this.currentAim = { x: 0, y: -1 };
            this.inputLast = { moveX: 0, moveY: 0, aimX: 0, aimY: 0 };
            this.rallyPower = 0;
            this.lastShotAt = 0;
            this.pointSerial = 0;
            this.trainingServe = false;
            this.rng = new SeededRNG(seed);
            const playerCharacter = MPM.CHARACTERS.find(c => c.id === characterId) || MPM.CHARACTERS[0];
            const rivalCharacter = MPM.CHARACTERS[1];
            this.state = {
                phase: 'serve', court: MPM.COURTS[0], modifier: 'WIND GUSTS', player: makeFighter('player', 0, 20.2), rival: makeFighter('rival', 0, 3.8),
                ball: { x: 0, y: 20, z: 0.7, vx: 0, vy: 0, vz: 0, spin: 0, lastHitter: 'player', bounces: 0, lastBounceSide: null, trail: [], fire: false, ghost: 0 },
                score: { points: scoreEmpty(), games: scoreEmpty(), sets: scoreEmpty(), tiebreak: false, tb: scoreEmpty(), server: 'player', tieServer: 'player', serviceSide: 0, gamesToWin: 4, fullSet: false },
                run: { seed, lives: 3, coins: 0, trophies: 0, circuit: 0, node: 0, heat: 0, wins: 0, losses: 0, items: [], curses: [], unlocked: ['rex', 'coco', 'titan'], currentOpponent: 'ACE RIVERA', pendingRematch: false, retryCount: 0, route: [], mode, },
                playerCharacter, rivalName: 'ACE RIVERA', rivalArchetype: 'BASELINER', rivalCharacter, mode, particles: [], objects: [], message: 'READY?', messageTimer: 1.2, rallyHits: 0, pointTimer: 0, serveTimer: 0.8, serveTossed: false, serveCharge: 0, hitStop: 0, screenShake: 0, flash: 0, combo: 0, bestCombo: 0, lastQuality: '', lastShot: '', draft: [], toast: '', toastTimer: 0, nodeType: 'MATCH', matchType: mode === 'training' ? 'training' : mode === 'exhibition' ? 'exhibition' : 'regular', matchIndex: 0, setIndex: 0, pointWinner: null, matchResult: null, gameRollId: 0, doubleBall: false, secondBall: null
            };
            this.startMatch(mode === 'training' ? 'training' : mode === 'exhibition' ? 'exhibition' : 'regular');
        }
        get stats() { return statsForBuild(this.state.run.items, this.state.playerCharacter); }
        get stateView() { return this.state; }
        setCharacter(id) { const c = MPM.CHARACTERS.find(x => x.id === id); if (c && this.state.run.unlocked.includes(id)) {
            this.state.playerCharacter = c;
        } }
        setMode(mode) { this.state.mode = mode; this.state.run.mode = mode; this.startMatch(mode === 'training' ? 'training' : mode === 'exhibition' ? 'exhibition' : 'regular'); }
        startMatch(type = 'regular', opponentIndex) {
            const s = this.state;
            s.matchType = type;
            s.matchResult = null;
            s.setIndex = 0;
            s.score = { points: scoreEmpty(), games: scoreEmpty(), sets: scoreEmpty(), tiebreak: false, tb: scoreEmpty(), server: 'player', tieServer: 'player', serviceSide: 0, gamesToWin: (type === 'boss' || type === 'exhibition') ? 6 : 4, fullSet: type === 'boss' || type === 'exhibition' };
            s.player = makeFighter('player', 0, 20.5);
            s.rival = makeFighter('rival', 0, 3.5);
            s.playerCharacter = MPM.CHARACTERS.find(c => c.id === s.playerCharacter.id) || MPM.CHARACTERS[0];
            const op = MPM.OPPONENTS[(opponentIndex ?? (s.run.node + s.run.circuit * 2)) % MPM.OPPONENTS.length];
            s.rivalName = type === 'boss' ? ['COACH CANNONBALL', 'THE UMPIRE', 'ZENITH, ETERNAL CHAMPION'][s.run.circuit % 3] : op.name;
            s.rivalArchetype = type === 'boss' ? 'BOSS: ' + op.type : op.type;
            s.run.currentOpponent = s.rivalName;
            s.rivalCharacter = type === 'boss' ? MPM.CHARACTERS[2] : MPM.CHARACTERS[1];
            s.court = MPM.COURTS[(s.run.circuit + s.run.node) % MPM.COURTS.length];
            this.rollGame();
            this.resetPoint();
            s.phase = 'serve';
            s.message = 'MATCH POINT MAYHEM';
            s.messageTimer = 1.7;
            this.playerServerFaults = 0;
            this.pointSerial = 0;
            this.rivalReaction = 0.2;
        }
        rollGame() {
            const s = this.state;
            s.gameRollId++;
            s.modifier = this.rng.pick(MPM.MODIFIERS);
            s.objects = [];
            s.doubleBall = s.modifier === 'DOUBLE BALL';
            if (this.rng.next() < .42) {
                const kind = this.rng.pick(['bumper', 'crate', 'trampoline']);
                s.objects.push({ kind, x: this.rng.next() * 5.4 - 2.7, y: 7 + this.rng.next() * 9, radius: kind === 'bumper' ? .65 : .75, timer: 1, active: true });
            }
            if (s.run.circuit >= 2 && this.rng.next() < .36)
                s.objects.push({ kind: 'lava', x: this.rng.next() * 5 - 2.5, y: 7 + this.rng.next() * 9, radius: .8, timer: 1, active: true });
            s.message = `GAME ROLL · ${s.modifier}`;
            s.messageTimer = 1.5;
        }
        resetPoint() {
            const s = this.state;
            this.pointSerial++;
            s.player.x = (s.score.serviceSide === 0 ? -1.9 : 1.9);
            s.player.y = 20.5;
            s.player.vx = s.player.vy = 0;
            s.player.charge = 0;
            s.player.swing = 0;
            s.player.dashCooldown = 0;
            s.player.recovery = 0;
            s.rival.x = -s.player.x * .45;
            s.rival.y = 3.5;
            s.rival.vx = s.rival.vy = 0;
            s.rival.swing = 0;
            s.rival.charge = 0;
            s.rival.frozen = 0;
            s.ball = { x: s.score.server === 'player' ? s.player.x : s.rival.x, y: s.score.server === 'player' ? 20.3 : 3.7, z: .65, vx: 0, vy: 0, vz: 0, spin: 0, lastHitter: s.score.server, bounces: 0, lastBounceSide: null, trail: [], fire: s.run.items.some(i => i.effect === 'fire'), ghost: 0 };
            s.serveTossed = false;
            s.serveCharge = 0;
            s.serveTimer = s.score.server === 'rival' ? 0.65 : .0;
            s.rallyHits = 0;
            s.pointWinner = null;
            s.phase = 'serve';
            this.rivalServeWait = .55;
            this.rivalReaction = .18;
            this.rallyPower = 0;
        }
        update(realDt, input) {
            const s = this.state;
            if (s.phase === 'draft' || s.phase === 'matchWon' || s.phase === 'matchLost' || s.phase === 'runOver')
                return;
            const dt = clamp(realDt, 0, .05);
            this.accumulator += dt;
            const frame = input;
            let ticks = 0;
            while (this.accumulator >= this.fixedStep && ticks < 5) {
                this.step(this.fixedStep, frame);
                this.accumulator -= this.fixedStep;
                ticks++;
            }
            this.inputLast = frame;
            s.messageTimer = Math.max(0, s.messageTimer - dt);
            s.toastTimer = Math.max(0, s.toastTimer - dt);
            s.hitStop = Math.max(0, s.hitStop - dt);
            s.screenShake = Math.max(0, s.screenShake - dt * 18);
            s.flash = Math.max(0, s.flash - dt * 2.2);
            for (let i = s.particles.length - 1; i >= 0; i--) {
                const p = s.particles[i];
                p.x += p.vx * dt;
                p.y += p.vy * dt;
                p.z += p.vz * dt;
                p.vz -= 8 * dt;
                p.life -= dt;
                if (p.life <= 0)
                    s.particles.splice(i, 1);
            }
            for (const p of [s.player, s.rival]) {
                p.animTime += dt;
                p.swing = Math.max(0, p.swing - dt);
                p.dashCooldown = Math.max(0, p.dashCooldown - dt);
                p.abilityCooldown = Math.max(0, p.abilityCooldown - dt);
                p.frozen = Math.max(0, p.frozen - dt);
                p.recovery = Math.max(0, p.recovery - dt);
            }
            if (s.phase === 'pointPause') {
                s.pointTimer -= dt;
                if (s.pointTimer <= 0)
                    this.resetPoint();
            }
        }
        step(dt, input) {
            const s = this.state;
            const p = s.player;
            const r = s.rival;
            const stats = this.stats;
            if (input.pausePressed)
                return;
            if (input.aimX || input.aimY) {
                this.currentAim = { x: input.aimX, y: input.aimY };
            }
            if (input.abilityPressed)
                this.useAbility(p);
            if (input.specialPressed)
                this.useHype(p);
            if (s.mode === 'local' && input.second) {
                if (input.second.abilityPressed)
                    this.useAbility(r);
                if (input.second.specialPressed)
                    this.useHype(r);
            }
            this.moveFighter(p, input.moveX, input.moveY, dt, stats, true, input.dashPressed);
            if (s.mode === 'local' && input.second) {
                this.moveFighter(r, input.second.moveX, input.second.moveY, dt, stats, false, input.second.dashPressed);
            }
            else if (s.phase !== 'pointPause') {
                this.updateAI(dt, stats);
            }
            if (s.phase === 'serve')
                this.updateServe(dt, input, stats);
            else if (s.phase === 'rally' || s.phase === 'training') {
                if (input.shotPressed && p.charge <= 0) {
                    p.chargeShot = input.shot || 'drive';
                    p.charge = 0.001;
                }
                if (input.shotHeld && p.charge > 0)
                    p.charge = clamp(p.charge + dt, 0, 1.05);
                if (input.shotReleased && p.charge > 0) {
                    this.attemptHit(p, p.chargeShot, p.charge, input.aimX, input.aimY);
                    p.charge = 0;
                }
                if (s.mode === 'local' && input.second) {
                    const q = input.second;
                    if (q.shotPressed && r.charge <= 0) {
                        r.chargeShot = q.shot || 'drive';
                        r.charge = .001;
                    }
                    if (q.shotHeld && r.charge > 0)
                        r.charge = clamp(r.charge + dt, 0, 1.05);
                    if (q.shotReleased && r.charge > 0) {
                        this.attemptHit(r, r.chargeShot, r.charge, q.aimX, q.aimY);
                        r.charge = 0;
                    }
                }
                this.updateBall(dt);
            }
            const moving = len(p.vx, p.vy);
            p.stamina = clamp(p.stamina + dt * (moving < .1 ? 17 : 9) * stats.staminaRegen, 0, 100);
            if (s.modifier === 'GOLDEN HOUR' && s.messageTimer <= 0 && this.rng.next() < dt * .1)
                this.spawnCoins(1);
        }
        moveFighter(f, mx, my, dt, stats, isHuman, dashPressed) {
            const s = this.state;
            let speed = 6.25 * (isHuman ? stats.speed : (s.rivalArchetype.includes('POWER') ? .87 : 1));
            if (f.frozen > 0) {
                f.vx *= .86;
                f.vy *= .86;
                return;
            }
            if (dashPressed && f.dashCooldown <= 0 && f.stamina >= 18) {
                const mag = len(mx, my) || 1;
                f.vx = (mx / mag) * speed * 2.15;
                f.vy = (my / mag) * speed * 2.15;
                f.dashCooldown = s.playerCharacter.id === 'coco' && isHuman ? .68 : 1.18;
                f.stamina -= 18;
                this.burst(f.x, f.y, 0, isHuman ? 0x6cf4f0 : 0xff93b7, 9);
            }
            else {
                f.vx = mx * speed;
                f.vy = my * speed;
            }
            if (f.dashCooldown < .85 && f.dashCooldown > 0.5) { }
            const minY = f.side === 'player' ? 12.8 : 1.0, maxY = f.side === 'player' ? 23.0 : 11.2;
            const slip = s.run.curses.some(i => i.effect === 'curseSlip') ? 1.2 : 1;
            f.x = clamp(f.x + f.vx * dt, -4.35, 4.35);
            f.y = clamp(f.y + f.vy * dt * slip, minY, maxY);
            f.facing = f.vx === 0 ? f.facing : Math.sign(f.vx);
            f.animTime += dt;
        }
        updateServe(dt, input, stats) {
            const s = this.state;
            if (s.score.server === 'rival') {
                if (s.mode === 'local' && input.second) {
                    const q = input.second;
                    if (q.shotPressed && !s.serveTossed) {
                        s.serveTossed = true;
                        s.serveCharge = .001;
                    }
                    if (s.serveTossed) {
                        s.serveCharge = clamp(s.serveCharge + dt, 0, 1.2);
                        s.ball.z = .8 + Math.sin(Math.min(1, s.serveCharge / .55) * Math.PI * .5) * 2.7;
                        if (q.shotReleased) {
                            this.launchServe('rival', s.serveCharge, q.aimX, q.aimY, Math.abs(s.serveCharge - .55) < .16);
                            s.serveTossed = false;
                        }
                    }
                }
                else {
                    this.rivalServeWait -= dt;
                    if (this.rivalServeWait <= 0) {
                        this.launchServe('rival', .74, 0, 0);
                    }
                }
                return;
            }
            const p = s.player;
            if (input.shotPressed && !s.serveTossed) {
                s.serveTossed = true;
                s.serveCharge = .001;
                p.chargeShot = input.shot || 'drive';
                s.ball.z = .8;
                this.toast('TOSS! RELEASE AT THE APEX');
            }
            if (s.serveTossed) {
                s.serveCharge = clamp(s.serveCharge + dt, 0, 1.2);
                s.ball.z = .8 + Math.sin(Math.min(1, s.serveCharge / .55) * Math.PI * .5) * 2.7;
                if (input.shotHeld && s.serveCharge < 1.05) { }
                if (input.shotReleased) {
                    const perfect = Math.abs(s.serveCharge - .55) < .16;
                    this.launchServe('player', s.serveCharge, input.aimX, input.aimY, perfect);
                    s.serveTossed = false;
                }
            }
            if (p.charge > 0) {
                p.charge = 0;
            }
        }
        launchServe(side, charge, aimX, aimY, forcedPerfect = false) {
            const s = this.state;
            const from = side === 'player' ? s.player : s.rival;
            const targetX = clamp(from.x + (aimX || this.rng.next() * .6 - .3) * 2.6, -3.5, 3.5);
            const targetY = side === 'player' ? (aimY < -.25 ? 2.1 : aimY > .25 ? 8.3 : 5.2) : (aimY > .25 ? 21.4 : aimY < -.25 ? 15.8 : 18.8);
            const flight = 1.0;
            const quality = forcedPerfect || Math.abs(charge - .55) < .16 ? 'PERFECT' : charge > .28 ? 'GOOD' : 'EARLY';
            s.ball.x = from.x;
            s.ball.y = from.y;
            s.ball.z = 1.1;
            s.ball.vx = (targetX - from.x) / flight;
            s.ball.vy = (targetY - from.y) / flight;
            s.ball.vz = 9.2;
            s.ball.spin = 0;
            s.ball.lastHitter = side;
            s.ball.bounces = 0;
            s.ball.lastBounceSide = null;
            s.phase = 'rally';
            s.message = quality === 'PERFECT' ? 'PERFECT SERVE!' : 'SERVE!';
            s.messageTimer = .7;
            if (quality === 'PERFECT') {
                from.hype = clamp(from.hype + 10 * this.stats.hypeGain, 0, 100);
                this.perfectBurst(s.ball.x, s.ball.y, 0);
            }
            if (side === 'rival') {
                s.rival.swing = .3;
            }
            this.rivalReaction = .16;
        }
        attemptHit(f, shot, charge, aimX, aimY) {
            const s = this.state;
            const b = s.ball;
            if (s.phase !== 'rally' && s.phase !== 'training')
                return;
            const groundDist = len(b.x - f.x, b.y - f.y);
            const sameSide = f.side === 'player' ? b.y >= 11.4 : b.y <= 12.6;
            if (!sameSide || b.lastHitter === f.side || groundDist > 3.0 || b.z > 5.0) {
                if (f.side === 'player') {
                    s.message = 'TOO FAR!';
                    s.messageTimer = .35;
                }
                return;
            }
            const idealDist = groundDist;
            const heightError = Math.abs(b.z - 1.1);
            const timing = idealDist * .55 + heightError * .18;
            let quality = timing < .82 * (f.side === 'player' ? this.stats.perfectWindow : 1) ? 'PERFECT' : timing < 1.75 ? 'GOOD' : timing < 2.25 ? 'LATE' : 'RUSHED';
            if (charge < .12)
                quality = 'EARLY';
            const power = 1 + Math.min(charge, .9) * .38;
            const targetX = clamp(f.x + (aimX || 0) * 3.9 + (aimX === 0 ? Math.sign(f.x === 0 ? 1 : f.x) * .45 : 0), -3.8, 3.8);
            let targetY;
            if (f.side === 'player')
                targetY = aimY < -.22 ? 1.5 : aimY > .22 ? 9.5 : 5.5;
            else
                targetY = aimY > .22 ? 22.2 : aimY < -.22 ? 14.5 : 18.5;
            const flight = shot === 'lob' ? 1.42 : shot === 'slice' ? 1.12 : .93;
            const distance = Math.max(3, len(targetX - b.x, targetY - b.y));
            b.vx = (targetX - b.x) / flight;
            b.vy = (targetY - b.y) / flight;
            b.vz = 9.81 * flight * .5 + (shot === 'lob' ? 2.2 : shot === 'slice' ? -1.2 : 0);
            b.spin = (shot === 'slice' ? -1 : shot === 'drive' ? 1 : 0) * this.stats.spin;
            b.lastHitter = f.side;
            b.bounces = 0;
            b.lastBounceSide = null;
            b.fire = s.run.items.some(i => i.effect === 'fire');
            if (f.side === 'player') {
                f.returns++;
                f.streak++;
                f.swing = .28;
                s.rallyHits++;
                s.player.perfects += quality === 'PERFECT' ? 1 : 0;
                s.lastQuality = quality;
                s.lastShot = shot.toUpperCase();
                const gain = (quality === 'PERFECT' ? 19 : quality === 'GOOD' ? 9 : 4) * this.stats.hypeGain;
                f.hype = clamp(f.hype + gain, 0, 100);
                if (this.state.run.items.some(i => i.effect === 'rally'))
                    this.rallyPower = Math.min(.28, this.rallyPower + .03);
                if (quality === 'PERFECT') {
                    s.combo++;
                    s.bestCombo = Math.max(s.combo, s.bestCombo);
                    f.perfects++;
                    this.perfectBurst(b.x, b.y, 0);
                    s.hitStop = .055;
                    s.screenShake = 3.8;
                    s.flash = .12;
                    this.sfx('perfect');
                }
                else {
                    s.combo = 0;
                    this.sfx('hit');
                }
                if (s.run.items.some(i => i.effect === 'shock') && quality === 'PERFECT')
                    s.rival.frozen = 1.0;
                if (s.run.items.some(i => i.effect === 'freeze') && quality === 'PERFECT')
                    s.rival.frozen = .75;
                if (f.side === 'player' && s.playerCharacter.id === 'titan' && quality === 'PERFECT')
                    s.rival.recovery = .18;
                if (s.run.items.some(i => i.effect === 'coins'))
                    s.run.coins += 1;
            }
            else {
                f.swing = .3;
                this.rivalReaction = .12;
            }
            const statPower = this.stats.power * (1 + this.rallyPower);
            b.vx *= power * statPower;
            b.vy *= power * statPower;
            const mod = s.modifier;
            if (mod === 'WIND GUSTS')
                b.vx += Math.sin(s.gameRollId * 3.14 + s.rallyHits) * 1.1;
            if (mod === 'LOW GRAVITY')
                b.vz *= 1.22;
            if (shot === 'lob')
                b.vz *= 1.1;
            s.message = quality === 'PERFECT' ? 'PERFECT!' : quality === 'GOOD' ? 'GOOD HIT' : quality === 'LATE' ? 'LATE!' : quality;
            s.messageTimer = .68;
            if (quality === 'PERFECT')
                this.toast(`${this.state.playerCharacter.hypeName} ENERGY +`);
        }
        updateAI(dt, stats) {
            const s = this.state;
            const r = s.rival;
            const b = s.ball;
            if (s.phase === 'serve' || s.phase === 'pointPause')
                return;
            const rivalSideBall = b.y < 12.7;
            if (rivalSideBall) {
                this.rivalReaction = Math.max(0, this.rivalReaction - dt);
                const predictT = clamp((1.2 - b.z) / Math.max(5, Math.abs(b.vz) + 5), .08, .35);
                const tx = clamp(b.x + b.vx * predictT, -4, 4);
                const ty = clamp(b.y + b.vy * predictT, 1.2, 10.9);
                const style = MPM.OPPONENTS[(s.run.node + s.run.circuit * 2) % MPM.OPPONENTS.length];
                const moveX = clamp((tx - r.x) * 1.5, -1, 1), moveY = clamp((ty - r.y) * 1.5, -1, 1);
                this.moveFighter(r, moveX, moveY, dt, { ...stats, speed: style.speed / 6.25 }, false, false);
                const d = len(b.x - r.x, b.y - r.y);
                if (d < riderReach(r) && rivalSideBall && rivalReachHeight(b.z) && rivalReachHeight(b.z) && this.rivalReaction <= 0) {
                    const chance = style.accuracy + (s.matchType === 'boss' ? .08 : 0);
                    if (this.rng.next() < chance || d < .75) {
                        const targetX = clamp(s.player.x + (this.rng.next() - .5) * 5, -3.7, 3.7);
                        const targetY = 17 + this.rng.next() * 4;
                        const flight = style.type === 'MOONBALLER' ? 1.35 : .95;
                        b.vx = (targetX - b.x) / flight;
                        b.vy = (targetY - b.y) / flight;
                        b.vz = 9.81 * flight * .5 + (style.type === 'MOONBALLER' ? 2 : 0);
                        b.spin = this.rng.next() - .5;
                        b.lastHitter = 'rival';
                        b.bounces = 0;
                        b.lastBounceSide = null;
                        r.swing = .28;
                        r.returns++;
                        this.rivalReaction = style.reaction + .36;
                        s.rallyHits++;
                        s.message = 'RIVAL RETURNS';
                        s.messageTimer = .28;
                        this.sfx('rival');
                    }
                    else {
                        this.rivalReaction = .28;
                    }
                }
            }
            else {
                this.moveFighter(r, clamp(-r.x * .65, -1, 1), clamp((3.5 - r.y) * .8, -1, 1), dt, stats, false, false);
            }
        }
        updateBall(dt) {
            const s = this.state, b = s.ball;
            if (s.phase !== 'rally' && s.phase !== 'training')
                return;
            if (s.hitStop > 0)
                return;
            const oldY = b.y;
            b.x += b.vx * dt;
            b.y += b.vy * dt;
            b.z += b.vz * dt;
            b.vz -= 18 * (s.modifier === 'LOW GRAVITY' ? .58 : 1) * dt;
            b.vx *= Math.pow(.997, dt * 60);
            b.vy *= Math.pow(.999, dt * 60);
            b.spin *= Math.pow(.997, dt * 60);
            b.vx += b.spin * dt * .8;
            b.trail.push({ x: b.x, y: b.y, z: b.z, life: .32 });
            if (b.trail.length > 13)
                b.trail.shift();
            for (const t of b.trail)
                t.life -= dt;
            b.trail = b.trail.filter(t => t.life > 0);
            if ((oldY - 12) * (b.y - 12) <= 0 && oldY !== b.y && b.z < 1.12) {
                this.awardPoint(b.lastHitter === 'player' ? 'rival' : 'player', 'INTO THE NET');
                return;
            }
            if (b.z <= 0) {
                b.z = 0;
                b.vz = Math.abs(b.vz) * .40;
                b.bounces++;
                const side = b.y >= 12 ? 'player' : 'rival';
                if (b.bounces === 1) {
                    b.lastBounceSide = side;
                    const inBounds = Math.abs(b.x) <= 4.05 && b.y >= .7 && b.y <= 23.3;
                    const correctHalf = (b.lastHitter === 'player' && side === 'rival') || (b.lastHitter === 'rival' && side === 'player');
                    if (!inBounds || !correctHalf) {
                        this.awardPoint(b.lastHitter === 'player' ? 'rival' : 'player', 'OUT!');
                        return;
                    }
                    if (s.modifier === 'TRAMPOLINE TILES' || s.objects.some(o => o.kind === 'trampoline' && Math.hypot(o.x - b.x, o.y - b.y) < o.radius)) {
                        b.vz = 9.2;
                        this.burst(b.x, b.y, 0, 0x62efff, 8);
                    }
                    if (s.modifier === 'PINBALL SIDELINES' && Math.abs(b.x) > 3.5) {
                        b.vx *= -1.15;
                        s.run.coins += 2;
                    }
                }
                else if (b.bounces >= 2) {
                    this.awardPoint(b.lastHitter === 'player' ? 'player' : 'rival', 'SECOND BOUNCE');
                    return;
                }
                b.vx *= .78;
                b.vy *= .78;
            }
            if (Math.abs(b.x) > 4.55 || b.y < .1 || b.y > 23.9) {
                this.awardPoint(b.lastHitter === 'player' ? 'rival' : 'player', 'OUT!');
                return;
            }
            for (const o of s.objects) {
                if (!o.active)
                    continue;
                if (o.kind === 'bumper' && Math.hypot(o.x - b.x, o.y - b.y) < o.radius) {
                    b.vx += (b.x - o.x) * 5;
                    b.vy += (b.y - o.y) * 5;
                    o.active = false;
                    s.run.coins += 3;
                    this.burst(b.x, b.y, 0, 0xffcb65, 10);
                }
                if (o.kind === 'crate' && Math.hypot(o.x - b.x, o.y - b.y) < o.radius) {
                    o.active = false;
                    s.run.coins += 5;
                    this.spawnPickup(b.x, b.y);
                }
                if (o.kind === 'lava' && Math.hypot(o.x - b.x, o.y - b.y) < o.radius && o.timer <= 0) {
                    o.timer = 1.1;
                    this.burst(o.x, o.y, 0, 0xff6b48, 12);
                }
            }
            if (s.mode !== 'local' && b.lastHitter === 'player' && b.y < 12.8 && b.z < 4.5) {
                const d = len(b.x - s.rival.x, b.y - s.rival.y);
                if (d < riderReach(s.rival) && s.rival.swing > 0) { }
            }
            if (s.mode !== 'local' && b.lastHitter === 'rival' && b.y > 11.2) {
                const d = len(b.x - s.player.x, b.y - s.player.y);
                if (d < 1.45 && b.z < 4.2 && s.player.charge <= 0) {
                    s.toast = 'IN RANGE — HOLD A SHOT';
                    s.toastTimer = .05;
                }
            }
            for (const o of s.objects)
                o.timer = Math.max(0, o.timer - dt);
            if (s.doubleBall && !s.secondBall) {
                s.secondBall = { ...b, x: b.x + .35, y: b.y, z: b.z + 1, trail: [] };
            }
            if (s.secondBall) {
                const b2 = s.secondBall;
                b2.x += b2.vx * dt;
                b2.y += b2.vy * dt;
                b2.z += b2.vz * dt;
                b2.vz -= 18 * dt;
                if (b2.z <= 0) {
                    b2.z = 0;
                    b2.vz = Math.abs(b2.vz) * .4;
                }
                if (b2.z === 0 && b2.vz < 1.2)
                    s.secondBall = null;
            }
        }
        awardPoint(winner, reason) {
            const s = this.state;
            if (s.phase === 'pointPause' || s.phase === 'matchWon' || s.phase === 'matchLost')
                return;
            s.pointWinner = winner;
            s.message = winner === 'player' ? 'POINT!' : reason;
            s.messageTimer = 1.0;
            s.phase = 'pointPause';
            s.pointTimer = .9;
            s.combo = winner === 'player' ? s.combo : 0;
            if (winner === 'player') {
                s.run.coins += Math.max(1, Math.round(1 * this.stats.coins));
                s.player.hype = clamp(s.player.hype + 6 * this.stats.hypeGain, 0, 100);
                if (s.playerCharacter.id === 'rex')
                    s.player.stamina = clamp(s.player.stamina + 12, 0, 100);
                s.player.streak++;
                s.rival.streak = 0;
            }
            else {
                s.player.hype = Math.max(0, s.player.hype - 8);
                s.player.streak = 0;
                s.rival.streak++;
            }
            if (s.matchType === 'training') {
                s.pointTimer = .2;
                return;
            }
            const sc = s.score;
            if (sc.tiebreak) {
                if (winner === 'player')
                    sc.tb.player++;
                else
                    sc.tb.rival++;
                const a = sc.tb.player, b = sc.tb.rival, total = a + b;
                if ((a >= 7 || b >= 7) && Math.abs(a - b) >= 2) {
                    this.finishGame(a > b ? 'player' : 'rival', true);
                }
                else {
                    const block = total === 0 ? 0 : Math.floor((total + 1) / 2);
                    sc.server = block === 0 || block % 2 === 0 ? sc.tieServer : (sc.tieServer === 'player' ? 'rival' : 'player');
                    s.pointTimer = 1.0;
                }
            }
            else {
                const v = sc.points[winner];
                sc.points[winner] = v + 1;
                const a = sc.points.player, b = sc.points.rival;
                if (a >= 3 && b >= 3) {
                    if (a === b) {
                        sc.points.player = 3;
                        sc.points.rival = 3;
                    }
                    else if (Math.abs(a - b) >= 2) {
                        this.finishGame(a > b ? 'player' : 'rival', false);
                    }
                }
                else if (a >= 4)
                    this.finishGame('player', false);
                else if (b >= 4)
                    this.finishGame('rival', false);
            }
            sc.serviceSide = 1 - sc.serviceSide;
        }
        finishGame(winner, fromTiebreak) {
            const s = this.state, sc = s.score;
            s.phase = 'pointPause';
            s.pointTimer = 1.35;
            if (winner === 'player')
                sc.games.player++;
            else
                sc.games.rival++;
            sc.points = scoreEmpty();
            sc.tb = scoreEmpty();
            sc.tiebreak = false;
            const target = sc.gamesToWin;
            const gp = sc.games.player, gr = sc.games.rival;
            if (fromTiebreak) {
                this.finishSet(winner, true);
                return;
            }
            const setWon = (gp >= target || gr >= target) && Math.abs(gp - gr) >= 2;
            if (setWon) {
                this.finishSet(gp > gr ? 'player' : 'rival', false);
                return;
            }
            const tieAt = sc.fullSet ? target : target - 1;
            if (gp === tieAt && gr === tieAt) {
                sc.tiebreak = true;
                s.message = 'TIEBREAK!';
                s.messageTimer = 1.4;
            }
            else {
                s.message = winner === 'player' ? 'GAME!' : 'GAME TO RIVAL';
                s.messageTimer = 1.0;
            }
            sc.server = sc.server === 'player' ? 'rival' : 'player';
            if (sc.tiebreak)
                sc.tieServer = sc.server;
            this.rollGame();
        }
        finishSet(winner, afterTiebreak = false) {
            const s = this.state, sc = s.score;
            if (winner === 'player')
                sc.sets.player++;
            else
                sc.sets.rival++;
            const previousServer = afterTiebreak ? sc.tieServer : sc.server;
            const nextServer = previousServer === 'player' ? 'rival' : 'player';
            s.setIndex++;
            sc.games = scoreEmpty();
            sc.points = scoreEmpty();
            sc.tb = scoreEmpty();
            sc.tiebreak = false;
            sc.gamesToWin = sc.fullSet ? 6 : 4;
            sc.server = nextServer;
            sc.tieServer = nextServer;
            if (sc.sets.player >= 2 || sc.sets.rival >= 2) {
                this.finishMatch(sc.sets.player > sc.sets.rival ? 'player' : 'rival');
                return;
            }
            s.message = winner === 'player' ? 'SET WON!' : 'SET LOST';
            s.messageTimer = 1.5;
            this.rollGame();
        }
        finishMatch(winner) {
            const s = this.state;
            s.matchResult = winner;
            s.phase = winner === 'player' ? 'matchWon' : 'matchLost';
            if (winner === 'player') {
                s.message = 'MATCH WON!';
                if (s.mode === 'tour') {
                    s.run.wins++;
                    s.run.coins += s.matchType === 'boss' ? 45 : s.matchType === 'elite' ? 26 : 18;
                    this.generateDraft();
                }
                else {
                    s.phase = 'matchWon';
                }
                this.sfx('win');
            }
            else {
                s.message = 'MATCH LOST';
                this.sfx('loss');
                if (s.mode === 'tour') {
                    s.run.lives--;
                    s.run.losses++;
                    s.run.pendingRematch = true;
                    s.run.retryCount = 0;
                    if (s.run.lives <= 0)
                        s.phase = 'runOver';
                }
            }
            s.messageTimer = 99;
        }
        generateDraft() {
            const pool = MPM.ITEMS.filter(i => !this.state.run.items.some(owned => owned.id === i.id) && i.slot !== 'consumable' && i.rarity !== 'Cursed');
            const draft = [];
            while (draft.length < 3) {
                const item = this.rng.pick(pool.length ? pool : MPM.ITEMS.filter(i => i.rarity !== 'Cursed'));
                if (!draft.some(x => x.id === item.id))
                    draft.push(item);
            }
            this.state.draft = draft;
            this.state.phase = 'draft';
        }
        chooseDraft(id) { const s = this.state; const item = s.draft.find(i => i.id === id); if (!item)
            return; s.run.items.push(item); s.run.coins += 4; s.toast = `${item.name} EQUIPPED`; s.toastTimer = 2; s.run.node++; s.run.pendingRematch = false; s.run.retryCount = 0; s.phase = 'serve'; this.startNextNode(); }
        startNextNode() { const s = this.state; if (s.run.node > 5) {
            s.run.node = 0;
            s.run.circuit++;
            if (s.run.circuit >= 3) {
                s.phase = 'matchWon';
                s.message = 'TOUR CHAMPION!';
                return;
            }
        } const boss = s.run.node === 5; s.matchType = boss ? 'boss' : s.run.node === 3 ? 'elite' : 'regular'; if (boss) {
            s.run.heat++;
            this.startMatch('boss');
        }
        else
            this.startMatch(s.matchType === 'elite' ? 'elite' : 'regular'); }
        retryMatch() { const s = this.state; if (s.phase !== 'matchLost' && s.phase !== 'runOver')
            return; if (s.run.retryCount > 0 && s.run.lives <= 0) {
            s.phase = 'runOver';
            return;
        } s.run.retryCount++; if (s.run.retryCount > 1)
            s.run.lives--; if (s.run.lives <= 0) {
            s.phase = 'runOver';
            return;
        } this.startMatch(s.matchType); s.message = 'REMATCH!'; s.messageTimer = 1.2; }
        continueAfterLoss() { const s = this.state; if (s.phase !== 'matchLost')
            return; s.run.pendingRematch = false; s.run.node++; s.run.coins = Math.max(0, s.run.coins - 5); s.toast = 'TOUR CONTINUES · 5 COINS LOST'; s.toastTimer = 2; this.startNextNode(); }
        buyItem(id) { const s = this.state; const it = MPM.ITEMS.find(i => i.id === id); if (!it || s.run.coins < it.cost || s.run.items.some(i => i.id === id))
            return false; s.run.coins -= it.cost; s.run.items.push(it); return true; }
        useAbility(f = this.state.player) {
            const s = this.state;
            if (f.abilityCooldown > 0)
                return;
            const id = f.side === 'player' ? s.playerCharacter.id : s.rivalCharacter.id;
            if (id === 'rex') {
                f.stamina = clamp(f.stamina + 35, 0, 100);
                this.toast('QUICK RESET');
            }
            else if (id === 'coco') {
                f.dashCooldown = 0;
                f.vx *= 1.8;
                f.vy *= 1.8;
                f.stamina = clamp(f.stamina - 8, 0, 100);
                this.burst(f.x, f.y, 0, 0xff6db3, 12);
                this.toast('AFTERIMAGE');
            }
            else if (id === 'titan') {
                f.recovery = 1.4;
                f.stamina = clamp(f.stamina + 12, 0, 100);
                this.toast('IRON STANCE');
            }
            else if (id === 'mimi') {
                f.recovery = .4;
                this.state.ball.spin *= 2;
                this.toast('FAKE OUT');
            }
            else if (id === 'professor') {
                f.recovery = 1;
                this.toast('CLOSE THE NET');
            }
            else {
                f.hype = clamp(f.hype + 18, 0, 100);
                f.stamina = clamp(f.stamina - 8, 0, 100);
                this.toast('DOUBLE OR NOTHING');
            }
            f.abilityCooldown = 7.0;
        }
        useHype(f = this.state.player) {
            if (f.hype < 100)
                return;
            const s = this.state;
            f.hype = 0;
            const id = f.side === 'player' ? s.playerCharacter.id : s.rivalCharacter.id;
            const b = s.ball;
            if (f.side === 'player') {
                const targetX = clamp(b.x + (this.currentAim.x || 0) * 3, -3.7, 3.7), targetY = 5.0;
                const flight = .65;
                b.x = clamp(f.x, -3.8, 3.8);
                b.y = f.y;
                b.z = 1.1;
                b.vx = (targetX - b.x) / flight;
                b.vy = (targetY - b.y) / flight;
                b.vz = 8.4;
                b.spin = id === 'mimi' ? 2.8 : 0;
                b.lastHitter = 'player';
                b.bounces = 0;
                b.fire = id === 'titan' || s.run.items.some(i => i.effect === 'fire');
                s.phase = 'rally';
                s.message = s.playerCharacter.hypeName + '!!';
                s.messageTimer = 1.6;
                s.flash = .34;
                s.screenShake = 8;
                this.perfectBurst(b.x, b.y, 0);
                this.sfx('special');
                if (id === 'coco') {
                    f.x = clamp(b.x + this.currentAim.x * 1.2, -4, 4);
                    f.y = clamp(b.y + 2, 13, 23);
                }
                if (id === 'titan')
                    s.rival.frozen = 1.6;
                if (id === 'professor')
                    f.recovery = 2;
                if (id === 'lucky') {
                    s.run.coins += 8;
                    this.spawnPickup(b.x, b.y);
                }
            }
            else if (s.mode === 'local') {
                const targetX = clamp(b.x + (f.vx < 0 ? -2.4 : 2.4), -3.7, 3.7), targetY = 19.5, flight = .68;
                b.x = f.x;
                b.y = f.y;
                b.z = 1.1;
                b.vx = (targetX - b.x) / flight;
                b.vy = (targetY - b.y) / flight;
                b.vz = 8.4;
                b.lastHitter = 'rival';
                b.bounces = 0;
                b.fire = id === 'titan';
                s.phase = 'rally';
                s.message = s.rivalCharacter.hypeName + '!!';
                s.messageTimer = 1.4;
                s.flash = .28;
                s.screenShake = 7;
                this.perfectBurst(b.x, b.y, 0);
                if (id === 'titan')
                    s.player.frozen = 1.2;
            }
        }
        spawnPickup(x, y) { const opts = ['power', 'speed', 'hype', 'freeze']; const pick = this.rng.pick(opts); if (pick === 'power')
            this.state.run.items.push({ ...MPM.ITEMS[1], id: 'temp-power-' + this.pointSerial }); if (pick === 'speed')
            this.state.player.stamina = 100; if (pick === 'hype')
            this.state.player.hype = clamp(this.state.player.hype + 20, 0, 100); if (pick === 'freeze')
            this.state.rival.frozen = 1.1; this.burst(x, y, 0, 0xf8e36f, 13); }
        spawnCoins(n) { this.state.run.coins += n; }
        toast(text) { this.state.toast = text; this.state.toastTimer = 1.2; }
        burst(x, y, z, color, count) { for (let i = 0; i < count; i++) {
            const a = this.rng.next() * Math.PI * 2;
            const sp = 1.2 + this.rng.next() * 4;
            this.state.particles.push({ x, y, z, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, vz: 1 + this.rng.next() * 5, life: .32 + this.rng.next() * .3, maxLife: .62, color, size: 1 + this.rng.next() * 3, kind: this.rng.next() < .2 ? 'star' : 'spark' });
        } }
        perfectBurst(x, y, z) { this.burst(x, y, z, 0xffe17a, 20); this.burst(x, y, z, 0x72f3eb, 8); }
        sfx(kind) { if (typeof window !== 'undefined')
            window.dispatchEvent(new CustomEvent('mpm:sfx', { detail: kind })); }
    }
    MPM.GameEngine = GameEngine;
    function riderReach(f) { return f.side === 'player' ? 2.1 : 2.1; }
    function rivalReachHeight(z) { return z < 4.5; }
})(MPM || (MPM = {}));
