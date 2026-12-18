/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

// Loaded into private Python globals. The recorder uses only inspected built-in types and
// sends plain bounded observations. The host must still treat the worker as untrusted.
export const traceRecorder = String.raw`
import dis
import itertools
import json
import sys
import types
from importlib.machinery import PathFinder, SourceFileLoader
from io import BytesIO
from tokenize import detect_encoding
from types import CodeType
from weakref import ref

# Keep the observer independent of ordinary learner rebinding of these names.
type, id, len, repr, str = type, id, len, repr, str
first_items = itertools.islice
opnames = tuple(dis.opname)
class_name = type.__dict__["__name__"].__get__

def preview(value, depth=0, ancestors=()):
    kind = type(value)
    if kind is str:
        label = repr(value[:32])
        complete = len(value) <= 32 and len(label) <= 100
        return label[:100], complete
    if kind is int and value.bit_length() > 300:
        return "<large integer>", False
    if kind is int or kind is float or kind is bool or value is None:
        return repr(value), True
    if kind is not list and kind is not tuple and kind is not dict and kind is not set and kind is not frozenset:
        return "<object>", False
    token = id(value)
    if token in ancestors:
        return "<cycle>", False
    if depth == 2:
        return "<container, " + str(len(value)) + " items>", False
    path = ancestors + (token,)
    complete = len(value) <= 3
    items = []
    if kind is dict:
        for key, item in first_items(value.items(), 3):
            key_text, key_complete = preview(key, depth + 1, path)
            text, item_complete = preview(item, depth + 1, path)
            items.append(key_text + ": " + text)
            complete = complete and key_complete and item_complete
    else:
        for item in first_items(value, 3):
            text, item_complete = preview(item, depth + 1, path)
            items.append(text)
            complete = complete and item_complete
    if len(value) > 3:
        items.append("…")
    if kind is list:
        label = "[" + ", ".join(items) + "]"
    elif kind is tuple:
        label = "(" + ", ".join(items) + (",)" if len(value) == 1 else ")")
    elif kind is set:
        label = "{" + ", ".join(items) + "}" if value else "set()"
    elif kind is frozenset:
        label = "frozenset({" + ", ".join(items) + "})" if value else "frozenset()"
    else:
        label = "{" + ", ".join(items) + "}"
    return label[:100], complete and len(label) <= 100

def compiled_bodies(entry_code):
    pending = [entry_code]
    while pending:
        current = pending.pop()
        yield current
        pending.extend(item for item in current.co_consts if type(item) is CodeType)

def single_codes(entry_code):
    bodies = {id(code): code for code in first_items(compiled_bodies(entry_code), 1024)}
    return lambda code: (0, None) if bodies.get(id(code)) is code else None

def project_codes(filenames, entry_code, entry):
    approved = {}
    for source, name in enumerate(filenames):
        with open(name, "rb") as file:
            contents = file.read()
        encoding, _ = detect_encoding(BytesIO(contents).readline)
        if encoding not in ("utf-8", "utf-8-sig"):
            raise ValueError("Recording supports UTF-8 Python sources")
        approved[name] = (source, contents)

    registered = {}
    module = 0

    def register(code, source):
        nonlocal module
        if module >= 1025:
            return
        module += 1
        for current in compiled_bodies(code):
            if len(registered) == 1024:
                break
            key = id(current)
            def expired(old_reference, key=key):
                current = registered.get(key)
                if current is not None and current[0] is old_reference:
                    del registered[key]
            registered[key] = (ref(current, expired), source, module)

    register(entry_code, approved[entry][0])

    class SelectedLoader(SourceFileLoader):
        def get_code(self, fullname):
            name = self.get_filename(fullname)
            contents = self.get_data(name)
            code = self.source_to_code(contents, name)
            source, original = approved[name]
            if contents == original:
                register(code, source)
            return code

    class SelectedFinder:
        def find_spec(self, fullname, path=None, target=None):
            spec = PathFinder.find_spec(fullname, path, target)
            if spec is not None and type(spec.loader) is SourceFileLoader and spec.origin in approved:
                spec.loader = SelectedLoader(fullname, spec.origin)
            return spec

    # Retain the original finder order and delegation. Only an authorised
    # source loader can attach a code object to a captured source.
    sys.meta_path[sys.meta_path.index(PathFinder)] = SelectedFinder()

    def locate(code):
        identity = registered.get(id(code))
        if identity is not None and identity[0]() is code:
            return identity[1:]
        return None

    return locate

def begin_trace(locate, emit, show_limit=lambda: None, project=False):
    if sys.gettrace() is not None:
        raise RuntimeError("Python tracing is already active")
    active = {}
    next_invocation = 0
    count = 0
    limit = False
    reported_gap = False
    encoding = json.dumps
    settrace = sys.settrace
    gettrace = sys.gettrace

    def summary(value):
        kind = type(value)
        # The project view uses opaque text and container previews. A learner
        # can still explicitly print selected data through ordinary output.
        if project and kind is str:
            return "<text>", False
        if project and (kind is list or kind is tuple or kind is dict or kind is set or kind is frozenset):
            return "<container, " + str(len(value)) + " items>", False
        return preview(value)

    def capture(namespace, scope, allowance, aliases):
        bindings = []
        omitted = False
        # Bound visits as well as accepted entries. A large namespace can contain
        # arbitrary non-string keys. Only exact string keys are used.
        for name, value in first_items(namespace.items(), 64):
            if type(name) is not str or name.startswith("__"):
                continue
            if len(name) > 80 or len(bindings) == allowance:
                omitted = True
                continue
            kind = type(value)
            text, complete = summary(value)
            alias = None
            if kind is not str and kind is not int and kind is not bool and kind is not float and value is not None:
                alias = aliases.setdefault(id(value), len(aliases) + 1)
            bindings.append((scope, name, text, complete, alias))
        return bindings, omitted or len(namespace) > 64

    def observe(frame, event, argument):
        nonlocal next_invocation, count, limit, reported_gap
        location = locate(frame.f_code)
        gap = location is None
        if gap:
            if not project or event != "call" or reported_gap or frame.f_back is None:
                return None
            frame = frame.f_back
            if id(frame) not in active:
                return None
            reported_gap = True
        else:
            reported_gap = False
        key = id(frame)
        if event == "call" and not gap:
            if next_invocation >= 200:
                limit = True
                settrace(None)
                active.clear()
                show_limit()
                return None
            next_invocation += 1
            active[key] = (next_invocation, location)
        if frame.f_lineno < 1 or key not in active:
            return observe
        stack = []
        caller = frame
        while caller is not None and len(stack) < 8:
            call = active.get(id(caller))
            if call is None or caller.f_lineno < 1:
                break
            invocation, (caller_source, module) = call
            row = (invocation, caller_source, caller.f_lineno, caller.f_code.co_name[:80])
            stack.append(row if module is None else row + (module,))
            caller = caller.f_back
        aliases = {}
        if gap:
            event = "gap"
            local, global_, local_omitted, global_omitted = [], [], True, True
        else:
            module = frame.f_globals is frame.f_locals
            local, local_omitted = ([], False) if module else capture(frame.f_locals, "local", 8, aliases)
            global_, global_omitted = capture(frame.f_globals, "global", 12 - len(local), aliases)
        detail = None
        if event == "exception":
            # Obtain the actual exception class name without invoking a metaclass hook.
            detail = class_name(argument[0])[:80]
        elif event == "return":
            index = frame.f_lasti
            opcode = opnames[frame.f_code.co_code[index]] if index >= 0 else ""
            if opcode == "YIELD_VALUE":
                event = "yield"
                detail = summary(argument)[0]
            elif opcode in ("RETURN_VALUE", "RETURN_CONST"):
                detail = summary(argument)[0]
            else:
                event = "unwind"
            # Assign a new segment on generator resumption. Do not retain frames
            # or use an address as durable identity after a frame leaves the stack.
            del active[key]
        count += 1
        accepted = emit(encoding([event, stack, local + global_, local_omitted,
                                  global_omitted, gap or caller is not None, detail], separators=(",", ":")))
        if count >= 200 or not accepted:
            limit = True
            settrace(None)
            active.clear()
            show_limit()
            return None
        return None if gap else observe

    def finish():
        interrupted = gettrace() is not observe
        settrace(None)
        active.clear()
        if limit:
            return "limit"
        return "interrupted" if interrupted else "complete"

    settrace(observe)
    return finish
`;
