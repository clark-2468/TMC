# TechMeCoding lesson format v2

Save the lesson as UTF-8 JSON, for example `python-variables.tmc.json`. Open it with **File → Import Instructions…**. The importer validates the file and opens it in Learning Mode with step navigation, checks and editable Python drafts.

## Teaching a beginner

Help learners read, explain, predict, write, adapt and debug Python independently. Assume no prior experience unless the source establishes prerequisites. Write in British English and retain exact Python spelling, API names and filenames. Teach the general rule first, then connect it to the task. State what the learner will be able to do in the objective. Introduce one idea per step, define unfamiliar words and explain any editor controls the learner needs. Give one concrete action and a way to tell whether it worked.

1. **Predict.** Use `instruction` to ask what will happen before the learner reads the example. Ask about a specific value, line or output.
2. **Explain.** Give a short, runnable example. Walk through the reasoning in execution order. Show where each value comes from, what changes and why. Connect the result to the prediction and address a likely misconception.
3. **Practise.** Ask the learner to change one thing in the draft and compare the result with their prediction. Use hints before solutions unless a solution is explicitly requested.
4. **Check independently.** Set a fresh task in `check` with an observable success criterion. Use this field for reflection or tasks with several valid solutions. Add an `exercise` only for a single unambiguous text answer. Checking normalises CRLF and CR to LF and trims both ends. Case and internal whitespace still matter.

Make each step self-contained. Supply all code and context needed for its questions. If a note reveals a prediction, ask about a changed input or the underlying rule instead. Specify the answer format, including punctuation or capitalisation where it matters. TMC compares text without running an answer or allowing numeric tolerance. Give a hint that teaches the rule.

### Converting a worksheet or lab

1. Read all supplied sheets, starter files, datasets, marking criteria and submission instructions. Map every required task and optional extension to its steps. Record prerequisites, dependencies, resources, filenames, function names, units, inputs, outputs and constraints.
2. Keep task references in titles or instructions. Preserve source order and explain any prerequisite moved earlier. Break long tasks into smaller steps, gradually withdrawing help as learners implement and test their own code. Respect source restrictions and the requested level of help. Use solution sheets to verify results. Leave assessed independent work for the learner.
3. Use closely related examples with different values. If Q3 asks for even numbers from 2 to 10, demonstrate odd numbers with `range(1, 8, 2)`. Ask which value comes last and why. In `check`, ask learners to solve Q3 and verify both endpoints and the gap between neighbours.
4. Produce one file per lab or coherent worksheet, such as `Lab-01.tmc.json`. Combine related tasks to fit the step and byte limits. If essential teaching still cannot fit, explain why and use the fewest clearly named parts. Reconcile the result with the task map.

### Missing material and local work

- Report missing sheets. Label any partial reconstruction and its limitations. Never invent task numbers, assessment requirements or experimental results.
- Label synthetic data clearly. Match known columns, types, units and file format. Embed small values or supply a separate sample file. Explain how to restore the real data. Distinguish sample outputs from verified source results.
- Prefer short, deterministic standard-library examples that run on desktop and web. Avoid interactive input, randomness, network calls, external packages, shell commands and file writes. When these are the subject of the lab, explain prerequisites and give safe local instructions or a self-contained alternative.
- Prefix local activities, missing-file dependencies and manual observations with `LOCAL:` in `instruction` or `check`. Identify required hardware, services or GUI access. Use `OPTIONAL:` for extensions. Both labels are plain text.

## Learning Mode

On desktop and web, a non-empty `lineNotes` array opens the annotated layout. The instruction comes first. The read-only **Worked example** pairs source lines with their explanations. The optional **Exercise** appears directly below the example, followed by **Explore execution and output** when an authored animation is present. Expand it to follow the trace.

At a lesson width of 744 pixels or more, **Practice** opens on the right. Drag the divider to resize the panes or double-click to reset. **Check** sits below the teaching material on the left. In narrower views, expand **Practice** beneath the teaching material, before **Check**. There are no separate starter, solution or exercise-code fields. The draft starts as a copy of the step code. Editing, running or recording it leaves the example, notes and authored trace unchanged.

Version 1 and version 2 steps with absent or empty notes use the original layout, with **Check** after the instruction and the Python draft available directly.

## JSON schema and compatibility

Use the same file on desktop and web. Author new lessons in version 2. Version 1 remains supported unchanged and rejects `lineNotes`, even an empty array. All other fields and limits are identical.

