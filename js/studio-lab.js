/**
 * FMAN720 / ALGO LOG — Multi-Domain Interactive Studio Lab
 *
 * 6 interactive Canvas simulations sharing the Daylight Paper & Midnight Desk palette:
 *   1. dijkstra  — Weighted shortest path (click nodes to change start/end)
 *   2. bfs       — Unweighted breadth-first search
 *   3. quicksort — Live QuickSort partitioning (click canvas to shuffle)
 *   4. life      — Conway's Game of Life (click / drag to paint live cells)
 *   5. system    — Backend request flow & Chaos Engineering (click nodes to toggle fault)
 *   6. orbit     — Gravitational orbital mechanics (click anywhere to launch a satellite)
 */
(function () {
  'use strict';

  var activeCleanup = null;

  function isDark() {
    return document.documentElement.getAttribute('data-studio-theme') === 'dark';
  }

  function reducedMotion() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function palette() {
    if (isDark()) {
      return {
        grid: 'rgba(237, 233, 223, 0.05)',
        edge: 'rgba(237, 233, 223, 0.14)',
        muted: 'rgba(237, 233, 223, 0.45)',
        ink: '#ede9df',
        surface: '#24211d',
        stroke: 'rgba(237, 233, 223, 0.34)',
        accent: '#e07a5f',
        accentGlow: 'rgba(224, 122, 95, 0.34)',
        sage: '#7eb08e',
        sageGlow: 'rgba(126, 176, 142, 0.25)',
        amber: '#e0b36a',
        plum: '#b799c7',
        danger: '#e05f5f',
        inverse: '#161513',
      };
    }
    return {
      grid: 'rgba(36, 35, 31, 0.055)',
      edge: 'rgba(36, 35, 31, 0.14)',
      muted: 'rgba(105, 104, 95, 0.85)',
      ink: '#24231f',
      surface: '#faf9f5',
      stroke: 'rgba(36, 35, 31, 0.3)',
      accent: '#b85035',
      accentGlow: 'rgba(184, 80, 53, 0.22)',
      sage: '#466b52',
      sageGlow: 'rgba(70, 107, 82, 0.22)',
      amber: '#c48a2c',
      plum: '#6c5378',
      danger: '#c43e3e',
      inverse: '#faf9f5',
    };
  }

  function drawDotGrid(ctx, w, h, color) {
    ctx.fillStyle = color;
    var step = 22;
    for (var gx = step; gx < w; gx += step) {
      for (var gy = step; gy < h; gy += step) {
        ctx.fillRect(gx, gy, 1.2, 1.2);
      }
    }
  }

  /* ========================================================================
   * 1 & 2. Graph Shortest Path (Dijkstra / BFS)
   * ======================================================================== */
  function createGraphSim(kind) {
    var nodes = [];
    var edges = [];
    var startIdx = 0;
    var endIdx = 9;
    var hoverIdx = -1;
    var exploredOrder = [];
    var pathNodes = [];
    var pathCost = 0;
    var animStep = 0;
    var pulseT = 0;

    function solve() {
      var n = nodes.length;
      var adj = Array.from({ length: n }, function () { return []; });
      edges.forEach(function (e) {
        adj[e.u].push({ to: e.v, w: kind === 'bfs' ? 1 : e.w });
        adj[e.v].push({ to: e.u, w: kind === 'bfs' ? 1 : e.w });
      });
      var dist = new Array(n).fill(Infinity);
      var prev = new Array(n).fill(-1);
      var vis = new Array(n).fill(false);
      exploredOrder = [];
      dist[startIdx] = 0;

      if (kind === 'bfs') {
        var q = [startIdx];
        vis[startIdx] = true;
        while (q.length) {
          var u = q.shift();
          exploredOrder.push(u);
          if (u === endIdx) break;
          adj[u].forEach(function (ed) {
            if (!vis[ed.to]) {
              vis[ed.to] = true;
              dist[ed.to] = dist[u] + 1;
              prev[ed.to] = u;
              q.push(ed.to);
            }
          });
        }
      } else {
        for (var it = 0; it < n; it++) {
          var best = -1;
          for (var i = 0; i < n; i++) {
            if (!vis[i] && (best === -1 || dist[i] < dist[best])) best = i;
          }
          if (best === -1 || dist[best] === Infinity) break;
          vis[best] = true;
          exploredOrder.push(best);
          if (best === endIdx) break;
          adj[best].forEach(function (ed) {
            if (!vis[ed.to] && dist[best] + ed.w < dist[ed.to]) {
              dist[ed.to] = dist[best] + ed.w;
              prev[ed.to] = best;
            }
          });
        }
      }

      pathNodes = [];
      if (dist[endIdx] < Infinity) {
        var cur = endIdx;
        while (cur !== -1) { pathNodes.push(cur); cur = prev[cur]; }
        pathNodes.reverse();
        pathCost = dist[endIdx];
      } else {
        pathCost = 0;
      }
      animStep = reducedMotion() ? exploredOrder.length + pathNodes.length : 0;
      pulseT = 0;
    }

    function reset() {
      var cols = [
        { x: 0.10, ys: [0.34, 0.70] },
        { x: 0.36, ys: [0.20, 0.52, 0.82] },
        { x: 0.64, ys: [0.22, 0.54, 0.82] },
        { x: 0.90, ys: [0.34, 0.70] },
      ];
      nodes = [];
      var idx = 0;
      cols.forEach(function (col) {
        col.ys.forEach(function (y) {
          nodes.push({
            id: idx++,
            nx: Math.min(0.92, Math.max(0.08, col.x + (Math.random() - 0.5) * 0.06)),
            ny: Math.min(0.86, Math.max(0.14, y + (Math.random() - 0.5) * 0.08)),
          });
        });
      });
      var pairs = [
        [0, 1], [0, 2], [0, 3], [1, 3], [1, 4],
        [2, 3], [3, 4],
        [2, 5], [2, 6], [3, 5], [3, 6], [3, 7], [4, 6], [4, 7],
        [5, 6], [6, 7],
        [5, 8], [6, 8], [6, 9], [7, 9], [8, 9],
      ];
      edges = [];
      pairs.forEach(function (pr) {
        if (Math.random() < 0.85 || pr[0] === 0 || pr[1] === 9) {
          edges.push({ u: pr[0], v: pr[1], w: 1 + Math.floor(Math.random() * 9) });
        }
      });
      startIdx = 0;
      endIdx = nodes.length - 1;
      solve();
    }

    function pos(nd, w, h) { return { x: nd.nx * w, y: nd.ny * h }; }

    function isPathEdge(u, v) {
      for (var i = 0; i < pathNodes.length - 1; i++) {
        if ((pathNodes[i] === u && pathNodes[i + 1] === v) || (pathNodes[i] === v && pathNodes[i + 1] === u)) return i;
      }
      return -1;
    }

    reset();

    return {
      title: kind === 'bfs' ? 'LAB · BFS TRAVERSAL' : 'LAB · DIJKSTRA',
      badge: kind === 'bfs' ? 'O(V + E)' : 'O((V+E) log V)',
      reset: reset,
      readout: function () {
        if (!pathNodes.length) return '不可达 · 点击 ↻ 重新生成';
        var metric = kind === 'bfs' ? (pathCost + ' 步') : ('权重 ' + pathCost);
        return '点击节点切换起终点 · ' + pathNodes.join(' → ') + ' (' + metric + ')';
      },
      onMove: function (x, y, w, h) {
        hoverIdx = -1;
        for (var i = 0; i < nodes.length; i++) {
          var p = pos(nodes[i], w, h);
          if ((x - p.x) * (x - p.x) + (y - p.y) * (y - p.y) <= 400) { hoverIdx = i; break; }
        }
        return hoverIdx !== -1 ? 'pointer' : 'default';
      },
      onDown: function (x, y, w, h) {
        for (var i = 0; i < nodes.length; i++) {
          var p = pos(nodes[i], w, h);
          if ((x - p.x) * (x - p.x) + (y - p.y) * (y - p.y) <= 400) {
            if (i === endIdx) return;
            if (i === startIdx) { var t = startIdx; startIdx = endIdx; endIdx = t; }
            else { startIdx = endIdx; endIdx = i; }
            solve();
            return;
          }
        }
      },
      draw: function (ctx, w, h, dt) {
        var p = palette();
        drawDotGrid(ctx, w, h, p.grid);
        if (!reducedMotion()) {
          if (animStep < exploredOrder.length + pathNodes.length) animStep += dt * 7.5;
          else pulseT = (pulseT + dt * 0.42) % 1;
        }
        var exploredSet = new Set(exploredOrder.slice(0, Math.floor(animStep)));
        var revealed = Math.max(0, Math.floor(animStep - exploredOrder.length));

        edges.forEach(function (e) {
          var a = pos(nodes[e.u], w, h);
          var b = pos(nodes[e.v], w, h);
          var seg = isPathEdge(e.u, e.v);
          var onPath = seg !== -1 && seg < revealed;
          var both = exploredSet.has(e.u) && exploredSet.has(e.v);
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          if (onPath) {
            ctx.strokeStyle = p.accentGlow;
            ctx.lineWidth = 7;
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = p.accent;
            ctx.lineWidth = 2.4;
            ctx.stroke();
          } else {
            ctx.strokeStyle = both ? p.sage : p.edge;
            ctx.lineWidth = both ? 1.5 : 1.1;
            ctx.stroke();
          }
          if (kind === 'dijkstra') {
            ctx.font = '10px "Cascadia Mono", Consolas, monospace';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = onPath ? p.accent : p.muted;
            ctx.fillText(String(e.w), (a.x + b.x) / 2, (a.y + b.y) / 2 - 6);
          }
        });

        if (!reducedMotion() && pathNodes.length > 1 && revealed >= pathNodes.length - 1) {
          var tot = pathNodes.length - 1;
          var sc = pulseT * tot;
          var idx = Math.min(tot - 1, Math.floor(sc));
          var lt = sc - idx;
          var pa = pos(nodes[pathNodes[idx]], w, h);
          var pb = pos(nodes[pathNodes[idx + 1]], w, h);
          var px = pa.x + (pb.x - pa.x) * lt;
          var py = pa.y + (pb.y - pa.y) * lt;
          ctx.beginPath(); ctx.arc(px, py, 6.5, 0, Math.PI * 2); ctx.fillStyle = p.accentGlow; ctx.fill();
          ctx.beginPath(); ctx.arc(px, py, 3.2, 0, Math.PI * 2); ctx.fillStyle = p.accent; ctx.fill();
        }

        nodes.forEach(function (nd) {
          var pt = pos(nd, w, h);
          var isS = nd.id === startIdx;
          var isE = nd.id === endIdx;
          var isH = nd.id === hoverIdx;
          var onP = pathNodes.indexOf(nd.id) !== -1 && revealed > 0;
          var isEx = exploredSet.has(nd.id);
          var r = (isS || isE) ? 14 : (isH ? 13.5 : 11.5);
          if (isS || isE || isH) {
            ctx.beginPath(); ctx.arc(pt.x, pt.y, r + 4.5, 0, Math.PI * 2);
            ctx.fillStyle = isS ? p.sageGlow : p.accentGlow; ctx.fill();
          }
          ctx.beginPath(); ctx.arc(pt.x, pt.y, r, 0, Math.PI * 2);
          ctx.fillStyle = isS ? p.sage : (isE ? p.accent : p.surface); ctx.fill();
          ctx.lineWidth = (onP || isH) ? 2 : 1.3;
          ctx.strokeStyle = isS ? p.sage : (isE || onP ? p.accent : (isEx ? p.sage : p.stroke));
          ctx.stroke();
          ctx.font = '600 10.5px "Cascadia Mono", Consolas, monospace';
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillStyle = (isS || isE) ? p.inverse : p.ink;
          ctx.fillText(String(nd.id), pt.x, pt.y + 0.5);
        });
      },
    };
  }

  /* ========================================================================
   * 3. QuickSort Visualizer
   * ======================================================================== */
  function createQuickSortSim() {
    var N = 26;
    var arr = [];
    var frames = [];
    var frameIdx = 0;
    var timer = 0;
    var donePause = 0;

    function recordQuickSort(initial) {
      var a = initial.slice();
      var sorted = new Set();
      var cmp = 0;
      var swaps = 0;
      var out = [{ a: a.slice(), pivot: -1, i: -1, j: -1, sorted: new Set(), cmp: 0, swaps: 0 }];

      function qs(l, r) {
        if (l > r) return;
        if (l === r) {
          sorted.add(l);
          out.push({ a: a.slice(), pivot: -1, i: -1, j: -1, sorted: new Set(sorted), cmp: cmp, swaps: swaps });
          return;
        }
        var pivotVal = a[r];
        var i = l;
        for (var j = l; j < r; j++) {
          cmp++;
          out.push({ a: a.slice(), pivot: r, i: i, j: j, sorted: new Set(sorted), cmp: cmp, swaps: swaps });
          if (a[j] < pivotVal) {
            if (i !== j) {
              var tmp = a[i]; a[i] = a[j]; a[j] = tmp; swaps++;
              out.push({ a: a.slice(), pivot: r, i: i, j: j, sorted: new Set(sorted), cmp: cmp, swaps: swaps });
            }
            i++;
          }
        }
        if (i !== r) {
          var t = a[i]; a[i] = a[r]; a[r] = t; swaps++;
        }
        sorted.add(i);
        out.push({ a: a.slice(), pivot: i, i: -1, j: -1, sorted: new Set(sorted), cmp: cmp, swaps: swaps });
        qs(l, i - 1);
        qs(i + 1, r);
      }
      qs(0, a.length - 1);
      for (var k = 0; k < a.length; k++) sorted.add(k);
      out.push({ a: a.slice(), pivot: -1, i: -1, j: -1, sorted: new Set(sorted), cmp: cmp, swaps: swaps });
      return out;
    }

    function reset() {
      arr = [];
      for (var i = 1; i <= N; i++) arr.push(i);
      for (var j = arr.length - 1; j > 0; j--) {
        var r = Math.floor(Math.random() * (j + 1));
        var t = arr[j]; arr[j] = arr[r]; arr[r] = t;
      }
      frames = recordQuickSort(arr);
      frameIdx = reducedMotion() ? frames.length - 1 : 0;
      timer = 0;
      donePause = 0;
    }

    reset();

    return {
      title: 'LAB · QUICKSORT PARTITION',
      badge: 'O(n log n)',
      reset: reset,
      readout: function () {
        var f = frames[Math.min(frameIdx, frames.length - 1)];
        var state = frameIdx >= frames.length - 1 ? '已排序完成' : '划分中';
        return '点击画布重新打乱 · ' + state + ' · CMP ' + f.cmp + ' · SWAP ' + f.swaps;
      },
      onMove: function () { return 'pointer'; },
      onDown: function () { reset(); },
      draw: function (ctx, w, h, dt) {
        var p = palette();
        drawDotGrid(ctx, w, h, p.grid);
        if (!reducedMotion()) {
          if (frameIdx < frames.length - 1) {
            timer += dt;
            while (timer >= 0.045 && frameIdx < frames.length - 1) {
              timer -= 0.045;
              frameIdx++;
            }
          } else {
            donePause += dt;
            if (donePause >= 2.6) reset();
          }
        }
        var f = frames[Math.min(frameIdx, frames.length - 1)];
        var padX = 24;
        var padBottom = 26;
        var padTop = 24;
        var availW = w - padX * 2;
        var availH = h - padBottom - padTop;
        var gap = 4;
        var barW = Math.max(4, (availW - gap * (N - 1)) / N);

        for (var k = 0; k < f.a.length; k++) {
          var bh = (f.a[k] / N) * availH;
          var bx = padX + k * (barW + gap);
          var by = h - padBottom - bh;

          var fill = p.edge;
          if (k === f.pivot) fill = p.accent;
          else if (k === f.i || k === f.j) fill = p.amber;
          else if (f.sorted.has(k)) fill = p.sage;

          ctx.fillStyle = fill;
          ctx.beginPath();
          if (ctx.roundRect) ctx.roundRect(bx, by, barW, bh, [3, 3, 0, 0]);
          else ctx.rect(bx, by, barW, bh);
          ctx.fill();

          if (k === f.pivot) {
            ctx.fillStyle = p.accent;
            ctx.beginPath();
            ctx.arc(bx + barW / 2, h - 12, 3, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      },
    };
  }

  /* ========================================================================
   * 4. Conway's Game of Life (Cellular Automata)
   * ======================================================================== */
  function createLifeSim() {
    var cols = 30;
    var rows = 16;
    var grid = [];
    var age = [];
    var gen = 0;
    var alive = 0;
    var timer = 0;
    var painting = false;

    function empty() {
      grid = Array.from({ length: rows }, function () { return new Array(cols).fill(0); });
      age = Array.from({ length: rows }, function () { return new Array(cols).fill(0); });
    }

    function stamp(pattern, ox, oy) {
      pattern.forEach(function (pt) {
        var r = (oy + pt[0] + rows) % rows;
        var c = (ox + pt[1] + cols) % cols;
        grid[r][c] = 1;
        age[r][c] = 1;
      });
    }

    function recount() {
      var n = 0;
      for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) if (grid[r][c]) n++;
      alive = n;
    }

    function reset() {
      empty();
      gen = 0;
      timer = 0;
      // Glider + R-pentomino + Lightweight spaceship for rich emergent motion
      stamp([[0,1],[1,2],[2,0],[2,1],[2,2]], 3, 2);
      stamp([[0,1],[0,2],[1,0],[1,1],[2,1]], 13, 6);
      stamp([[0,1],[0,4],[1,0],[2,0],[2,4],[3,0],[3,1],[3,2],[3,3]], 21, 9);
      recount();
    }

    function step() {
      var next = Array.from({ length: rows }, function () { return new Array(cols).fill(0); });
      var nextAge = Array.from({ length: rows }, function () { return new Array(cols).fill(0); });
      var count = 0;
      for (var r = 0; r < rows; r++) {
        for (var c = 0; c < cols; c++) {
          var nb = 0;
          for (var dr = -1; dr <= 1; dr++) {
            for (var dc = -1; dc <= 1; dc++) {
              if (!dr && !dc) continue;
              nb += grid[(r + dr + rows) % rows][(c + dc + cols) % cols];
            }
          }
          if (grid[r][c]) {
            if (nb === 2 || nb === 3) { next[r][c] = 1; nextAge[r][c] = Math.min(8, age[r][c] + 1); count++; }
          } else if (nb === 3) {
            next[r][c] = 1; nextAge[r][c] = 1; count++;
          }
        }
      }
      grid = next;
      age = nextAge;
      gen++;
      alive = count;
      if (alive === 0) reset();
    }

    function paintAt(x, y, w, h) {
      var pad = 16;
      var cw = (w - pad * 2) / cols;
      var ch = (h - pad * 2) / rows;
      var c = Math.floor((x - pad) / cw);
      var r = Math.floor((y - pad) / ch);
      if (r >= 0 && r < rows && c >= 0 && c < cols) {
        grid[r][c] = 1;
        age[r][c] = 1;
        recount();
      }
    }

    reset();

    return {
      title: 'LAB · GAME OF LIFE',
      badge: 'CELLULAR AUTOMATA',
      reset: reset,
      readout: function () {
        return '点击或拖动绘制活细胞 · GEN ' + gen + ' · ALIVE ' + alive;
      },
      onMove: function (x, y, w, h) {
        if (painting) paintAt(x, y, w, h);
        return 'crosshair';
      },
      onDown: function (x, y, w, h) {
        painting = true;
        paintAt(x, y, w, h);
      },
      onUp: function () { painting = false; },
      draw: function (ctx, w, h, dt) {
        var p = palette();
        if (!reducedMotion()) {
          timer += dt;
          if (timer >= 0.16) { timer = 0; step(); }
        }
        var pad = 16;
        var cw = (w - pad * 2) / cols;
        var ch = (h - pad * 2) / rows;
        var gap = 2;

        for (var r = 0; r < rows; r++) {
          for (var c = 0; c < cols; c++) {
            var x = pad + c * cw + gap / 2;
            var y = pad + r * ch + gap / 2;
            var rw = Math.max(2, cw - gap);
            var rh = Math.max(2, ch - gap);
            if (grid[r][c]) {
              ctx.fillStyle = age[r][c] <= 2 ? p.accent : (age[r][c] <= 4 ? p.sage : p.ink);
              ctx.beginPath();
              if (ctx.roundRect) ctx.roundRect(x, y, rw, rh, 2.5);
              else ctx.rect(x, y, rw, rh);
              ctx.fill();
            } else {
              ctx.fillStyle = p.grid;
              ctx.fillRect(x, y, rw, rh);
            }
          }
        }
      },
    };
  }

  /* ========================================================================
   * 5. Backend Architecture & Chaos Engineering Flow
   * ======================================================================== */
  function createSystemSim() {
    var comps = [];
    var packets = [];
    var spawnTimer = 0;
    var hoverIdx = -1;

    function reset() {
      comps = [
        { id: 'client', label: 'Client', sub: 'Browser', nx: 0.12, ny: 0.50, alive: true, toggleable: false },
        { id: 'gw', label: 'Gateway', sub: 'Nginx / API', nx: 0.35, ny: 0.50, alive: true, toggleable: false },
        { id: 'redis', label: 'Redis', sub: 'Cache', nx: 0.62, ny: 0.24, alive: true, toggleable: true },
        { id: 'app', label: 'SpringBoot', sub: 'Service', nx: 0.62, ny: 0.76, alive: true, toggleable: true },
        { id: 'db', label: 'MySQL', sub: 'Primary DB', nx: 0.87, ny: 0.50, alive: true, toggleable: true },
      ];
      packets = [];
      spawnTimer = 0;
    }

    function spawnPacket() {
      var redisUp = comps[2].alive;
      var appUp = comps[3].alive;
      var dbUp = comps[4].alive;
      var isHit = redisUp && Math.random() < 0.62;
      var route;
      var colorKind;
      if (isHit) {
        route = [0, 1, 2, 1, 0];
        colorKind = 'sage';
      } else if (appUp && dbUp) {
        route = [0, 1, 3, 4, 3, 1, 0];
        colorKind = 'accent';
      } else if (appUp && !dbUp) {
        route = [0, 1, 3, 1, 0];
        colorKind = 'danger';
      } else if (redisUp) {
        route = [0, 1, 2, 1, 0];
        colorKind = 'amber';
      } else {
        route = [0, 1, 0];
        colorKind = 'danger';
      }
      packets.push({ route: route, seg: 0, t: 0, speed: isHit ? 2.4 : 1.75, kind: colorKind });
    }

    function statsText() {
      var redisUp = comps[2].alive;
      var appUp = comps[3].alive;
      var dbUp = comps[4].alive;
      var p99 = redisUp && appUp && dbUp ? 9 : (!redisUp && appUp && dbUp ? 44 : (!appUp && !redisUp ? 503 : 28));
      var status = (!appUp && !redisUp) ? 'DEGRADED (503)' : (!redisUp ? '缓存宕机 · 回源 MySQL' : (!dbUp ? 'DB 熔断降级' : 'HEALTHY · 缓存命中 62%'));
      return '点击 Redis/Service/MySQL 模拟故障 · ' + status + ' · P99 ' + p99 + 'ms';
    }

    reset();

    var links = [[0, 1], [1, 2], [1, 3], [2, 4], [3, 4]];

    return {
      title: 'LAB · BACKEND CHAOS FLOW',
      badge: 'DISTRIBUTED SYS',
      reset: reset,
      readout: statsText,
      onMove: function (x, y, w, h) {
        hoverIdx = -1;
        for (var i = 0; i < comps.length; i++) {
          if (!comps[i].toggleable) continue;
          var cx = comps[i].nx * w;
          var cy = comps[i].ny * h;
          if (Math.abs(x - cx) <= 44 && Math.abs(y - cy) <= 22) { hoverIdx = i; break; }
        }
        return hoverIdx !== -1 ? 'pointer' : 'default';
      },
      onDown: function (x, y, w, h) {
        for (var i = 0; i < comps.length; i++) {
          if (!comps[i].toggleable) continue;
          var cx = comps[i].nx * w;
          var cy = comps[i].ny * h;
          if (Math.abs(x - cx) <= 44 && Math.abs(y - cy) <= 22) {
            comps[i].alive = !comps[i].alive;
            return;
          }
        }
      },
      draw: function (ctx, w, h, dt) {
        var p = palette();
        drawDotGrid(ctx, w, h, p.grid);

        if (!reducedMotion()) {
          spawnTimer += dt;
          if (spawnTimer >= 0.42 && packets.length < 14) {
            spawnTimer = 0;
            spawnPacket();
          }
          for (var i = packets.length - 1; i >= 0; i--) {
            var pk = packets[i];
            pk.t += dt * pk.speed;
            if (pk.t >= 1) {
              pk.t -= 1;
              pk.seg += 1;
              if (pk.seg >= pk.route.length - 1) packets.splice(i, 1);
            }
          }
        }

        // Draw connections
        links.forEach(function (lk) {
          var a = comps[lk[0]];
          var b = comps[lk[1]];
          var active = a.alive && b.alive;
          ctx.beginPath();
          ctx.moveTo(a.nx * w, a.ny * h);
          ctx.lineTo(b.nx * w, b.ny * h);
          ctx.setLineDash(active ? [] : [4, 4]);
          ctx.strokeStyle = active ? p.edge : p.danger;
          ctx.lineWidth = active ? 1.5 : 1.1;
          ctx.stroke();
          ctx.setLineDash([]);
        });

        // Draw packets
        packets.forEach(function (pk) {
          var a = comps[pk.route[pk.seg]];
          var b = comps[pk.route[pk.seg + 1]];
          var px = (a.nx + (b.nx - a.nx) * pk.t) * w;
          var py = (a.ny + (b.ny - a.ny) * pk.t) * h;
          var col = pk.kind === 'sage' ? p.sage : (pk.kind === 'danger' ? p.danger : (pk.kind === 'amber' ? p.amber : p.accent));
          ctx.beginPath(); ctx.arc(px, py, 6, 0, Math.PI * 2); ctx.fillStyle = col + '33'; ctx.fill();
          ctx.beginPath(); ctx.arc(px, py, 3.2, 0, Math.PI * 2); ctx.fillStyle = col; ctx.fill();
        });

        // Draw service boxes
        comps.forEach(function (c, idx) {
          var cx = c.nx * w;
          var cy = c.ny * h;
          var bw = 82;
          var bh = 42;
          var x = cx - bw / 2;
          var y = cy - bh / 2;

          ctx.fillStyle = p.surface;
          ctx.beginPath();
          if (ctx.roundRect) ctx.roundRect(x, y, bw, bh, 8);
          else ctx.rect(x, y, bw, bh);
          ctx.fill();

          ctx.lineWidth = idx === hoverIdx ? 2 : 1.3;
          ctx.strokeStyle = !c.alive ? p.danger : (idx === hoverIdx ? p.accent : p.stroke);
          ctx.stroke();

          // Status dot
          ctx.beginPath();
          ctx.arc(x + 11, y + 13, 3.2, 0, Math.PI * 2);
          ctx.fillStyle = c.alive ? p.sage : p.danger;
          ctx.fill();

          ctx.font = '600 11px "Cascadia Mono", Consolas, monospace';
          ctx.textAlign = 'left';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = c.alive ? p.ink : p.danger;
          ctx.fillText(c.label, x + 19, y + 14);

          ctx.font = '10px "Cascadia Mono", Consolas, monospace';
          ctx.fillStyle = p.muted;
          ctx.fillText(c.alive ? c.sub : 'DOWN', x + 19, y + 29);
        });
      },
    };
  }

  /* ========================================================================
   * 6. Gravitational Orbital Mechanics
   * ======================================================================== */
  function createOrbitSim() {
    var bodies = [];
    var GM = 3800;

    function addSatellite(x, y, cx, cy, colorKey) {
      var dx = x - cx;
      var dy = y - cy;
      var r = Math.max(28, Math.hypot(dx, dy));
      var speed = Math.sqrt(GM / r) * (0.9 + Math.random() * 0.2);
      // Tangential velocity
      var vx = -dy / r * speed;
      var vy = dx / r * speed;
      bodies.push({
        x: x, y: y, vx: vx, vy: vy,
        radius: 3.4 + Math.random() * 2.4,
        colorKey: colorKey,
        trail: [],
      });
      if (bodies.length > 10) bodies.shift();
    }

    function reset(w, h) {
      var cx = (w || 480) / 2;
      var cy = (h || 292) / 2;
      bodies = [];
      addSatellite(cx + 58, cy - 10, cx, cy, 'accent');
      addSatellite(cx - 95, cy + 25, cx, cy, 'sage');
      addSatellite(cx + 18, cy + 106, cx, cy, 'plum');
      addSatellite(cx - 132, cy - 42, cx, cy, 'amber');
    }

    var initializedSize = false;

    return {
      title: 'LAB · ORBITAL MECHANICS',
      badge: 'F = G·m₁m₂ / r²',
      reset: function () { initializedSize = false; bodies = []; },
      readout: function () {
        return '点击画布任意位置发射新卫星 · 当前星体 ' + bodies.length + ' 颗';
      },
      onMove: function () { return 'crosshair'; },
      onDown: function (x, y, w, h) {
        var keys = ['accent', 'sage', 'plum', 'amber'];
        addSatellite(x, y, w / 2, h / 2, keys[bodies.length % keys.length]);
      },
      draw: function (ctx, w, h, dt) {
        var p = palette();
        drawDotGrid(ctx, w, h, p.grid);
        if (!initializedSize) {
          initializedSize = true;
          reset(w, h);
        }
        var cx = w / 2;
        var cy = h / 2;

        // Subtle reference rings
        [60, 102, 142].forEach(function (rad) {
          ctx.beginPath();
          ctx.arc(cx, cy, rad, 0, Math.PI * 2);
          ctx.strokeStyle = p.grid;
          ctx.lineWidth = 1;
          ctx.stroke();
        });

        // Central star
        ctx.beginPath(); ctx.arc(cx, cy, 20, 0, Math.PI * 2); ctx.fillStyle = p.accentGlow; ctx.fill();
        ctx.beginPath(); ctx.arc(cx, cy, 10, 0, Math.PI * 2); ctx.fillStyle = p.accent; ctx.fill();

        // Update & draw satellites
        var substeps = 2;
        var stepDt = Math.min(0.03, dt) / substeps;
        bodies.forEach(function (b) {
          if (!reducedMotion()) {
            for (var s = 0; s < substeps; s++) {
              var dx = cx - b.x;
              var dy = cy - b.y;
              var distSq = Math.max(400, dx * dx + dy * dy);
              var dist = Math.sqrt(distSq);
              var acc = GM / distSq;
              b.vx += (dx / dist) * acc * stepDt;
              b.vy += (dy / dist) * acc * stepDt;
              b.x += b.vx * stepDt;
              b.y += b.vy * stepDt;
            }
            b.trail.push({ x: b.x, y: b.y });
            if (b.trail.length > 44) b.trail.shift();
          }

          var col = p[b.colorKey] || p.accent;
          if (b.trail.length > 1) {
            for (var i = 1; i < b.trail.length; i++) {
              ctx.beginPath();
              ctx.moveTo(b.trail[i - 1].x, b.trail[i - 1].y);
              ctx.lineTo(b.trail[i].x, b.trail[i].y);
              ctx.strokeStyle = col;
              ctx.globalAlpha = (i / b.trail.length) * 0.55;
              ctx.lineWidth = 1.6;
              ctx.stroke();
            }
            ctx.globalAlpha = 1;
          }
          ctx.beginPath();
          ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
          ctx.fillStyle = col;
          ctx.fill();
        });
      },
    };
  }

  /* ========================================================================
   * 7. Maze Generator (DFS Backtracker) + A* Solver
   * ======================================================================== */
  function createMazeSim() {
    var cols = 19;
    var rows = 11;
    var cells = [];
    var stack = [];
    var phase = 'carve'; // carve -> solve -> done
    var openSet = [];
    var closedSet = new Set();
    var cameFrom = {};
    var gScore = {};
    var path = [];
    var timer = 0;
    var donePause = 0;

    function idx(r, c) { return r * cols + c; }

    function reset() {
      cells = [];
      for (var r = 0; r < rows; r++) {
        for (var c = 0; c < cols; c++) {
          cells.push({ r: r, c: c, visited: false, walls: [true, true, true, true] }); // T R B L
        }
      }
      cells[0].visited = true;
      stack = [0];
      phase = 'carve';
      openSet = [0];
      closedSet = new Set();
      cameFrom = {};
      gScore = { 0: 0 };
      path = [];
      timer = 0;
      donePause = 0;
    }

    function carveStep() {
      if (!stack.length) {
        phase = 'solve';
        return;
      }
      var curIdx = stack[stack.length - 1];
      var cur = cells[curIdx];
      var dirs = [
        { dr: -1, dc: 0, w: 0, opp: 2 },
        { dr: 0, dc: 1, w: 1, opp: 3 },
        { dr: 1, dc: 0, w: 2, opp: 0 },
        { dr: 0, dc: -1, w: 3, opp: 1 },
      ];
      var avail = [];
      dirs.forEach(function (d) {
        var nr = cur.r + d.dr;
        var nc = cur.c + d.dc;
        if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && !cells[idx(nr, nc)].visited) {
          avail.push({ next: idx(nr, nc), w: d.w, opp: d.opp });
        }
      });
      if (avail.length) {
        var pick = avail[Math.floor(Math.random() * avail.length)];
        cur.walls[pick.w] = false;
        cells[pick.next].walls[pick.opp] = false;
        cells[pick.next].visited = true;
        stack.push(pick.next);
      } else {
        stack.pop();
      }
    }

    function solveStep() {
      var goal = rows * cols - 1;
      if (!openSet.length) { phase = 'done'; return; }
      var bestI = 0;
      var bestF = Infinity;
      for (var i = 0; i < openSet.length; i++) {
        var id = openSet[i];
        var cell = cells[id];
        var h = (rows - 1 - cell.r) + (cols - 1 - cell.c);
        var f = (gScore[id] != null ? gScore[id] : Infinity) + h;
        if (f < bestF) { bestF = f; bestI = i; }
      }
      var curId = openSet.splice(bestI, 1)[0];
      closedSet.add(curId);
      if (curId === goal) {
        path = [];
        var c = goal;
        while (c != null) { path.push(c); c = cameFrom[c]; }
        path.reverse();
        phase = 'done';
        return;
      }
      var cur = cells[curId];
      var dirs = [[-1, 0, 0], [0, 1, 1], [1, 0, 2], [0, -1, 3]];
      dirs.forEach(function (d) {
        if (cur.walls[d[2]]) return;
        var nr = cur.r + d[0];
        var nc = cur.c + d[1];
        if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) return;
        var nid = idx(nr, nc);
        if (closedSet.has(nid)) return;
        var tentG = (gScore[curId] || 0) + 1;
        if (gScore[nid] == null || tentG < gScore[nid]) {
          cameFrom[nid] = curId;
          gScore[nid] = tentG;
          if (openSet.indexOf(nid) === -1) openSet.push(nid);
        }
      });
    }

    reset();

    return {
      title: 'LAB · MAZE DFS + A*',
      badge: 'A* SEARCH',
      reset: reset,
      readout: function () {
        if (phase === 'carve') return '点击画布重新生成 · 正在用 DFS 递归回溯雕刻迷宫…';
        if (phase === 'solve') return '点击画布重新生成 · 正在用 A* 启发式搜索寻路…';
        return '点击画布重新生成 · A* 最短路径 ' + path.length + ' 格';
      },
      onMove: function () { return 'pointer'; },
      onDown: function () { reset(); },
      draw: function (ctx, w, h, dt) {
        var p = palette();
        if (!reducedMotion()) {
          timer += dt;
          if (phase === 'carve') {
            while (timer >= 0.014 && phase === 'carve') { timer -= 0.014; carveStep(); }
          } else if (phase === 'solve') {
            while (timer >= 0.025 && phase === 'solve') { timer -= 0.025; solveStep(); }
          } else {
            donePause += dt;
            if (donePause >= 3.0) reset();
          }
        }

        var padX = 24;
        var padY = 18;
        var cellSize = Math.min((w - padX * 2) / cols, (h - padY * 2) / rows);
        var ox = (w - cellSize * cols) / 2;
        var oy = (h - cellSize * rows) / 2;

        // Closed / explored cells
        closedSet.forEach(function (id) {
          var c = cells[id];
          ctx.fillStyle = p.sageGlow;
          ctx.fillRect(ox + c.c * cellSize + 1, oy + c.r * cellSize + 1, cellSize - 2, cellSize - 2);
        });

        // Carve head
        if (phase === 'carve' && stack.length) {
          var hc = cells[stack[stack.length - 1]];
          ctx.fillStyle = p.accentGlow;
          ctx.fillRect(ox + hc.c * cellSize + 1, oy + hc.r * cellSize + 1, cellSize - 2, cellSize - 2);
        }

        // Start & Goal markers
        ctx.fillStyle = p.sage;
        ctx.beginPath(); ctx.arc(ox + cellSize * 0.5, oy + cellSize * 0.5, cellSize * 0.24, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = p.accent;
        ctx.beginPath(); ctx.arc(ox + (cols - 0.5) * cellSize, oy + (rows - 0.5) * cellSize, cellSize * 0.24, 0, Math.PI * 2); ctx.fill();

        // Solved A* path
        if (path.length > 1) {
          ctx.beginPath();
          path.forEach(function (id, i) {
            var c = cells[id];
            var px = ox + (c.c + 0.5) * cellSize;
            var py = oy + (c.r + 0.5) * cellSize;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          });
          ctx.strokeStyle = p.accentGlow;
          ctx.lineWidth = cellSize * 0.34;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.stroke();

          ctx.strokeStyle = p.accent;
          ctx.lineWidth = Math.max(2, cellSize * 0.14);
          ctx.stroke();
        }

        // Maze walls
        ctx.beginPath();
        cells.forEach(function (c) {
          var x = ox + c.c * cellSize;
          var y = oy + c.r * cellSize;
          if (c.walls[0]) { ctx.moveTo(x, y); ctx.lineTo(x + cellSize, y); }
          if (c.walls[1]) { ctx.moveTo(x + cellSize, y); ctx.lineTo(x + cellSize, y + cellSize); }
          if (c.walls[2]) { ctx.moveTo(x, y + cellSize); ctx.lineTo(x + cellSize, y + cellSize); }
          if (c.walls[3]) { ctx.moveTo(x, y); ctx.lineTo(x, y + cellSize); }
        });
        ctx.strokeStyle = p.stroke;
        ctx.lineWidth = 1.3;
        ctx.stroke();
      },
    };
  }

  /* ========================================================================
   * 8. Neural Network Forward & Backprop Pulse (AI / Agent)
   * ======================================================================== */
  function createNeuralSim() {
    var layers = [4, 5, 4, 3];
    var outLabels = ['ALGO', 'SYS', 'AGENT'];
    var nodes = [];
    var weights = [];
    var pulses = [];
    var loss = 0.84;
    var epoch = 1;
    var autoTimer = 0;
    var hoverNode = -1;

    function reset() {
      nodes = [];
      weights = [];
      pulses = [];
      loss = 0.84;
      epoch = 1;
      var xs = [0.14, 0.39, 0.63, 0.84];
      var id = 0;
      layers.forEach(function (count, li) {
        for (var i = 0; i < count; i++) {
          var ny = (i + 1) / (count + 1);
          nodes.push({ id: id++, layer: li, index: i, nx: xs[li], ny: ny, act: Math.random() * 0.5 + 0.2 });
        }
      });
      for (var l = 0; l < layers.length - 1; l++) {
        var from = nodes.filter(function (n) { return n.layer === l; });
        var to = nodes.filter(function (n) { return n.layer === l + 1; });
        from.forEach(function (a) {
          to.forEach(function (b) {
            weights.push({ u: a.id, v: b.id, w: (Math.random() * 2 - 1) });
          });
        });
      }
      fireFrom(0);
    }

    function fireFrom(inputIdx) {
      var inputs = nodes.filter(function (n) { return n.layer === 0; });
      inputs.forEach(function (n, i) { n.act = i === inputIdx ? 1.0 : 0.18 + Math.random() * 0.25; });
      for (var l = 1; l < layers.length; l++) {
        var cur = nodes.filter(function (n) { return n.layer === l; });
        cur.forEach(function (n) {
          var sum = 0;
          weights.forEach(function (w) {
            if (w.v === n.id) sum += nodes[w.u].act * w.w;
          });
          n.act = 1 / (1 + Math.exp(-sum * 1.4));
        });
      }
      weights.forEach(function (w) {
        if (Math.random() < 0.45 || nodes[w.u].act > 0.7) {
          pulses.push({ u: w.u, v: w.v, t: -nodes[w.u].layer * 0.28, w: w.w });
        }
      });
      if (pulses.length > 48) pulses.splice(0, pulses.length - 48);
      epoch++;
      loss = Math.max(0.03, loss * 0.94 + (Math.random() - 0.5) * 0.015);
    }

    reset();

    return {
      title: 'LAB · NEURAL FORWARD PASS',
      badge: 'MLP · AI',
      reset: reset,
      readout: function () {
        return '点击左侧输入神经元激发前向传播 · EPOCH ' + epoch + ' · LOSS ' + loss.toFixed(3);
      },
      onMove: function (x, y, w, h) {
        hoverNode = -1;
        for (var i = 0; i < layers[0]; i++) {
          var n = nodes[i];
          var dx = x - n.nx * w;
          var dy = y - n.ny * h;
          if (dx * dx + dy * dy <= 324) { hoverNode = i; break; }
        }
        return hoverNode !== -1 ? 'pointer' : 'default';
      },
      onDown: function (x, y, w, h) {
        for (var i = 0; i < layers[0]; i++) {
          var n = nodes[i];
          var dx = x - n.nx * w;
          var dy = y - n.ny * h;
          if (dx * dx + dy * dy <= 324) { fireFrom(i); return; }
        }
        fireFrom(Math.floor(Math.random() * layers[0]));
      },
      draw: function (ctx, w, h, dt) {
        var p = palette();
        drawDotGrid(ctx, w, h, p.grid);
        if (!reducedMotion()) {
          autoTimer += dt;
          if (autoTimer >= 2.2) {
            autoTimer = 0;
            fireFrom(Math.floor(Math.random() * layers[0]));
          }
          for (var i = pulses.length - 1; i >= 0; i--) {
            pulses[i].t += dt * 1.45;
            if (pulses[i].t >= 1) pulses.splice(i, 1);
          }
        }

        // Draw weighted connections
        weights.forEach(function (wt) {
          var a = nodes[wt.u];
          var b = nodes[wt.v];
          ctx.beginPath();
          ctx.moveTo(a.nx * w, a.ny * h);
          ctx.lineTo(b.nx * w, b.ny * h);
          ctx.strokeStyle = wt.w >= 0 ? p.sage : p.accent;
          ctx.globalAlpha = 0.09 + Math.abs(wt.w) * 0.16;
          ctx.lineWidth = 0.8 + Math.abs(wt.w) * 1.1;
          ctx.stroke();
        });
        ctx.globalAlpha = 1;

        // Draw traveling activation pulses
        pulses.forEach(function (pl) {
          if (pl.t < 0) return;
          var a = nodes[pl.u];
          var b = nodes[pl.v];
          var px = (a.nx + (b.nx - a.nx) * pl.t) * w;
          var py = (a.ny + (b.ny - a.ny) * pl.t) * h;
          var col = pl.w >= 0 ? p.sage : p.accent;
          ctx.beginPath(); ctx.arc(px, py, 3, 0, Math.PI * 2); ctx.fillStyle = col; ctx.fill();
        });

        // Draw neurons
        nodes.forEach(function (n) {
          var x = n.nx * w;
          var y = n.ny * h;
          var r = n.layer === 0 && n.index === hoverNode ? 13 : 10.5;
          if (n.act > 0.72) {
            ctx.beginPath(); ctx.arc(x, y, r + 4.5, 0, Math.PI * 2);
            ctx.fillStyle = n.layer === 3 ? p.accentGlow : p.sageGlow; ctx.fill();
          }
          ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fillStyle = p.surface; ctx.fill();

          // Inner activation fill
          ctx.beginPath(); ctx.arc(x, y, Math.max(2, (r - 2) * n.act), 0, Math.PI * 2);
          ctx.fillStyle = n.layer === 3 ? p.accent : (n.layer === 0 ? p.sage : p.ink);
          ctx.globalAlpha = 0.85;
          ctx.fill();
          ctx.globalAlpha = 1;

          ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.lineWidth = n.index === hoverNode && n.layer === 0 ? 2 : 1.3;
          ctx.strokeStyle = n.layer === 3 ? p.accent : p.stroke;
          ctx.stroke();

          if (n.layer === 3) {
            ctx.font = '600 10px "Cascadia Mono", Consolas, monospace';
            ctx.textAlign = 'left';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = p.muted;
            ctx.fillText(outLabels[n.index] + ' ' + Math.round(n.act * 100) + '%', x + 16, y);
          }
        });
      },
    };
  }

  /* ========================================================================
   * 9. Fourier Series Epicycles (Math / Signal Processing)
   * ======================================================================== */
  function createFourierSim() {
    var shapes = [
      { name: '方波谐波', terms: [1, 3, 5, 7, 9, 11], kind: 'square' },
      { name: '玫瑰星轨', terms: [1, -2, 4, -5, 7], kind: 'rose' },
      { name: '三叶结', terms: [1, 2, -3, 5], kind: 'trefoil' },
    ];
    var shapeIdx = 0;
    var time = 0;
    var trail = [];

    function reset() {
      time = 0;
      trail = [];
    }

    return {
      title: 'LAB · FOURIER EPICYCLES',
      badge: 'Σ cₙ·e^(i·n·t)',
      reset: function () { shapeIdx = (shapeIdx + 1) % shapes.length; reset(); },
      readout: function () {
        return '点击画布切换傅里叶波形 · 当前：' + shapes[shapeIdx].name + ' (' + shapes[shapeIdx].terms.length + ' 阶圆周)';
      },
      onMove: function () { return 'pointer'; },
      onDown: function () { shapeIdx = (shapeIdx + 1) % shapes.length; reset(); },
      draw: function (ctx, w, h, dt) {
        var p = palette();
        drawDotGrid(ctx, w, h, p.grid);
        if (!reducedMotion()) time += dt * 1.15;

        var shape = shapes[shapeIdx];
        var cx = shape.kind === 'square' ? w * 0.30 : w * 0.50;
        var cy = h * 0.50;
        var x = cx;
        var y = cy;
        var baseR = Math.min(w, h) * (shape.kind === 'square' ? 0.22 : 0.24);

        shape.terms.forEach(function (n, idx) {
          var prevX = x;
          var prevY = y;
          var radius;
          if (shape.kind === 'square') {
            radius = baseR * (4 / (n * Math.PI));
          } else if (shape.kind === 'rose') {
            radius = baseR / (1 + idx * 0.85);
          } else {
            radius = baseR / (1 + idx * 0.72);
          }
          var angle = n * time;
          x += radius * Math.cos(angle);
          y += radius * Math.sin(angle);

          ctx.beginPath();
          ctx.arc(prevX, prevY, Math.abs(radius), 0, Math.PI * 2);
          ctx.strokeStyle = p.edge;
          ctx.lineWidth = 1.1;
          ctx.stroke();

          ctx.beginPath();
          ctx.moveTo(prevX, prevY);
          ctx.lineTo(x, y);
          ctx.strokeStyle = idx === 0 ? p.sage : p.stroke;
          ctx.lineWidth = 1.3;
          ctx.stroke();
        });

        ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2); ctx.fillStyle = p.accent; ctx.fill();

        if (shape.kind === 'square') {
          trail.unshift(y);
          if (trail.length > 210) trail.pop();
          var waveX = w * 0.56;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(waveX, trail[0]);
          ctx.setLineDash([3, 3]);
          ctx.strokeStyle = p.accent;
          ctx.lineWidth = 1.2;
          ctx.stroke();
          ctx.setLineDash([]);

          ctx.beginPath();
          for (var i = 0; i < trail.length; i++) {
            var wx = waveX + i * ((w - waveX - 18) / 210);
            if (i === 0) ctx.moveTo(wx, trail[i]);
            else ctx.lineTo(wx, trail[i]);
          }
          ctx.strokeStyle = p.accent;
          ctx.lineWidth = 2.2;
          ctx.stroke();
        } else {
          trail.unshift({ x: x, y: y });
          if (trail.length > 260) trail.pop();
          if (trail.length > 1) {
            for (var j = 1; j < trail.length; j++) {
              ctx.beginPath();
              ctx.moveTo(trail[j - 1].x, trail[j - 1].y);
              ctx.lineTo(trail[j].x, trail[j].y);
              ctx.strokeStyle = p.accent;
              ctx.globalAlpha = (1 - j / trail.length) * 0.85;
              ctx.lineWidth = 2.1;
              ctx.stroke();
            }
            ctx.globalAlpha = 1;
          }
        }
      },
    };
  }

  /* ========================================================================
   * 10. Interactive Pentatonic Synth Wave (Audio / Acoustics)
   * ======================================================================== */
  function createSynthSim() {
    // Warm C-major pentatonic frequencies across 2 octaves
    var notes = [261.63, 293.66, 329.63, 392.00, 440.00, 523.25, 587.33, 659.25, 783.99, 880.00];
    var noteNames = ['C4', 'D4', 'E4', 'G4', 'A4', 'C5', 'D5', 'E5', 'G5', 'A5'];
    var ripples = [];
    var phase = 0;
    var lastNote = '点击或拖动拨动五声音阶';
    var audioCtx = null;
    var dragging = false;
    var lastPluckIdx = -1;

    function playNote(idx) {
      lastNote = '♪ ' + noteNames[idx] + ' (' + Math.round(notes[idx]) + ' Hz)';
      try {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        if (!audioCtx) audioCtx = new AC();
        if (audioCtx.state === 'suspended') audioCtx.resume();
        var now = audioCtx.currentTime;
        var osc = audioCtx.createOscillator();
        var gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(notes[idx], now);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(0.11, now + 0.018);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.65);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.68);
      } catch (_) {}
    }

    function pluck(x, y, w) {
      var idx = Math.min(notes.length - 1, Math.max(0, Math.floor((x / Math.max(1, w)) * notes.length)));
      if (dragging && idx === lastPluckIdx) return;
      lastPluckIdx = idx;
      playNote(idx);
      ripples.push({ x: x, y: y, r: 4, alpha: 0.9, freq: 1.5 + idx * 0.25 });
      if (ripples.length > 12) ripples.shift();
    }

    return {
      title: 'LAB · PENTATONIC SYNTH WAVE',
      badge: 'WEB AUDIO',
      reset: function () { ripples = []; lastNote = '点击或拖动拨动五声音阶'; },
      readout: function () { return '点击/拖动弹奏五声音阶 · ' + lastNote; },
      onMove: function (x, y, w) {
        if (dragging) pluck(x, y, w);
        return 'pointer';
      },
      onDown: function (x, y, w) {
        dragging = true;
        lastPluckIdx = -1;
        pluck(x, y, w);
      },
      onUp: function () { dragging = false; lastPluckIdx = -1; },
      draw: function (ctx, w, h, dt) {
        var p = palette();
        drawDotGrid(ctx, w, h, p.grid);
        if (!reducedMotion()) phase += dt * 2.2;

        // Vertical note guide frets
        var fretW = w / notes.length;
        for (var f = 1; f < notes.length; f++) {
          ctx.beginPath();
          ctx.moveTo(f * fretW, 18);
          ctx.lineTo(f * fretW, h - 18);
          ctx.strokeStyle = p.grid;
          ctx.lineWidth = 1;
          ctx.stroke();
        }

        // Harmonic ribbons
        var energy = ripples.reduce(function (acc, rp) { return acc + rp.alpha; }, 0);
        var waves = [
          { amp: 14 + energy * 16, freq: 0.016, speed: 1.0, col: p.accent, width: 2.2 },
          { amp: 10 + energy * 11, freq: 0.023, speed: -1.3, col: p.sage, width: 1.5 },
          { amp: 7 + energy * 8, freq: 0.031, speed: 1.7, col: p.plum, width: 1.2 },
        ];
        waves.forEach(function (wv) {
          ctx.beginPath();
          for (var x = 0; x <= w; x += 4) {
            var env = Math.sin((x / w) * Math.PI);
            var y = h / 2 + Math.sin(x * wv.freq + phase * wv.speed) * wv.amp * env;
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.strokeStyle = wv.col;
          ctx.lineWidth = wv.width;
          ctx.stroke();
        });

        // Ripples from plucked notes
        for (var i = ripples.length - 1; i >= 0; i--) {
          var rp = ripples[i];
          rp.r += dt * 78;
          rp.alpha -= dt * 1.15;
          if (rp.alpha <= 0) { ripples.splice(i, 1); continue; }
          ctx.beginPath();
          ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
          ctx.strokeStyle = p.accent;
          ctx.globalAlpha = rp.alpha * 0.7;
          ctx.lineWidth = 1.6;
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      },
    };
  }

  /* ========================================================================
   * 11. Boids Swarm Intelligence (Emergent Flocking)
   * ======================================================================== */
  function createBoidsSim() {
    var COUNT = 34;
    var boids = [];
    var pointer = { x: -999, y: -999, active: false };
    var shock = null;
    var initialized = false;

    function spawn(w, h) {
      boids = [];
      for (var i = 0; i < COUNT; i++) {
        var ang = Math.random() * Math.PI * 2;
        boids.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: Math.cos(ang) * 75,
          vy: Math.sin(ang) * 75,
          kind: i % 5 === 0 ? 'accent' : (i % 3 === 0 ? 'sage' : 'ink'),
        });
      }
    }

    return {
      title: 'LAB · BOIDS SWARM INTELLIGENCE',
      badge: 'REYNOLDS 1986',
      reset: function () { initialized = false; shock = null; },
      readout: function () {
        return '移动鼠标引导鸟群 · 点击画布释放脉冲波 · AGENTS ' + COUNT;
      },
      onMove: function (x, y) {
        pointer.x = x; pointer.y = y; pointer.active = true;
        return 'crosshair';
      },
      onDown: function (x, y) {
        shock = { x: x, y: y, r: 6, alpha: 0.9 };
        boids.forEach(function (b) {
          var dx = b.x - x;
          var dy = b.y - y;
          var d = Math.max(18, Math.hypot(dx, dy));
          if (d < 150) {
            b.vx += (dx / d) * 140;
            b.vy += (dy / d) * 140;
          }
        });
      },
      draw: function (ctx, w, h, dt) {
        var p = palette();
        drawDotGrid(ctx, w, h, p.grid);
        if (!initialized) { initialized = true; spawn(w, h); }

        if (!reducedMotion()) {
          for (var i = 0; i < boids.length; i++) {
            var b = boids[i];
            var sepX = 0, sepY = 0, aliX = 0, aliY = 0, cohX = 0, cohY = 0, cnt = 0;
            for (var j = 0; j < boids.length; j++) {
              if (i === j) continue;
              var o = boids[j];
              var dx = o.x - b.x;
              var dy = o.y - b.y;
              var d = Math.hypot(dx, dy);
              if (d < 56 && d > 0) {
                aliX += o.vx; aliY += o.vy;
                cohX += o.x; cohY += o.y;
                cnt++;
                if (d < 22) { sepX -= dx / d; sepY -= dy / d; }
              }
            }
            if (cnt > 0) {
              b.vx += (aliX / cnt - b.vx) * 0.04 + (cohX / cnt - b.x) * 0.015 + sepX * 2.6;
              b.vy += (aliY / cnt - b.vy) * 0.04 + (cohY / cnt - b.y) * 0.015 + sepY * 2.6;
            }
            if (pointer.active) {
              var pdx = pointer.x - b.x;
              var pdy = pointer.y - b.y;
              var pd = Math.hypot(pdx, pdy);
              if (pd > 24 && pd < 170) {
                b.vx += (pdx / pd) * 2.2;
                b.vy += (pdy / pd) * 2.2;
              }
            }
            var sp = Math.hypot(b.vx, b.vy);
            var minS = 55, maxS = 135;
            if (sp > maxS) { b.vx = (b.vx / sp) * maxS; b.vy = (b.vy / sp) * maxS; }
            else if (sp < minS && sp > 0) { b.vx = (b.vx / sp) * minS; b.vy = (b.vy / sp) * minS; }

            b.x += b.vx * dt;
            b.y += b.vy * dt;
            if (b.x < -10) b.x = w + 10;
            if (b.x > w + 10) b.x = -10;
            if (b.y < -10) b.y = h + 10;
            if (b.y > h + 10) b.y = -10;
          }
        }

        if (shock) {
          shock.r += dt * 160;
          shock.alpha -= dt * 1.4;
          if (shock.alpha <= 0) shock = null;
          else {
            ctx.beginPath();
            ctx.arc(shock.x, shock.y, shock.r, 0, Math.PI * 2);
            ctx.strokeStyle = p.accent;
            ctx.globalAlpha = shock.alpha;
            ctx.lineWidth = 1.6;
            ctx.stroke();
            ctx.globalAlpha = 1;
          }
        }

        boids.forEach(function (b) {
          var ang = Math.atan2(b.vy, b.vx);
          ctx.save();
          ctx.translate(b.x, b.y);
          ctx.rotate(ang);
          ctx.beginPath();
          ctx.moveTo(8, 0);
          ctx.lineTo(-5.5, 4.2);
          ctx.lineTo(-3, 0);
          ctx.lineTo(-5.5, -4.2);
          ctx.closePath();
          ctx.fillStyle = b.kind === 'accent' ? p.accent : (b.kind === 'sage' ? p.sage : p.ink);
          ctx.fill();
          ctx.restore();
        });
      },
    };
  }

  /* ========================================================================
   * 12. Double Pendulum Chaos (Nonlinear Dynamics · RK4)
   * ======================================================================== */
  function createChaosSim() {
    var a1 = Math.PI * 0.72;
    var a2 = Math.PI * 0.55;
    var v1 = 0;
    var v2 = 0;
    var trail = [];
    var g = 9.81 * 28;
    var m1 = 10, m2 = 10;

    function reset(seedA1, seedA2) {
      a1 = seedA1 != null ? seedA1 : (Math.PI * (0.45 + Math.random() * 0.5));
      a2 = seedA2 != null ? seedA2 : (Math.PI * (0.35 + Math.random() * 0.65));
      v1 = 0;
      v2 = 0;
      trail = [];
    }

    function step(l1, l2, dt) {
      var num1 = -g * (2 * m1 + m2) * Math.sin(a1);
      var num2 = -m2 * g * Math.sin(a1 - 2 * a2);
      var num3 = -2 * Math.sin(a1 - a2) * m2;
      var num4 = v2 * v2 * l2 + v1 * v1 * l1 * Math.cos(a1 - a2);
      var den = l1 * (2 * m1 + m2 - m2 * Math.cos(2 * a1 - 2 * a2));
      var acc1 = (num1 + num2 + num3 * num4) / den;

      var n1 = 2 * Math.sin(a1 - a2);
      var n2 = v1 * v1 * l1 * (m1 + m2);
      var n3 = g * (m1 + m2) * Math.cos(a1);
      var n4 = v2 * v2 * l2 * m2 * Math.cos(a1 - a2);
      var den2 = l2 * (2 * m1 + m2 - m2 * Math.cos(2 * a1 - 2 * a2));
      var acc2 = (n1 * (n2 + n3 + n4)) / den2;

      v1 += acc1 * dt;
      v2 += acc2 * dt;
      v1 *= 0.9996;
      v2 *= 0.9996;
      a1 += v1 * dt;
      a2 += v2 * dt;
    }

    return {
      title: 'LAB · DOUBLE PENDULUM CHAOS',
      badge: 'NONLINEAR CHAOS',
      reset: function () { reset(); },
      readout: function () {
        return '点击画布从新角度释放双摆 · θ₁ ' + (a1 * 57.3 % 360).toFixed(0) + '° · θ₂ ' + (a2 * 57.3 % 360).toFixed(0) + '°';
      },
      onMove: function () { return 'pointer'; },
      onDown: function (x, y, w, h) {
        var ox = w / 2;
        var oy = h * 0.30;
        var ang = Math.atan2(x - ox, y - oy);
        reset(ang, ang * 1.15);
      },
      draw: function (ctx, w, h, dt) {
        var p = palette();
        drawDotGrid(ctx, w, h, p.grid);
        var ox = w / 2;
        var oy = h * 0.30;
        var l1 = Math.min(w, h) * 0.28;
        var l2 = Math.min(w, h) * 0.28;

        if (!reducedMotion()) {
          var sub = 4;
          var sdt = Math.min(0.025, dt) / sub;
          for (var s = 0; s < sub; s++) step(l1, l2, sdt);
        }

        var x1 = ox + l1 * Math.sin(a1);
        var y1 = oy + l1 * Math.cos(a1);
        var x2 = x1 + l2 * Math.sin(a2);
        var y2 = y1 + l2 * Math.cos(a2);

        if (!reducedMotion()) {
          trail.push({ x: x2, y: y2 });
          if (trail.length > 220) trail.shift();
        }

        if (trail.length > 1) {
          for (var i = 1; i < trail.length; i++) {
            ctx.beginPath();
            ctx.moveTo(trail[i - 1].x, trail[i - 1].y);
            ctx.lineTo(trail[i].x, trail[i].y);
            ctx.strokeStyle = p.accent;
            ctx.globalAlpha = (i / trail.length) * 0.72;
            ctx.lineWidth = 1.9;
            ctx.stroke();
          }
          ctx.globalAlpha = 1;
        }

        ctx.beginPath();
        ctx.moveTo(ox, oy);
        ctx.lineTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.strokeStyle = p.stroke;
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.beginPath(); ctx.arc(ox, oy, 4, 0, Math.PI * 2); ctx.fillStyle = p.muted; ctx.fill();
        ctx.beginPath(); ctx.arc(x1, y1, 7, 0, Math.PI * 2); ctx.fillStyle = p.sage; ctx.fill();
        ctx.beginPath(); ctx.arc(x2, y2, 11, 0, Math.PI * 2); ctx.fillStyle = p.accentGlow; ctx.fill();
        ctx.beginPath(); ctx.arc(x2, y2, 7.5, 0, Math.PI * 2); ctx.fillStyle = p.accent; ctx.fill();
      },
    };
  }

  /* ========================================================================
   * 13. Recursive Fractal Tree (L-System / Recursion)
   * ======================================================================== */
  function createFractalSim() {
    var baseAngle = 0.44;
    var targetAngle = 0.44;
    var bloom = true;
    var time = 0;

    return {
      title: 'LAB · RECURSIVE FRACTAL TREE',
      badge: 'RECURSION · 2^d',
      reset: function () { baseAngle = 0.44; targetAngle = 0.44; bloom = true; },
      readout: function () {
        return '左右移动鼠标改变分叉角度 · 点击切换花苞 · θ = ' + Math.round(baseAngle * 57.3) + '°';
      },
      onMove: function (x, y, w) {
        targetAngle = 0.20 + (x / Math.max(1, w)) * 0.72;
        return 'ew-resize';
      },
      onDown: function () { bloom = !bloom; },
      draw: function (ctx, w, h, dt) {
        var p = palette();
        drawDotGrid(ctx, w, h, p.grid);
        if (!reducedMotion()) time += dt;
        baseAngle += (targetAngle - baseAngle) * Math.min(1, dt * 8);
        var wind = reducedMotion() ? 0 : Math.sin(time * 1.4) * 0.04;

        function branch(x, y, len, ang, depth) {
          if (depth === 0 || len < 4) return;
          var nx = x + Math.sin(ang) * len;
          var ny = y - Math.cos(ang) * len;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(nx, ny);
          ctx.strokeStyle = depth <= 2 ? p.sage : p.stroke;
          ctx.lineWidth = Math.max(1, depth * 0.72);
          ctx.lineCap = 'round';
          ctx.stroke();

          if (depth === 1 && bloom) {
            ctx.beginPath();
            ctx.arc(nx, ny, 2.8, 0, Math.PI * 2);
            ctx.fillStyle = p.accent;
            ctx.fill();
          }
          branch(nx, ny, len * 0.73, ang - baseAngle + wind, depth - 1);
          branch(nx, ny, len * 0.73, ang + baseAngle + wind, depth - 1);
        }

        branch(w / 2, h - 18, Math.min(w, h) * 0.25, wind * 0.5, 8);
      },
    };
  }

  /* ========================================================================
   * 14. 2D Wave Interference Field (PDE Wave Equation)
   * ======================================================================== */
  function createRippleSim() {
    var cols = 34;
    var rows = 20;
    var cur = [];
    var prev = [];
    var dragging = false;
    var autoTimer = 0;

    function reset() {
      cur = Array.from({ length: rows }, function () { return new Array(cols).fill(0); });
      prev = Array.from({ length: rows }, function () { return new Array(cols).fill(0); });
      dropAt(Math.floor(cols * 0.35), Math.floor(rows * 0.5), 1.6);
      dropAt(Math.floor(cols * 0.65), Math.floor(rows * 0.5), 1.6);
    }

    function dropAt(c, r, strength) {
      if (r > 0 && r < rows - 1 && c > 0 && c < cols - 1) {
        cur[r][c] = strength;
      }
    }

    function step() {
      var next = Array.from({ length: rows }, function () { return new Array(cols).fill(0); });
      for (var r = 1; r < rows - 1; r++) {
        for (var c = 1; c < cols - 1; c++) {
          var v = ((cur[r - 1][c] + cur[r + 1][c] + cur[r][c - 1] + cur[r][c + 1]) / 2 - prev[r][c]) * 0.965;
          next[r][c] = Math.max(-2, Math.min(2, v));
        }
      }
      prev = cur;
      cur = next;
    }

    function pointerDrop(x, y, w, h) {
      var c = Math.floor((x / Math.max(1, w)) * cols);
      var r = Math.floor((y / Math.max(1, h)) * rows);
      dropAt(c, r, 1.8);
    }

    reset();

    return {
      title: 'LAB · 2D WAVE INTERFERENCE',
      badge: '∂²u/∂t² = c²∇²u',
      reset: reset,
      readout: function () {
        return '点击或拖动投入水滴 · 观察二维波动方程干涉条纹';
      },
      onMove: function (x, y, w, h) {
        if (dragging) pointerDrop(x, y, w, h);
        return 'crosshair';
      },
      onDown: function (x, y, w, h) {
        dragging = true;
        pointerDrop(x, y, w, h);
      },
      onUp: function () { dragging = false; },
      draw: function (ctx, w, h, dt) {
        var p = palette();
        if (!reducedMotion()) {
          autoTimer += dt;
          if (autoTimer >= 2.4) {
            autoTimer = 0;
            dropAt(2 + Math.floor(Math.random() * (cols - 4)), 2 + Math.floor(Math.random() * (rows - 4)), 1.4);
          }
          step();
        }

        var cw = w / cols;
        var ch = h / rows;
        for (var r = 0; r < rows; r++) {
          for (var c = 0; c < cols; c++) {
            var v = cur[r][c];
            var mag = Math.min(1, Math.abs(v));
            var rad = 1.4 + mag * 4.4;
            ctx.beginPath();
            ctx.arc((c + 0.5) * cw, (r + 0.5) * ch, rad, 0, Math.PI * 2);
            ctx.fillStyle = v > 0.08 ? p.accent : (v < -0.08 ? p.sage : p.grid);
            ctx.globalAlpha = v > 0.08 || v < -0.08 ? (0.3 + mag * 0.7) : 0.9;
            ctx.fill();
          }
        }
        ctx.globalAlpha = 1;
      },
    };
  }

  /* ========================================================================
   * Lab Controller
   * ======================================================================== */
  var FACTORIES = {
    dijkstra: function () { return createGraphSim('dijkstra'); },
    bfs: function () { return createGraphSim('bfs'); },
    quicksort: createQuickSortSim,
    maze: createMazeSim,
    life: createLifeSim,
    system: createSystemSim,
    neural: createNeuralSim,
    fourier: createFourierSim,
    orbit: createOrbitSim,
    synth: createSynthSim,
    boids: createBoidsSim,
    chaos: createChaosSim,
    fractal: createFractalSim,
    ripple: createRippleSim,
  };

  window.initStudioLab = function initStudioLab() {
    if (activeCleanup) {
      activeCleanup();
      activeCleanup = null;
    }

    var canvas = document.getElementById('algo-graph-canvas');
    if (!canvas) return;
    var ctx = canvas.getContext('2d');
    if (!ctx) return;

    var titleEl = document.getElementById('algo-lab-title');
    var readoutEl = document.getElementById('algo-graph-readout');
    var badgeEl = document.getElementById('algo-graph-complexity');
    var modeBtns = Array.prototype.slice.call(document.querySelectorAll('[data-algo-mode]'));
    var regenBtn = document.querySelector('[data-algo-regen]');
    var shuffleLabBtn = document.querySelector('[data-algo-random]');

    var currentKey = 'dijkstra';
    var sim = FACTORIES.dijkstra();
    var rafId = null;
    var lastTs = 0;
    var lastReadoutTs = 0;
    var destroyed = false;

    function syncMeta() {
      if (titleEl) titleEl.textContent = sim.title;
      if (badgeEl) badgeEl.textContent = sim.badge;
      if (readoutEl) readoutEl.textContent = sim.readout();
    }

    function switchMode(key) {
      if (!FACTORIES[key]) return;
      currentKey = key;
      sim = FACTORIES[key]();
      modeBtns.forEach(function (b) {
        var active = b.getAttribute('data-algo-mode') === key;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      syncMeta();
    }

    function resize() {
      var rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function loop(ts) {
      if (destroyed) return;
      var rect = canvas.getBoundingClientRect();
      if (rect.width && rect.height) {
        var dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
        lastTs = ts;
        ctx.clearRect(0, 0, rect.width, rect.height);
        sim.draw(ctx, rect.width, rect.height, dt);
        if (ts - lastReadoutTs > 180) {
          lastReadoutTs = ts;
          if (readoutEl) readoutEl.textContent = sim.readout();
        }
      }
      rafId = requestAnimationFrame(loop);
    }

    function coords(e) {
      var r = canvas.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top, w: r.width, h: r.height };
    }

    function onMove(e) {
      var c = coords(e);
      var cur = sim.onMove ? sim.onMove(c.x, c.y, c.w, c.h) : 'default';
      canvas.style.cursor = cur || 'default';
    }
    function onDown(e) {
      var c = coords(e);
      if (sim.onDown) sim.onDown(c.x, c.y, c.w, c.h);
      if (readoutEl) readoutEl.textContent = sim.readout();
    }
    function onUp() {
      if (sim.onUp) sim.onUp();
    }

    modeBtns.forEach(function (btn) {
      btn.onclick = function () { switchMode(btn.getAttribute('data-algo-mode')); };
    });
    if (regenBtn) {
      regenBtn.onclick = function () {
        if (sim.reset) sim.reset();
        syncMeta();
      };
    }
    if (shuffleLabBtn) {
      shuffleLabBtn.onclick = function () {
        var keys = Object.keys(FACTORIES).filter(function (k) { return k !== currentKey; });
        switchMode(keys[Math.floor(Math.random() * keys.length)]);
      };
    }

    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerdown', onDown);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('resize', resize);

    resize();
    syncMeta();
    rafId = requestAnimationFrame(loop);

    activeCleanup = function () {
      destroyed = true;
      if (rafId) cancelAnimationFrame(rafId);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('resize', resize);
    };
  };

  /* ========================================================================
   * Homepage Real-Data Knowledge Constellation (Force-Directed Full Star Map)
   * ======================================================================== */
  var constellationCleanup = null;

  window.initKnowledgeConstellation = function initKnowledgeConstellation(statsPromise) {
    if (constellationCleanup) {
      constellationCleanup();
      constellationCleanup = null;
    }

    var canvas = document.getElementById('studio-constellation-canvas');
    if (!canvas || !statsPromise) return;
    var ctx = canvas.getContext('2d');
    if (!ctx) return;
    var readout = document.getElementById('studio-constellation-readout');

    var destroyed = false;
    var rafId = null;
    var nodes = [];
    var edges = [];
    var hoverNode = null;
    var dragNode = null;
    var didDrag = false;
    var summaryText = '悬停查看关联 · 拖动任意节点 · 点击星体直达文章或专题';
    var time = 0;
    var width = 1100;
    var height = 420;

    function resize() {
      var rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      width = rect.width;
      height = rect.height;
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function layoutNodes(data) {
      var cData = data && data.constellation;
      if (!cData) return;
      nodes = [];
      edges = [];
      var byId = {};
      var cats = cData.categories || [];
      var tags = cData.tags || [];
      var posts = cData.posts || [];

      summaryText = cats.length + ' 专题 · ' + tags.length + ' 标签 · ' + posts.length + ' 篇笔记（随每次构建自动更新 · 可拖动/点击）';
      if (readout) readout.textContent = summaryText;

      // 1. Place Category Suns evenly across an inner ellipse
      cats.forEach(function (c, i) {
        var ang = (i / Math.max(1, cats.length)) * Math.PI * 2 - Math.PI / 2;
        var rx = width * 0.28;
        var ry = height * 0.28;
        var nd = {
          id: 'cat:' + c.name,
          label: c.name,
          shortLabel: c.name.length > 9 ? c.name.slice(0, 8) + '…' : c.name,
          count: c.count,
          path: c.name === 'movies' ? '/movies/' : c.path,
          kind: 'cat',
          x: width / 2 + Math.cos(ang) * rx,
          y: height / 2 + Math.sin(ang) * ry,
          vx: 0,
          vy: 0,
          phase: i * 1.1,
          r: Math.min(18, 9.5 + Math.sqrt(c.count) * 1.4),
        };
        nodes.push(nd);
        byId[nd.id] = nd;
      });

      // 2. Place Tag Planets near their linked category
      tags.forEach(function (t, i) {
        var parentEdge = (cData.edges || []).find(function (e) { return e.to === 'tag:' + t.name; });
        var parent = parentEdge ? byId[parentEdge.from] : null;
        var ang = (i / Math.max(1, tags.length)) * Math.PI * 2 + 0.35;
        var x = parent ? parent.x + Math.cos(ang) * 76 : (width / 2 + Math.cos(ang) * width * 0.36);
        var y = parent ? parent.y + Math.sin(ang) * 62 : (height / 2 + Math.sin(ang) * height * 0.36);
        var nd = {
          id: 'tag:' + t.name,
          label: '#' + t.name,
          shortLabel: '#' + (t.name.length > 7 ? t.name.slice(0, 6) + '…' : t.name),
          count: t.count,
          path: t.path,
          kind: 'tag',
          x: Math.min(width - 40, Math.max(40, x)),
          y: Math.min(height - 32, Math.max(32, y)),
          vx: 0,
          vy: 0,
          phase: i * 0.7 + 1.5,
          r: Math.min(9.5, 5.5 + Math.sqrt(t.count) * 0.9),
        };
        nodes.push(nd);
        byId[nd.id] = nd;
      });

      (cData.edges || []).forEach(function (e) {
        if (byId[e.from] && byId[e.to]) {
          edges.push({ a: byId[e.from], b: byId[e.to], kind: 'cat-tag', rest: 72 });
        }
      });

      // 3. Place ALL Blog Posts as orbiting mini-stars attached to their tag or category
      posts.forEach(function (p, i) {
        var anchor = (p.tag && byId[p.tag]) || (p.cat && byId[p.cat]) || nodes[i % Math.max(1, cats.length)];
        var ang = (i * 2.39996) % (Math.PI * 2); // golden angle spiral
        var dist = 28 + (i % 5) * 11;
        var x = anchor ? anchor.x + Math.cos(ang) * dist : width * (0.15 + Math.random() * 0.7);
        var y = anchor ? anchor.y + Math.sin(ang) * dist : height * (0.15 + Math.random() * 0.7);
        var nd = {
          id: p.id,
          label: p.title,
          date: p.date,
          path: p.path,
          kind: 'post',
          x: Math.min(width - 24, Math.max(24, x)),
          y: Math.min(height - 24, Math.max(24, y)),
          vx: 0,
          vy: 0,
          phase: i * 0.5,
          r: 3.4,
        };
        nodes.push(nd);
        byId[nd.id] = nd;
        if (anchor) {
          edges.push({ a: anchor, b: nd, kind: 'post', rest: 40 });
        }
      });

      // 4. Pre-relax with force simulation so clusters settle cleanly without overlap
      for (var iter = 0; iter < 95; iter++) {
        tickPhysics(0.85);
      }
    }

    function tickPhysics(damping) {
      var n = nodes.length;
      for (var i = 0; i < n; i++) {
        var a = nodes[i];
        if (a === dragNode) continue;
        // Soft gravity toward center
        a.vx += (width / 2 - a.x) * (a.kind === 'cat' ? 0.0022 : 0.0005);
        a.vy += (height / 2 - a.y) * (a.kind === 'cat' ? 0.0032 : 0.0008);

        for (var j = i + 1; j < n; j++) {
          var b = nodes[j];
          var dx = b.x - a.x;
          var dy = b.y - a.y;
          var d2 = dx * dx + dy * dy + 1;
          var minDist = (a.kind === 'cat' && b.kind === 'cat') ? 135 : ((a.kind !== 'post' && b.kind !== 'post') ? 68 : 26);
          if (d2 < minDist * minDist) {
            var d = Math.sqrt(d2);
            var rep = ((minDist - d) / minDist) * (a.kind === 'post' && b.kind === 'post' ? 0.45 : 1.15);
            var fx = (dx / d) * rep;
            var fy = (dy / d) * rep;
            if (a !== dragNode) { a.vx -= fx; a.vy -= fy; }
            if (b !== dragNode) { b.vx += fx; b.vy += fy; }
          }
        }
      }

      edges.forEach(function (e) {
        var dx = e.b.x - e.a.x;
        var dy = e.b.y - e.a.y;
        var d = Math.max(1, Math.hypot(dx, dy));
        var k = e.kind === 'post' ? 0.032 : 0.024;
        var f = (d - e.rest) * k;
        var fx = (dx / d) * f;
        var fy = (dy / d) * f;
        if (e.a !== dragNode) { e.a.vx += fx * 0.4; e.a.vy += fy * 0.4; }
        if (e.b !== dragNode) { e.b.vx -= fx; e.b.vy -= fy; }
      });

      var padX = 46;
      var padY = 30;
      for (var m = 0; m < n; m++) {
        var nd = nodes[m];
        if (nd === dragNode) continue;
        nd.vx *= damping;
        nd.vy *= damping;
        nd.x = Math.min(width - padX, Math.max(padX, nd.x + nd.vx));
        nd.y = Math.min(height - padY, Math.max(padY, nd.y + nd.vy));
      }
    }

    function draw() {
      if (destroyed) return;
      var rect = canvas.getBoundingClientRect();
      if (rect.width && rect.height) {
        time += 0.016;
        if (dragNode) tickPhysics(0.8);
        var p = palette();
        ctx.clearRect(0, 0, width, height);
        drawDotGrid(ctx, width, height, p.grid);

        var connected = new Set();
        if (hoverNode) {
          connected.add(hoverNode.id);
          edges.forEach(function (e) {
            if (e.a === hoverNode) connected.add(e.b.id);
            if (e.b === hoverNode) connected.add(e.a.id);
          });
        }

        // Draw edges
        edges.forEach(function (e) {
          var hi = hoverNode && (e.a === hoverNode || e.b === hoverNode);
          ctx.beginPath();
          ctx.moveTo(e.a.x, e.a.y);
          ctx.lineTo(e.b.x, e.b.y);
          ctx.strokeStyle = hi ? p.accent : p.edge;
          ctx.globalAlpha = hoverNode ? (hi ? 0.85 : 0.09) : (e.kind === 'post' ? 0.35 : 0.6);
          ctx.lineWidth = hi ? 1.6 : (e.kind === 'post' ? 0.8 : 1.1);
          ctx.stroke();
        });
        ctx.globalAlpha = 1;

        // Draw post stars first, then tags, then category suns on top
        var order = ['post', 'tag', 'cat'];
        order.forEach(function (kind) {
          nodes.forEach(function (nd) {
            if (nd.kind !== kind) return;
            var drift = reducedMotion() || nd === dragNode ? 0 : 1;
            var x = nd.x + Math.sin(time * 0.9 + nd.phase) * (kind === 'post' ? 1.8 : 2.5) * drift;
            var y = nd.y + Math.cos(time * 0.8 + nd.phase) * (kind === 'post' ? 1.5 : 2.0) * drift;
            var isH = hoverNode === nd;
            var dimmed = hoverNode && !connected.has(nd.id);
            ctx.globalAlpha = dimmed ? 0.18 : 1;

            if (isH || kind === 'cat') {
              ctx.beginPath();
              ctx.arc(x, y, nd.r + (isH ? 6 : 3.5), 0, Math.PI * 2);
              ctx.fillStyle = kind === 'cat' ? p.accentGlow : (kind === 'tag' ? p.sageGlow : p.accentGlow);
              ctx.fill();
            }

            ctx.beginPath();
            ctx.arc(x, y, isH ? nd.r + 1.5 : nd.r, 0, Math.PI * 2);
            if (kind === 'cat') {
              ctx.fillStyle = p.accent;
              ctx.fill();
            } else if (kind === 'tag') {
              ctx.fillStyle = p.surface;
              ctx.fill();
              ctx.lineWidth = isH ? 2 : 1.4;
              ctx.strokeStyle = isH ? p.accent : p.sage;
              ctx.stroke();
            } else {
              ctx.fillStyle = isH ? p.accent : p.amber;
              ctx.fill();
            }

            if (kind === 'cat' || (kind === 'tag' && (isH || nd.count >= 2))) {
              ctx.font = (kind === 'cat' ? '600 11.5px ' : '500 10px ') + '"PingFang SC", "Microsoft YaHei", sans-serif';
              ctx.textAlign = 'center';
              ctx.textBaseline = 'top';
              ctx.fillStyle = isH ? p.accent : (kind === 'cat' ? p.ink : p.muted);
              ctx.fillText(isH ? nd.label : nd.shortLabel, x, y + nd.r + 4);
            }
          });
        });
        ctx.globalAlpha = 1;

        // Floating tooltip pill for hovered post star
        if (hoverNode && hoverNode.kind === 'post') {
          var tip = hoverNode.label.length > 34 ? hoverNode.label.slice(0, 33) + '…' : hoverNode.label;
          ctx.font = '500 11.5px "PingFang SC", "Microsoft YaHei", sans-serif';
          var tw = ctx.measureText(tip).width + 20;
          var th = 26;
          var tx = Math.min(width - tw - 10, Math.max(10, hoverNode.x - tw / 2));
          var ty = Math.max(10, hoverNode.y - th - 12);
          ctx.fillStyle = p.ink;
          ctx.beginPath();
          if (ctx.roundRect) ctx.roundRect(tx, ty, tw, th, 6);
          else ctx.rect(tx, ty, tw, th);
          ctx.fill();
          ctx.fillStyle = p.inverse;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(tip, tx + tw / 2, ty + th / 2 + 0.5);
        }
      }
      rafId = requestAnimationFrame(draw);
    }

    function hit(clientX, clientY) {
      var rect = canvas.getBoundingClientRect();
      var x = clientX - rect.left;
      var y = clientY - rect.top;
      // Check categories & tags first, then post stars
      for (var i = nodes.length - 1; i >= 0; i--) {
        var nd = nodes[i];
        var dx = x - nd.x;
        var dy = y - nd.y;
        var r = Math.max(9, nd.r + 5);
        if (dx * dx + dy * dy <= r * r) return nd;
      }
      return null;
    }

    function onMove(e) {
      var rect = canvas.getBoundingClientRect();
      if (dragNode) {
        didDrag = true;
        dragNode.x = Math.min(width - 24, Math.max(24, e.clientX - rect.left));
        dragNode.y = Math.min(height - 24, Math.max(24, e.clientY - rect.top));
        dragNode.vx = 0;
        dragNode.vy = 0;
        canvas.style.cursor = 'grabbing';
        return;
      }
      hoverNode = hit(e.clientX, e.clientY);
      canvas.style.cursor = hoverNode ? 'pointer' : 'default';
      if (readout) {
        if (!hoverNode) {
          readout.textContent = summaryText;
        } else if (hoverNode.kind === 'post') {
          readout.textContent = '★ 笔记：' + hoverNode.label + ' (' + (hoverNode.date || '') + ') · 点击阅读 ↗';
        } else {
          readout.textContent = hoverNode.label + ' · 共 ' + hoverNode.count + ' 篇笔记 · 可拖动或点击进入专题 ↗';
        }
      }
    }

    function onDown(e) {
      var target = hit(e.clientX, e.clientY);
      didDrag = false;
      if (target) dragNode = target;
    }

    function onUp() {
      if (dragNode && !didDrag && dragNode.path) {
        var path = dragNode.path;
        dragNode = null;
        if (window.pjax && typeof window.pjax.loadUrl === 'function') {
          window.pjax.loadUrl(path);
        } else {
          window.location.href = path;
        }
        return;
      }
      dragNode = null;
    }

    resize();
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerdown', onDown);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('resize', resize);

    statsPromise.then(function (data) {
      if (destroyed) return;
      layoutNodes(data);
      rafId = requestAnimationFrame(draw);
    });

    constellationCleanup = function () {
      destroyed = true;
      if (rafId) cancelAnimationFrame(rafId);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('resize', resize);
    };
  };
})();
