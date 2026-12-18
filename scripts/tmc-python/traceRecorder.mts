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

def begin_trace(sources, emit, show_limit=lambda: None):
    if sys.gettrace() is not None:
        raise RuntimeError("Python tracing is already active")
    active = {}
    next_invocation = 0
    count = 0
    limit = False
    encoding = json.dumps
    settrace = sys.settrace
    gettrace = sys.gettrace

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
            text, complete = preview(value)
            kind = type(value)
            alias = None
            if kind is not str and kind is not int and kind is not bool and kind is not float and value is not None:
                alias = aliases.setdefault(id(value), len(aliases) + 1)
            bindings.append((scope, name, text, complete, alias))
        return bindings, omitted or len(namespace) > 64

    def observe(frame, event, argument):
        nonlocal next_invocation, count, limit
        source = sources.get(frame.f_code.co_filename)
        if source is None:
            return None
        key = id(frame)
        if event == "call":
            if next_invocation >= 200:
                limit = True
                settrace(None)
                active.clear()
                show_limit()
                return None
            next_invocation += 1
            active[key] = next_invocation
        if frame.f_lineno < 1 or key not in active:
            return observe
        stack = []
        caller = frame
        while caller is not None and len(stack) < 8:
            caller_source = sources.get(caller.f_code.co_filename)
            invocation = active.get(id(caller))
            if caller_source is None or invocation is None or caller.f_lineno < 1:
                break
            stack.append((invocation, caller_source, caller.f_lineno, caller.f_code.co_name[:80]))
            caller = caller.f_back
        aliases = {}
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
                detail = preview(argument)[0]
            elif opcode in ("RETURN_VALUE", "RETURN_CONST"):
                detail = preview(argument)[0]
            else:
                event = "unwind"
            # Assign a new segment on generator resumption. Do not retain frames
            # or use an address as durable identity after a frame leaves the stack.
            del active[key]
        count += 1
        accepted = emit(encoding([event, stack, local + global_, local_omitted,
                                  global_omitted, caller is not None, detail], separators=(",", ":")))
        if count >= 200 or not accepted:
            limit = True
            settrace(None)
            active.clear()
            show_limit()
            return None
        return observe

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
