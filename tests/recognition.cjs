// Run from the checkout with node tests/recognition.cjs
const fs = require('node:fs'),
  vm = require('node:vm'),
  assert = require('node:assert/strict')
const src = f => fs.readFileSync('dist/' + f + '.js', 'utf8')
const env = {
  scale: 1,
  snapLines: true,
  fr: true,
  radius: 8,
  drag: {},
  current: () => env.page,
  controls() {},
  layout() {},
  toast(t) {
    throw Error(t)
  }
}
vm.createContext(env)
vm.runInContext(
  src('board').split(/const room\s*=/)[0] +
    src('geometry') +
    src('math') +
    src('plot') +
    "\nvar rootKey='test:',readLocal=()=>null,writeLocal=()=>true\n" +
    src('geo') +
    src('geo-window') +
    src('geo-calc'),
  env
)
const {
  plotCompile,
  graphCurve,
  penSample,
  straighten,
  distSegment,
  hits,
  sweepSquare,
  eraseAt,
  equation,
  plainLatex,
  formulaBox
} = env
const f = {}
assert.equal(penSample(f, [1, 7, 0.35], 0, 0)[1], 7)
assert.equal(penSample(f, [2, 6, 0.45], 8, 0)[1], 6)
let noise = 0
for (let i = 2; i < 80; i++) {
  const y = penSample(f, [i * 4, 6 + (i % 2 ? 1 : -1), 0.6], i * 8, 0.6)?.[1]
  if (i > 10 && y != null) noise += Math.abs(y - 6)
}
assert(noise < 40)
const ball = {}
penSample(ball, [0, 0, 0.5], 0, 0.5)
assert.equal(penSample(ball, [1.5, 1, 0.5], 8, 0.5), null)
assert.equal(penSample(ball, [2, -1.5, 0.5], 16, 0.5), null)
const out = penSample(ball, [10, 0, 0.5], 24, 0.5)
assert(out && out[0] > 5 && out[0] < 7.6)
assert.equal(straighten([0, 5], [200, 9])[1], 5)
assert.equal(straighten([1, 0], [4, 200])[0], 1)
assert.equal(straighten([0, 0], [100, 25])[1], 25)
assert.equal(straighten([0, 0], [100, 25], true)[1], 0)
env.snapLines = false
assert.equal(straighten([1, 0], [4, 200])[0], 4)
assert.equal(distSegment(2, 7, [0, 0], [5, 0]), 7)
const one = {
  type: 'line',
  pts: [
    [0, 0],
    [200, 0]
  ],
  w: 2
}
for (const r of [8, 18, 32]) {
  assert(hits([100, r + 1], one, r))
  assert(!hits([100, r + 1.1], one, r))
  const shape = {
    ...one,
    type: 'rect',
    pts: [
      [0, 0],
      [150, 100]
    ]
  }
  assert(hits([70, 100], shape, r))
  assert(!hits([70, 50], shape, r))
  assert(!hits([75, 50], { ...shape, type: 'circle' }, r))
  let q
  sweepSquare(
    {
      fillRect(...z) {
        q = z
      }
    },
    [[50, 50]],
    r * 2
  )
  assert.deepEqual(q, [50 - r, 50 - r, r * 2, r * 2])
}
env.page = {
  kind: 'blank',
  items: [
    one,
    {
      ...one,
      pts: [
        [0, 50],
        [100, 50]
      ]
    }
  ]
}
eraseAt([40, -10])
eraseAt([40, 85])
assert.equal(env.page.items.length, 0)
assert.equal(plainLatex('√(x) + 1/2'), '\\sqrt{x} + \\frac{1}{2}')
assert.equal(equation({ h: 2, k: -3, a: 1 }), 'f(x) = (x - 2)^{2} - 3')
env.mathEditor = (...a) => (env.result = a)
env.page = { kind: 'example', items: [one, { type: 'text', text: 'a + b', pts: [[300, 40]], w: 3 }] }
formulaBox([-20, -30], [210, 25])
assert.equal(env.result[2].length, 1)
assert(env.result[3].includes('a') && env.result[3].includes('x'))
formulaBox([270, 0], [440, 70])
assert.equal(env.result[0], 'a + b')