Return one JSON object with double-quoted keys and strings. Escape line breaks inside strings as `\n`. Omit comments, Markdown fences and trailing commas. The import limit is 1 MiB (1,048,576 UTF-8 bytes). Use a JSON serialiser, LF line endings and four spaces for Python indentation. Field names are case-sensitive. The [validator](../../src/vs/workbench/contrib/techMeCoding/browser/lesson.ts) rejects unknown keys at every level. Omit unused optional fields instead of supplying `null`.

In the table, **text** is a string that remains non-empty after trimming. **String** permits empty or whitespace-only content. Numbers in parentheses are inclusive maximum lengths in UTF-16 code units before trimming. Array ranges count objects.

| Object | Required fields | Optional fields |
| --- | --- | --- |
| Lesson | `version` number 1 or 2, `title` text (120), `objective` text (2,000), `steps` array (1–30) in teaching order | None |
| Step | `title` text (120), `instruction` and `check` text (2,000 each) | `code` Python string (4,000), `lineNotes` array (v2 only), `animation` object, `exercise` object |
| Line note | `line` integer, `explanation` text (2,000), `syntax` array (0–30) | None |
| Syntax entry | `token` text (120), `kind` one of `keyword`, `function`, `operator`, `identifier`, `parameter`, `literal`, and `meaning` text (2,000) | None |
| Exercise | `prompt` text (2,000), `expectedAnswer` text (1,000) | `hint` text (2,000) |
| Animation | `kind` one of `variables`, `loop`, `function`, and `frames` array (2–20) in execution order | None |
| Frame | `line` integer, `caption` text (2,000), `variables` array (0–12) | `output` string (1,000) |
| Variable | `name` text (80), `value` string (200) | None |

- Both `animation` and `lineNotes` (even `[]`) require non-blank `code`. Each `line` is between 1 and the number of physical lines in that step’s original code. Count blank lines, including a final empty line. CRLF, CR and LF each count as one break. Ignore visual wrapping.
- Note line numbers must be unique within the step. Frames may revisit a line. Variable names must be unique within a frame and match `^[A-Za-z_][A-Za-z0-9_]*$`. Use valid Python identifiers. The validator does not check reserved words. Omit recorded-run fields such as `stack`, `result` and `reference`.

## Writing line notes

Although notes are optional for import, annotate every meaningful line of new worked examples in source order. Explain what Python does, why the line is needed and how to reuse the pattern. Describe indentation, block boundaries and changes to values or control flow. Use plain text. Avoid repeating the source in prose.

Use `syntax` for reusable rules. For each unfamiliar function or method, explain its call grammar, including punctuation, argument order, required and optional parameters, and default values. Describe the relevant argument types, return type and value, side effects and common mistakes. Apply each rule to the example. Use `[]` when no token needs explanation. Skip ordinary blank lines. TMC colours the labels. A `token` may describe a pattern absent from the source. Avoid HTML, CSS and token offsets.

| Kind | Use for |
| --- | --- |
| `keyword` | Reserved words and grammar patterns: `for`, `if`, `return`, `for name in iterable:` |
| `function` | Built-in functions, methods and user-defined calls: `range`, `len`, `.append()`, `print` |
| `operator` | Assignment, arithmetic, comparison, logical and indexing/slicing patterns: `=`, `+=`, `==`, `[start:stop:step]` |
| `identifier` | Variable, function or class names and their roles |
| `parameter` | Formal parameters, named arguments, argument positions and defaults |
| `literal` | Values written directly in code: numbers, strings, lists, booleans, `None` |

For example, indexing starts at zero and negative indices count from the end. A slice excludes its stop. Omitted bounds span the sequence in the direction of travel. The default step is 1. A negative step walks backwards and zero is invalid for both slices and `range`.

Explain how the type affects behaviour. `=` binds a name and `==` compares values. For integers, `+=` adds and rebinds. For lists it can mutate the existing object. `items.append(x)` adds one item in place and returns `None`. Distinguish printed output from a returned value.

### Complete version 2 example

The exercise changes the stopping value so learners must apply the rule. Compare [Counting with a loop](annotated-loop.tmc.json).

