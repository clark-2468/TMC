/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

// Fixed programmes only. No editor, URL or command-line input.
export const fixtures = {
	trace: `# café 🐍
score = 1
score = score + 2
alias = shared = [score]
copy = list(shared)
shared.append(shared)
del copy
def recurse(n):
    score = n
    if n:
        return recurse(n - 1)
    raise ValueError("fixture")
def generate():
    yield score
    return 9
try:
    recurse(2)
except ValueError:
    caught = True
g = generate()
seen = next(g)
try:
    next(g)
except StopIteration:
    finished = True
print(seen)
`,
	traceObjects: `class Opaque:
    def __repr__(self): raise AssertionError("repr invoked")
    def __eq__(self, other): raise AssertionError("equality invoked")
    def __iter__(self): raise AssertionError("iteration invoked")
    @property
    def value(self): raise AssertionError("property invoked")
obj = Opaque()
alias = obj
cycle = []
cycle.append(cycle)
big = 1 << 100000
text = "🐍" * 1000
print("inspected")
`,
	traceExceptionType: `class Meta(type):
    @property
    def __name__(cls): raise AssertionError("name hook invoked")
class Failure(Exception, metaclass=Meta): pass
try:
    raise Failure()
except Failure:
    print("caught")
`,
	basics: `import sys
x = 7
def double(n):
    return 2 * n
class Counter:
    def total(self):
        return sum(double(n) for n in range(x) if n % 2 == 0)
print(Counter().total())
print("warning", file=sys.stderr)
print(__name__, __file__)
print("fresh" if "previous" not in globals() else "stale")
previous = True
`,
	input: `assert "ask" not in globals() and "Console" not in globals()
sys = 3
ask = run_sync = None
print(input("Name? ") + " ✓")
`,
	error: `def divide():
    return 1 / 0
divide()
`,
	spin: `print("started", flush=True)
while True:
    pass
`,
	output: `print("é" * 40000, end="", flush=True)`,
	memory: `import sys
try:
    bytearray(sys.maxsize + 1)
except (MemoryError, OverflowError):
    print("allocation rejected")
`,
	authority: `import js, os
for name in ("document", "fetch", "indexedDB", "localStorage", "postMessage"):
    assert not hasattr(js, name), name
assert not os.path.exists("/other-project")
print("restricted")
`
};