// Function plotting: GeoGebra and LaTeX syntax
const val = (src, x) => plotCompile(src).f(x)
assert.equal(val('sign(x)', -2), -1)
assert.equal(val('sgn(x)', 3), 1)
assert.equal(val('x^2-3', 2), 1)
assert.equal(val('2x+1', 3), 7)
assert.equal(val('f(x) = |x-1|', -1), 2)
assert.equal(val('\\frac{1}{x}', 4), 0.25)
assert.equal(val('\\sqrt{x}', 9), 3)
assert.equal(val('\\sqrt[3]{x}', -8), -2)
assert.equal(val('x^(1/3)', -8), -2)
assert.equal(val('e^(-x)', 0), 1)
assert.equal(val('\\left(x+1\\right)^{2}', 1), 4)
assert.equal(val('2,5x', 2), 5)
assert.equal(val('max(x,1)', 0), 1)
assert(Math.abs(val('\\sin^{2}x', Math.PI / 2) - 1) < 1e-12)
assert(Math.abs(val('sin x cos x', 1) - Math.sin(1) * Math.cos(1)) < 1e-12)
assert.equal(val('y=x²', 3), 9)
assert.equal(val('log(2,8)', 0), 3)
assert.equal(plotCompile('ln(e)').usesX, false)
for (const bad of ['x+', 'a*x', 'x^2+1=0', '(x', '\\foo{x}']) assert.throws(() => plotCompile(bad))
const signGraph = {
  type: 'graph',
  src: 'sign(x)',
  pts: [
    [0, 0],
    [440, 330]
  ],
  xr: [-5.5, 5.5],
  w: 2.8
}
assert.equal(graphCurve(signGraph).filter(p => p.length > 1).length, 2)
assert.equal(graphCurve({ ...signGraph, src: 'x^2' }).length, 1)
// LaTeX brackets are tidied without changing the function
for (const t of [
  '\\frac{1}{x}',
  '2\\frac{1}{x}',
  '\\frac{x+1}{x-1}',
  '\\frac{1}{2x}',
  '\\frac{1}{x}^2',
  '3\\frac{x}{2}+1'
]) {
  const raw = env.plotText(t),
    tidy = env.plotTidy(raw)
  for (const x of [0.7, -2.2, 3.1]) assert(Math.abs(plotCompile(raw).f(x) - plotCompile(tidy).f(x)) < 1e-12, t)
}
assert.equal(env.plotLabel(env.plotText('x^{2}-3')), 'x²−3')
assert.equal(env.plotTidy(env.plotText('\\frac{1}{x}')), '1/x')
// Grapher: parsing, names, references, values
const { geoParse, geoPut, geoValue, geoResolve, geoDefinition } = env
const G = () => vm.runInContext('geoState', env)
const put = t => geoPut(geoParse(t))
assert.equal(put('f(x)=x^2-3').name, 'f')
assert.equal(put('2x+1').name, 'g')
assert.equal(put('A=(1,5 ; 2)').x, 1.5)
assert.equal(put('(3;-1)').name, 'B')
assert.equal(put('(4.5, 2)').x, 4.5)
assert.throws(() => put('Segment(A, Z)'))
assert.throws(() => put('A=(0;0)'))
assert.throws(() => put('(1,5,2)'))
const geoVal = n =>
  geoValue(
    G().objs.find(o => o.name === n),
    geoResolve(G().objs)
  )
put('s=Segment(A, B)')
assert.equal(geoVal('s'), 'longueur ' + Math.hypot(1.5, 3).toFixed(2).replace('.', ','))
put('d=Droite(A, B)')
assert.equal(geoVal('d'), 'y = −2x + 5')
put('Cercle(A ; 2)')
assert.equal(geoVal('c'), '(x − 1,5)² + (y − 2)² = 4 · rayon 2')
put('P=Point(f ; 2)')
assert.equal(geoVal('P'), '(2 ; 1)')
assert.equal(put('x = 3').kind, 'xeq')
assert.equal(geoDefinition(put('h(x)=\\frac{1}{x}')), 'h(x) = 1/x')
geoPut(
  geoParse('k(x)=x^3'),
  G().objs.find(o => o.name === 'f')
)
assert.equal(G().objs.find(o => o.name === 'P').on, 'k', 'renaming a function keeps its points')
vm.runInContext("geoState.objs=geoState.objs.filter(o=>o.name!=='k')", env)
env.geoPrune()
assert.equal(
  G().objs.some(o => o.name === 'P'),
  false,
  'a point on a deleted function goes with it'
)
vm.runInContext("geoState.objs=geoState.objs.filter(o=>o.name!=='A')", env)
env.geoPrune()
assert.equal(G().objs.filter(o => ['s', 'd', 'c'].includes(o.name)).length, 0)
// Sliders, derivatives, integrals, tangents, computed points, renaming and merging
vm.runInContext('geoState.objs=[]', env)
const all = t => env.geoPutAll(geoParse(t)),
  near = (a, b, e = 1e-4) => assert(Math.abs(a - b) < e, a + ' ≠ ' + b)