```json
{
  "version": 2,
  "title": "Understanding a for loop",
  "objective": "Read a loop, understand range and indentation, and adapt the stopping value.",
  "steps": [
    {
      "title": "Count using range",
      "instruction": "Read the example and predict how changing the argument to range will change the output. Explore the execution after answering.",
      "code": "for number in range(2):\n    print(number)",
      "lineNotes": [
        {
          "line": 1,
          "explanation": "Visit each integer in the range in turn, assigning it to number before running the indented block.",
          "syntax": [
            {"token": "for name in iterable:", "kind": "keyword", "meaning": "The for statement takes successive items from an iterable. The colon introduces the indented body."},
            {"token": "number", "kind": "identifier", "meaning": "The loop variable holds the current item."},
            {"token": "range", "kind": "function", "meaning": "range(stop), range(start, stop) and range(start, stop, step) return a range representing integers. Start defaults to 0 and step to 1. Stop is excluded."},
            {"token": "2", "kind": "literal", "meaning": "This integer is the exclusive stopping value."}
          ]
        },
        {
          "line": 2,
          "explanation": "Display the current item once per loop iteration. The indentation places this statement inside the loop.",
          "syntax": [
            {"token": "print", "kind": "function", "meaning": "print(*objects, sep=' ', end='\\n') writes text, normally followed by a newline, and returns None."},
            {"token": "end", "kind": "parameter", "meaning": "This optional argument controls the text appended after the objects. Its default is a newline."}
          ]
        }
      ],
      "exercise": {
        "prompt": "If you replace range(2) with range(4), what is the last integer printed? Enter one integer.",
        "expectedAnswer": "3",
        "hint": "The stopping value is not included."
      },
      "animation": {
        "kind": "loop",
        "frames": [
          {"line": 1, "caption": "Assign the first item.", "variables": [{"name": "number", "value": "0"}], "output": ""},
          {"line": 2, "caption": "Print the first item.", "variables": [{"name": "number", "value": "0"}], "output": "0\n"},
          {"line": 1, "caption": "Assign the next item.", "variables": [{"name": "number", "value": "1"}], "output": "0\n"},
          {"line": 2, "caption": "Print the second item. There are no more items in the range.", "variables": [{"name": "number", "value": "1"}], "output": "0\n1\n"}
        ]
      },
      "check": "In Practice, change the loop to print the integers 1 to 5 inclusive. Run it and explain why you chose the starting and stopping arguments."
    }
  ]
}
```

Try the [variables](python-variables.tmc.json), [running total](variables-and-loop.tmc.json), [functions and decisions](functions-and-decisions.tmc.json), [types and while loops](types-and-while.tmc.json), and [first Python project](first-python-project.tmc.json) examples.

## Animation playback and authoring

### What Learning Mode provides

Both lesson versions play author-supplied frames against the original example. Playback starts paused. Learners can use the keyboard to select a frame with the slider or use **Previous frame**, **Next frame**, **Play trace**, **Pause trace** and **Replay trace**. Frames switch immediately without animated transitions, including for learners who prefer reduced motion.

Learning Mode highlights the current line, displays the frame number and exposes the caption and state to screen readers through a live region. Text labels identify new, changed and absent variables alongside colour cues. The desktop trace command below lets learners inspect a saved file separately.

### What lesson authors and generating agents supply

Add an `animation` when a change in state, decision, loop or call benefits from a trace. Supply only the frame data defined in the schema. Leave controls, timing and accessibility settings to Learning Mode. Write captions that make sense without colour or motion. Skip branches that do not execute.

- **Variables** show the values after the indicated line executes. Explain what changed and why.

- **Loops** let the learner revisit the condition and body in execution order. Repeated line numbers are expected. Use the caption to explain the iteration and show how the loop ends.
- **Functions** show the argument-to-parameter assignment, the local values used, and the result flowing back into the caller. Explain each transition in the caption.
- **Output** accumulates from the first print onwards. Include it in every subsequent frame. For a complete trace the final output must match standard output exactly.

## Validate before sharing

1. Check task coverage, independent practice, meaningful line annotations and the context, answer and hint for each exercise. Check strict UTF-8 JSON, duplicate keys, numeric version 2 for new files, byte size and field limits. Recount note and frame lines against the final code.
2. Compile and run each reviewed, safe, deterministic example in isolation with a timeout and required samples. Compare actual and intended output. Avoid running untrusted starter code, network requests or destructive operations. Report skipped examples.
3. Verify frame order, line numbers, visible variables after each operation and cumulative output against execution or a reliable trace. Omit animations that cannot be verified.
4. Where available, run each file through `parseLesson` on both `main` and `web-migration`. JSON parsing alone cannot establish import compatibility. Test **File → Import Instructions…** on desktop and web when possible. Fix the first reported path and retry. `$` refers to the root object and `steps[1].exercise.expectedAnswer` refers to the second step because array indices start at zero.
5. Review wide and narrow layouts, note alignment, navigation, playback and draft independence. Try correct and incorrect answers and inspect hints.

### Delivering lesson files

Provide downloadable JSON files where possible. For multiple labs also supply a ZIP with the lessons, necessary samples and a short README or validation report. Keep supporting material outside the JSON. Report filenames, task coverage, step counts, sample files, local activities, assumptions and missing inputs. List execution, animation, validator, import and display checks separately, identifying failures and checks you could not perform.

## Prompt to give GPT

Supply this guide with the prompt below and replace the final line. The built-in **Generate Python Lesson** command handles one topic at a time and omits optional animations.

> Generate TechMeCoding version 2 lessons for a Python beginner. For one question or topic, create one lesson. For one or more worksheets, cover every supplied task and preserve its reference. Keep each lab or coherent worksheet in one `.tmc.json` file wherever possible. Combine related tasks before splitting an oversized lesson into the fewest necessary parts. Explain any split in the delivery report.
>
> Follow this guide’s teaching and annotation rules. Explain unfamiliar function calls, annotate every meaningful line and set independent practice. Trace the examples and validate each file. Put exactly one UTF-8 JSON object in each file. Keep the validation report and supporting material separate. For multiple labs, also provide the ZIP described above.
>
> Learner’s question, topic or worksheet materials: [INSERT OR ATTACH HERE]

## Browser support

The web workbench supports both lesson versions. Use **Import Instructions…** to enter Learning Mode. Choose **Save Browser Project** to keep drafts and answers on this site. Keep a backup as clearing browser storage can erase them. Running and recording Python require a configured host. Annotations and authored animations work without a Python runtime. See the [web build guide](https://github.com/clark-2468/TMC/blob/web-migration/docs/techmecoding/web-build.md) and [compatibility matrix](https://github.com/clark-2468/TMC/blob/web-migration/docs/techmecoding/web-compatibility.md).

## Run a Python draft on desktop

1. In Learning Mode, choose **Open Draft in Python Editor**.
2. Save the draft as a local `.py` file.
3. Open the Command Palette and choose **TechMeCoding: Run Saved Python File**.
4. Choose the executable for an installed Python interpreter (for example, the executable in your virtual environment).
5. Review the file and interpreter paths, then confirm. The integrated terminal shows the programme's output and errors, and stays open after it exits.

The command requires a trusted workspace and a local desktop window. Trace playback in a lesson continues to show the recorded example, while terminal output comes from the saved file.

For a live terminal trace, choose **TechMeCoding: Trace Saved Python File**. It reports which line is about to run and the local variables visible at that point. The trace covers the selected file and shows up to 200 events. The programme keeps running if it reaches that limit. Samples of strings are shortened, and collections are summarised by size.

When a trace finishes, TMC also opens a playback tab for files up to 20,000 characters when at least one frame was recorded. Playback uses the saved source read by the trace runner. The terminal retains the programme's output and errors.

Recorded playback shows up to eight calls from the current file, starting with the innermost call. Return and yield frames can show the value Python passed back. An exception frame shows where Python raised an exception, including exceptions the programme handles. Lists, tuples, sets and dictionaries show a bounded sample of their contents. Matching **Shared object** labels mean that two names refer to the same object in that frame. Labels are local to the frame.

## Ask the AI tutor

Configure an OpenAI model in **Manage Language Models**, then choose **Ask Tutor** on any lesson step. Enter a question and review the request before sending it. The tutor receives the question, the step title and its instructions. Sharing your current Python draft is optional. Imported lessons and exercises do not require an AI service. On desktop they remain available offline. Browser offline use has not been verified.

To create a lesson in the app, run **TechMeCoding: Generate Python Lesson** from the Command Palette. Enter a topic and confirm that you want to send it to OpenAI. TMC checks the returned lesson against the lesson format and opens it as JSON for review. Save it as a `.tmc.json` file and import it when you are ready.

## Set up Python for a project

1. Install Python separately and open a trusted, local project folder in the desktop app.
2. From the Command Palette, choose **TechMeCoding: Create Python Virtual Environment**. Select an installed Python interpreter and confirm. This creates a `.venv` directory in the project. The terminal shows whether setup succeeded.
3. To add a dependency, choose **TechMeCoding: Install Package in Python Virtual Environment**. Enter its package name, review the confirmation, then check pip’s output in the terminal.
4. When running a saved lesson draft, TMC offers the project’s virtual environment if it finds one. To select it manually, on Windows use `.venv\Scripts\python.exe`. On macOS or Linux it is `.venv/bin/python`.

Use the same interpreter for all files in the project. The files you save and the packages you install belong to that project’s workflow.