assert.equal(put('a=2').kind, 'num')
put('f(x)=a x^2-1')
near(geoResolve(G().objs).fns.get('f')(3), 17)
G().objs.find(o => o.name === 'a').v = 1
near(geoResolve(G().objs).fns.get('f')(3), 8, 1e-9)
put('g(x)=Dérivée(f)')
near(geoResolve(G().objs).fns.get('g')(2), 4, 1e-3)
put("q(x)=f'(x)+1")
near(geoResolve(G().objs).fns.get('q')(1), 3, 1e-3)
assert.equal(all('a=3')[0].min, -5, 'typing a value keeps the slider range')
all('s=Intégrale(f ; 0 ; 3)')
assert.match(geoVal('s'), /^≈ 24 /)
all('\\int_{0}^{2} x\\,dx')
assert.match(geoVal(G().objs.at(-1).name), /^≈ 2 /)
assert.equal(env.texIntegral('s = \\int_0^5 \\ln(x+1)\\,dx').b, 5)
put('T=Tangente(1 ; f)')
assert.equal(geoVal('T'), 'y = 6x − 4')
G().objs.find(o => o.name === 'a').v = 1
const roots = all('Racine(f)')
assert.equal(roots.length, 2)
const xs = roots.map(r => geoResolve(G().objs).pts.get(r.name)[0]).sort((u, v) => u - v)
near(xs[0], -1)
near(xs[1], 1)
assert.equal(all('Extremum(f)').length, 1)
put('O=(0;0)')
put('R=(4;0)')
put('S=(4;3)')
assert.match(geoVal(all('Polygone(O, R, S)')[0].name), /^aire 6 · périmètre 12/)
assert.equal(geoVal(put('v=Vecteur(O, S)').name), '(4 ; 3) · norme 5')
const M = put('M=Milieu(O, R)')
assert.deepEqual([...geoResolve(G().objs).pts.get(M.name)], [2, 0])
assert.equal(env.geoDefinition(put('w(x)=Fonction(x^2 ; 0 ; a)')), 'w(x) = Fonction(x^2 ; 0 ; a)')
put('k=4')
geoPut(
  geoParse('b=4'),
  G().objs.find(o => o.name === 'a')
)
assert.equal(
  G()
    .objs.find(o => o.name === 'f')
    .src.replace(/\s/g, ''),
  'bx^2-1',
  'renaming a slider rewrites the functions'
)
const gA = {
  type: 'graph',
  objs: [{ kind: 'fn', name: 'f', src: 'x^2', color: '#1565c0' }],
  xr: [-5, 5],
  yc: 0,
  pts: [
    [0, 0],
    [100, 80]
  ]
}
const gB = {
  type: 'graph',
  objs: [
    { kind: 'fn', name: 'f', src: '2x', color: '#1565c0' },
    { kind: 'pt', name: 'A', on: 'f', x: 1, color: '#1565c0' }
  ],
  xr: [-5, 5],
  yc: 0,
  pts: [
    [0, 0],
    [100, 80]
  ]
}
env.graphMerge(gA, gB)
assert.equal(gA.objs.length, 3)
assert.equal(gA.objs[1].name, 'g')
assert.equal(gA.objs[2].on, 'g')
assert.notEqual(gA.objs[1].color, gA.objs[0].color)
// Splitting a merged graph gives back the two graphs as they were, side by side.
const parts = env.graphSplit(gA)
assert.equal(parts.length, 2)
assert.equal(JSON.stringify(parts[0].objs), JSON.stringify([{ kind: 'fn', name: 'f', src: 'x^2', color: '#1565c0' }]))
assert.equal(parts[1].objs[1].on, 'f', 'names come back')
assert.equal(JSON.stringify(parts[1].pts), '[[124,0],[224,80]]')
// A scene merged before parts were kept splits by groups of objects that refer to one another; sliders follow.
const old = {
  type: 'graph',
  xr: [-5, 5],
  yc: 0,
  pts: [
    [0, 0],
    [100, 80]
  ],
  objs: [
    { kind: 'num', name: 'a', v: 1 },
    { kind: 'fn', name: 'f', src: 'a x^2' },
    { kind: 'pt', name: 'A', on: 'f', x: 1 },
    { kind: 'fn', name: 'g', src: '2x' },
    { kind: 'tan', name: 'T', f: 'g', x: 1 }
  ]
}
const groups = env.graphSplit(old)
assert.equal(groups.length, 2)
assert.equal(groups[0].objs.map(o => o.name).join(), 'a,f,A')
assert.equal(groups[1].objs.map(o => o.name).join(), 'g,T')
assert.equal(
  env.graphSplit({
    type: 'graph',
    pts: [
      [0, 0],
      [1, 1]
    ],
    objs: [{ kind: 'fn', name: 'f', src: 'x' }]
  }),
  null
)
console.log(
  'PASS · smoothing, angles, geometry, masks, selection and formula context, function plotting, grapher, merge and split'
)
